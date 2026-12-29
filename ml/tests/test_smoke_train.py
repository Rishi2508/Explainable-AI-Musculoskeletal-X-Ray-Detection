"""End-to-end CPU smoke test for loss, training, checkpointing, resuming, and evaluation."""

import json
from pathlib import Path

import pandas as pd
import pytest
import torch
import torch.nn as nn
from PIL import Image
from torch.utils.data import DataLoader

from msk_xai_ml.config import load_config
from msk_xai_ml.data.dataset import MuraStudyDataset, collate_study_batch
from msk_xai_ml.data.transforms import build_transforms
from msk_xai_ml.models.densenet_baseline import DenseNet169Baseline
from msk_xai_ml.seed import set_global_seed
from msk_xai_ml.training.checkpoint import load_checkpoint
from msk_xai_ml.training.engine import compute_pos_weight, evaluate_loader, train_baseline


def _build_tiny_manifests(tmp_path: Path) -> tuple[Path, Path]:
    data_root = tmp_path / "mura"
    splits_dir = tmp_path / "splits"
    splits_dir.mkdir(parents=True, exist_ok=True)

    for split_name, n_studies in [("train", 4), ("val", 2)]:
        rows = []
        for i in range(n_studies):
            label_int = i % 2
            region = "wrist" if i % 2 == 0 else "elbow"
            pid = f"patient{split_name}{i:03d}"
            sid = f"{split_name}/XR_{region.upper()}/{pid}/study1_{'positive' if label_int else 'negative'}"
            n_views = 1 + (i % 2)
            paths = []
            for v in range(1, n_views + 1):
                rel = f"{sid}/image{v}.png"
                full = data_root / rel
                full.parent.mkdir(parents=True, exist_ok=True)
                Image.new("L", (64, 64), color=50 + 100 * label_int).save(full, format="PNG")
                paths.append(rel)
            rows.append(
                {
                    "patient_id": pid,
                    "study_id": sid,
                    "anatomical_region": region,
                    "label": "Abnormal" if label_int else "Normal",
                    "label_int": label_int,
                    "image_paths": json.dumps(paths),
                    "image_count": n_views,
                    "dataset_partition": split_name,
                }
            )
        pd.DataFrame(rows).to_csv(splits_dir / f"{split_name}.csv", index=False)
    return data_root, splits_dir


def test_smoke_train_resume_and_evaluate(tmp_path: Path):
    cfg_path = Path(__file__).resolve().parents[1] / "configs" / "p1_smoke.yaml"
    cfg = load_config(cfg_path)
    cfg.training.epochs = 1
    set_global_seed(cfg.seed)

    data_root, splits_dir = _build_tiny_manifests(tmp_path)
    train_ds = MuraStudyDataset(
        splits_dir / "train.csv", data_root, transform=build_transforms(cfg.data.image_size, True)
    )
    val_ds = MuraStudyDataset(
        splits_dir / "val.csv", data_root, transform=build_transforms(cfg.data.image_size, False)
    )

    pos_w = compute_pos_weight(train_ds.labels)
    assert pos_w.item() == 1.0

    train_loader = DataLoader(train_ds, batch_size=2, shuffle=True, collate_fn=collate_study_batch)
    val_loader = DataLoader(val_ds, batch_size=2, shuffle=False, collate_fn=collate_study_batch)

    run_dir = tmp_path / "run"
    model = DenseNet169Baseline(pretrained=False, dropout=0.0)
    summary1 = train_baseline(
        model=model,
        train_loader=train_loader,
        val_loader=val_loader,
        train_labels=train_ds.labels,
        cfg=cfg,
        run_dir=run_dir,
        show_progress=False,
    )
    assert summary1.best_checkpoint.exists()
    assert summary1.last_checkpoint.exists()
    assert len(summary1.history) == 1

    # Resume for epoch 2
    cfg.training.epochs = 2
    model2 = DenseNet169Baseline(pretrained=False, dropout=0.0)
    summary2 = train_baseline(
        model=model2,
        train_loader=train_loader,
        val_loader=val_loader,
        train_labels=train_ds.labels,
        cfg=cfg,
        run_dir=run_dir,
        resume_from=summary1.last_checkpoint,
        show_progress=False,
    )
    assert len(summary2.history) == 2

    # Load best checkpoint and run evaluation
    eval_model = DenseNet169Baseline(pretrained=False, dropout=0.0)
    load_checkpoint(summary2.best_checkpoint, model=eval_model, map_location="cpu")
    eval_res = evaluate_loader(
        eval_model, val_loader, nn.BCEWithLogitsLoss(), torch.device("cpu")
    )
    assert "auroc" in eval_res["overall"]
    assert (run_dir / "history.csv").exists()
    assert (run_dir / "history.json").exists()


