"""CLI script to inspect MURA v1.1 and generate patient-level 80/10/10 + test splits."""

from __future__ import annotations

import argparse
import json
from pathlib import Path

from msk_xai_ml.config import load_config
from msk_xai_ml.data.mura_parser import parse_mura_dataset
from msk_xai_ml.data.splitter import create_patient_level_splits, save_splits


def main() -> None:
    parser = argparse.ArgumentParser(
        description="Inspect MURA v1.1 dataset and generate patient-disjoint splits."
    )
    parser.add_argument(
        "--data-root",
        type=Path,
        required=True,
        help="Path to extracted MURA dataset root (e.g., ml/MURA-v1.1_files).",
    )
    parser.add_argument(
        "--output-dir",
        type=Path,
        default=Path("data/processed"),
        help="Directory to write train.csv, val.csv, calibration.csv, test.csv, split_summary.json.",
    )
    parser.add_argument(
        "--config",
        type=Path,
        default=Path("configs/p1_baseline.yaml"),
        help="Path to experiment YAML config.",
    )
    parser.add_argument(
        "--skip-image-verify",
        action="store_true",
        help="Skip PIL header verification of every image file (faster, checks existence only).",
    )
    args = parser.parse_args()

    cfg = load_config(args.config)
    print(f"Inspecting MURA dataset at: {args.data_root}")
    records, report = parse_mura_dataset(
        data_root=args.data_root,
        verify_images=not args.skip_image_verify,
    )

    print(
        f"Parsed {report.total_studies} studies ({report.total_images} images) | "
        f"Train patients: {report.unique_patients_train}, Valid patients: {report.unique_patients_valid}"
    )

    split_result = create_patient_level_splits(
        records=records,
        train_ratio=cfg.data.train_ratio,
        val_ratio=cfg.data.val_ratio,
        cal_ratio=cfg.data.cal_ratio,
        seed=cfg.seed,
        inspection_report=report,
    )

    outputs = save_splits(split_result, args.output_dir)
    print("Saved split manifests:")
    for key, path in outputs.items():
        print(f"  - {key}: {path}")

    print("\nSplit Summary:")
    print(json.dumps(split_result.summary["splits"], indent=2))


if __name__ == "__main__":
    main()

