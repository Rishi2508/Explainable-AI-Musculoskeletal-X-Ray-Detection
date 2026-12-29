"""CLI script to evaluate a trained P1 DenseNet-169 checkpoint on val or held-out test."""

from __future__ import annotations

import argparse
import json
from pathlib import Path

import torch.nn as nn
from torch.utils.data import DataLoader

from msk_xai_ml.config import load_config
from msk_xai_ml.data.dataset import MuraStudyDataset, collate_study_batch
from msk_xai_ml.data.transforms import build_transforms
from msk_xai_ml.models.densenet_baseline import DenseNet169Baseline
from msk_xai_ml.training.checkpoint import load_checkpoint
from msk_xai_ml.training.engine import evaluate_loader, get_device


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
        criterion=nn.BCEWithLogitsLoss(),
        device=device,
        threshold=cfg.evaluation.default_threshold,
        use_amp=cfg.training.use_amp,
    )

    output_payload = {
        "split": args.split,
        "checkpoint": str(args.checkpoint),
        "loss": results["loss"],
        "overall": results["overall"],
        "per_region": results["per_region"],
    }

    print(json.dumps(output_payload, indent=2))

    out_path = args.output_file or (args.checkpoint.parent / f"eval_{args.split}.json")
    out_path.parent.mkdir(parents=True, exist_ok=True)
    with out_path.open("w", encoding="utf-8") as f:
        json.dump(output_payload, f, indent=2)
    print(f"Saved evaluation report to: {out_path}")


if __name__ == "__main__":
    main()

