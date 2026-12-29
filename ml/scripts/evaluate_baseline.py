"""CLI script to evaluate a trained P1 DenseNet-169 checkpoint on val or held-out test."""

from __future__ import annotations

import argparse
import json
from pathlib import Path
from typing import List, Sequence

import numpy as np
import pandas as pd
import torch.nn as nn
from torch.utils.data import DataLoader

from msk_xai_ml.config import load_config
from msk_xai_ml.data.dataset import MuraStudyDataset, collate_study_batch
from msk_xai_ml.data.transforms import build_transforms
from msk_xai_ml.evaluation.metrics import evaluate_predictions_by_region
from msk_xai_ml.models.densenet_baseline import DenseNet169Baseline
from msk_xai_ml.tracking.logger import sanitize_json
from msk_xai_ml.training.checkpoint import load_checkpoint
from msk_xai_ml.training.engine import compute_pos_weight, evaluate_loader, get_device


def select_sensitivity_threshold(
    y_true: Sequence[int],
    y_prob: Sequence[float],
    target_sensitivity: float,
) -> float:
    """
    Selects the highest threshold on validation predictions that achieves
    at least target_sensitivity (maximizing specificity subject to sensitivity >= target).
    """
    yt = np.asarray(y_true, dtype=np.int64)
    yp = np.asarray(y_prob, dtype=np.float64)
    if not np.any(yt == 1):
        return 0.5

    # Candidate thresholds from unique predicted probabilities
    candidates = np.unique(yp)
    best_thresh = float(candidates[0])
    for thresh in candidates:
        tp = int(((yt == 1) & (yp >= thresh)).sum())
        fn = int(((yt == 1) & (yp < thresh)).sum())
        sens = tp / max(tp + fn, 1)
        if sens >= target_sensitivity:
            best_thresh = float(thresh)
    return best_thresh


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Evaluate a P1 DenseNet-169 checkpoint on val or held-out test."
    )
    parser.add_argument("--config", type=Path, default=Path("configs/p1_baseline.yaml"))
    parser.add_argument("--checkpoint", type=Path, required=True, help="Path to best.pt.")
    parser.add_argument("--data-root", type=Path, required=True, help="Root of MURA dataset.")
    parser.add_argument("--splits-dir", type=Path, default=Path("data/processed"))
    parser.add_argument(
        "--split",
        choices=["val", "test"],
        default="test",
        help="Split to evaluate (use 'test' only after selecting best checkpoint).",
    )
    parser.add_argument(
        "--output-file",
        type=Path,
        default=None,
        help="Optional JSON path to save evaluation metrics.",
    )
    args = parser.parse_args()

    cfg = load_config(args.config)
    device = get_device()

    # Use same pos_weight as training/validation when train.csv is available
    train_csv = args.splits_dir / "train.csv"
    if train_csv.exists():
        train_labels: List[int] = pd.read_csv(train_csv)["label_int"].astype(int).tolist()
        pos_weight = compute_pos_weight(train_labels).to(device)
        criterion = nn.BCEWithLogitsLoss(pos_weight=pos_weight)
        loss_type = "weighted_bce_with_logits"
    else:
        criterion = nn.BCEWithLogitsLoss()
        loss_type = "unweighted_bce_with_logits"

    eval_tf = build_transforms(image_size=cfg.data.image_size, is_train=False)
    ds = MuraStudyDataset(args.splits_dir / f"{args.split}.csv", args.data_root, transform=eval_tf)
    loader = DataLoader(
        ds,
        batch_size=cfg.training.batch_size,
        shuffle=False,
        num_workers=cfg.data.num_workers,
        pin_memory=cfg.data.pin_memory and device.type == "cuda",
        collate_fn=collate_study_batch,
    )

    model = DenseNet169Baseline(pretrained=False, dropout=cfg.model.dropout).to(device)
    load_checkpoint(args.checkpoint, model=model, map_location=device)

    results = evaluate_loader(
        model=model,
        loader=loader,
        criterion=criterion,
        device=device,
        threshold=cfg.evaluation.default_threshold,
        use_amp=cfg.training.use_amp,
    )

    # Select sensitivity-prioritized threshold strictly on val.csv (never test.csv or calibration.csv)
    val_csv = args.splits_dir / "val.csv"
    sensitivity_eval = None
    if val_csv.exists():
        val_ds = MuraStudyDataset(val_csv, args.data_root, transform=eval_tf)
        val_loader = DataLoader(
            val_ds,
            batch_size=cfg.training.batch_size,
            shuffle=False,
            num_workers=cfg.data.num_workers,
            pin_memory=cfg.data.pin_memory and device.type == "cuda",
            collate_fn=collate_study_batch,
        )
        val_res = evaluate_loader(
            model=model,
            loader=val_loader,
            criterion=criterion,
            device=device,
            threshold=cfg.evaluation.default_threshold,
            use_amp=cfg.training.use_amp,
        )
        val_y = [p["label"] for p in val_res["predictions"]]
        val_p = [p["prob"] for p in val_res["predictions"]]
        sens_thresh = select_sensitivity_threshold(
            val_y, val_p, target_sensitivity=cfg.evaluation.sensitivity_target
        )
        target_y = [p["label"] for p in results["predictions"]]
        target_p = [p["prob"] for p in results["predictions"]]
        target_r = [p["region"] for p in results["predictions"]]
        sensitivity_eval = {
            "status": "secondary_validation_tuned_operating_point",
            "methodology_note": (
                "Secondary operating point only: threshold was selected on val.csv "
                "(which is also used for early stopping and model selection), so it is NOT "
                "an independently calibrated or test-set estimate. calibration.csv remains untouched for P3."
            ),
            "target_sensitivity": cfg.evaluation.sensitivity_target,
            "selected_threshold_on_val": sens_thresh,
            **evaluate_predictions_by_region(
                target_y, target_p, target_r, threshold=sens_thresh
            ),
        }

    output_payload = sanitize_json(
        {
            "split": args.split,
            "checkpoint": str(args.checkpoint),
            "loss_type": loss_type,
            "loss": results["loss"],
            "primary_threshold": cfg.evaluation.default_threshold,
            "primary_threshold_note": "Primary P1 evaluation result at fixed default_threshold=0.5 (calibration.csv untouched).",
            "overall": results["overall"],
            "per_region": results["per_region"],
            "secondary_validation_tuned_sensitivity_operating_point": sensitivity_eval,
        }
    )

    print(
        f"Primary P1 Result (fixed threshold={cfg.evaluation.default_threshold}): "
        f"AUROC={output_payload['overall']['auroc']} | Kappa={output_payload['overall']['cohen_kappa']}"
    )
    if sensitivity_eval is not None:
        print(
            f"Secondary Validation-Tuned Operating Point (val.csv, NOT independently calibrated): "
            f"threshold={sensitivity_eval['selected_threshold_on_val']:.4f}"
        )
    print(json.dumps(output_payload, indent=2, allow_nan=False))

    out_path = args.output_file or (args.checkpoint.parent / f"eval_{args.split}.json")
    out_path.parent.mkdir(parents=True, exist_ok=True)
    with out_path.open("w", encoding="utf-8") as f:
        json.dump(output_payload, f, indent=2, allow_nan=False)
    print(f"Saved evaluation report to: {out_path}")


if __name__ == "__main__":
    main()