def test_resume_with_none_val_auroc_and_config_mismatch(tmp_path: Path):
    """Regression test: val_auroc=None (single-class val split) must resume cleanly."""
    cfg_path = Path(__file__).resolve().parents[1] / "configs" / "p1_smoke.yaml"
    cfg = load_config(cfg_path)
    cfg.training.epochs = 1
    set_global_seed(cfg.seed)

    data_root, splits_dir = _build_tiny_manifests(tmp_path)
    # Force val.csv to be single-class (all label_int=0) so val_auroc is NaN -> logged as None
    val_df = pd.read_csv(splits_dir / "val.csv")
    val_df["label_int"] = 0
    val_df["label"] = "Normal"
    val_df.to_csv(splits_dir / "val.csv", index=False)

    train_ds = MuraStudyDataset(
        splits_dir / "train.csv", data_root, transform=build_transforms(cfg.data.image_size, True)
    )
    val_ds = MuraStudyDataset(
        splits_dir / "val.csv", data_root, transform=build_transforms(cfg.data.image_size, False)
    )
    train_loader = DataLoader(train_ds, batch_size=2, shuffle=True, collate_fn=collate_study_batch)
    val_loader = DataLoader(val_ds, batch_size=2, shuffle=False, collate_fn=collate_study_batch)

    run_dir = tmp_path / "run_none_auroc"
    model = DenseNet169Baseline(pretrained=False, dropout=0.0)
    summary1 = train_baseline(
        model=model,
        train_loader=train_loader,
        val_loader=val_loader,
        train_labels=train_ds.labels,
        cfg=cfg,
        run_dir=run_dir,
        show_progress=False,
    )
    assert summary1.history[0]["val_auroc"] is None

    # Resuming must NOT raise TypeError: float() argument must be a string or a real number, not 'NoneType'
    cfg.training.epochs = 2
    model2 = DenseNet169Baseline(pretrained=False, dropout=0.0)
    summary2 = train_baseline(
        model=model2,
        train_loader=train_loader,
        val_loader=val_loader,
        train_labels=train_ds.labels,
        cfg=cfg,
        run_dir=run_dir,
        resume_from=summary1.last_checkpoint,
        show_progress=False,
    )
    assert len(summary2.history) == 2

    # Mismatched image_size on resume must fail closed WITHOUT overwriting config.yaml
    config_yaml_before = (run_dir / "config.yaml").read_text(encoding="utf-8")
    cfg.data.image_size = 256
    with pytest.raises(ValueError, match="Checkpoint image_size"):
        train_baseline(
            model=DenseNet169Baseline(pretrained=False, dropout=0.0),
            train_loader=train_loader,
            val_loader=val_loader,
            train_labels=train_ds.labels,
            cfg=cfg,
            run_dir=run_dir,
            resume_from=summary2.last_checkpoint,
            show_progress=False,
        )
    config_yaml_after = (run_dir / "config.yaml").read_text(encoding="utf-8")
    assert config_yaml_after == config_yaml_before

