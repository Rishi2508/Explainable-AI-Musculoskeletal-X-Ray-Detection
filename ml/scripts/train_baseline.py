"""CLI script to train the P1 DenseNet-169 study-level mean-pooling baseline."""

from __future__ import annotations

import argparse
from datetime import datetime, timezone
from pathlib import Path

from torch.utils.data import DataLoader

from msk_xai_ml.config import load_config
from msk_xai_ml.data.dataset import MuraStudyDataset, collate_study_batch
from msk_xai_ml.data.transforms import build_transforms
from msk_xai_ml.models.densenet_baseline import DenseNet169Baseline
from msk_xai_ml.seed import make_generator, seed_worker, set_global_seed
from msk_xai_ml.training.engine import get_device, train_baseline


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Train P1 DenseNet-169 mean-pooling baseline on MURA train/val splits."
    )
    parser.add_argument("--config", type=Path, default=Path("configs/p1_baseline.yaml"))
    parser.add_argument("--data-root", type=Path, required=True, help="Root of MURA dataset.")
    parser.add_argument(
        "--splits-dir",
        type=Path,
        default=Path("data/processed"),
        help="Directory containing train.csv and val.csv.",
    )
    parser.add_argument(
        "--output-dir",
        type=Path,
        default=None,
        help="Run output directory (e.g., /kaggle/working/runs/p1_baseline).",
    )
    parser.add_argument(
        "--resume",
        type=Path,
        default=None,
        help="Optional path to last.pt checkpoint to resume training.",
    )
    args = parser.parse_args()

    cfg = load_config(args.config)
    set_global_seed(cfg.seed)

    device = get_device()
    print(f"Using device: {device} | AMP enabled: {cfg.training.use_amp and device.type == 'cuda'}")

    train_tf = build_transforms(image_size=cfg.data.image_size, is_train=True)
    val_tf = build_transforms(image_size=cfg.data.image_size, is_train=False)

    # Strictly use train.csv and val.csv only (never calibration.csv or test.csv)
    train_ds = MuraStudyDataset(args.splits_dir / "train.csv", args.data_root, transform=train_tf)
    val_ds = MuraStudyDataset(args.splits_dir / "val.csv", args.data_root, transform=val_tf)

    pin_memory = cfg.data.pin_memory and device.type == "cuda"
    train_loader = DataLoader(
        train_ds,
        batch_size=cfg.training.batch_size,
        shuffle=True,
        num_workers=cfg.data.num_workers,
        pin_memory=pin_memory,
        collate_fn=collate_study_batch,
        worker_init_fn=seed_worker,
        generator=make_generator(cfg.seed),
    )
    val_loader = DataLoader(
        val_ds,
        batch_size=cfg.training.batch_size,
        shuffle=False,
        num_workers=cfg.data.num_workers,
        pin_memory=pin_memory,
        collate_fn=collate_study_batch,
    )

    model = DenseNet169Baseline(
        pretrained=cfg.model.pretrained,
        dropout=cfg.model.dropout,
    )

    if args.output_dir is not None:
        run_dir = args.output_dir
    else:
        ts = datetime.now(timezone.utc).strftime("%Y%m%d_%H%M%S")
        run_dir = Path("runs") / f"{cfg.experiment_name}_{ts}"

    summary = train_baseline(
        model=model,
        train_loader=train_loader,
        val_loader=val_loader,
        train_labels=train_ds.labels,
        cfg=cfg,
        run_dir=run_dir,
        resume_from=args.resume,
    )

    print(
        f"Training complete. Best epoch: {summary.best_epoch}, "
        f"Best val AUROC: {summary.best_val_auroc:.4f}\n"
        f"Best checkpoint: {summary.best_checkpoint}"
    )


if __name__ == "__main__":
    main()

