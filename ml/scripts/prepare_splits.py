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
        "--verification-mode",
        choices=["existence", "full"],
        default=None,
        help="Image verification mode: 'existence' (fast regular-file & non-zero size) or 'full' (PIL decode).",
    )
    parser.add_argument(
        "--skip-image-verify",
        action="store_true",
        help="Alias for --verification-mode existence.",
    )
    parser.add_argument(
        "--workers",
        type=int,
        default=16,
        help="Number of worker threads for filesystem verification (default: 16).",
    )
    parser.add_argument(
        "--allow-integrity-issues",
        action="store_true",
        help="Allow proceeding if dataset integrity issues are found (recorded in split_summary.json).",
    )
    args = parser.parse_args()

    mode = args.verification_mode or ("existence" if args.skip_image_verify else "full")

    cfg = load_config(args.config)
    print(f"Inspecting MURA dataset at: {args.data_root} (verification_mode={mode}, workers={args.workers})")
    records, report = parse_mura_dataset(
        data_root=args.data_root,
        verification_mode=mode,
        workers=args.workers,
    )

    print(
        f"Parsed {report.total_studies} studies ({report.total_images} images) | "
        f"Train patients: {report.unique_patients_train}, Valid patients: {report.unique_patients_valid}"
    )

    issue_counts = {
        "missing_files": len(report.missing_files),
        "corrupted_images": len(report.corrupted_images),
        "duplicate_image_paths": len(report.duplicate_image_paths),
        "duplicate_study_keys": len(report.duplicate_study_keys),
        "malformed_records": len(report.malformed_records),
        "unmatched_images": len(report.unmatched_images),
        "empty_studies": len(report.empty_studies),
    }
    nonzero_issues = {k: v for k, v in issue_counts.items() if v > 0}
    if nonzero_issues and not args.allow_integrity_issues:
        raise RuntimeError(
            f"Dataset integrity check failed (use --allow-integrity-issues to override): {nonzero_issues}"
        )

    split_result = create_patient_level_splits(
        records=records,
        train_ratio=cfg.data.train_ratio,
        val_ratio=cfg.data.val_ratio,
        cal_ratio=cfg.data.cal_ratio,
        seed=cfg.seed,
        inspection_report=report,
    )
    split_result.summary["integrity_override_used"] = bool(args.allow_integrity_issues)
    split_result.summary["integrity_issue_counts"] = issue_counts

    outputs = save_splits(split_result, args.output_dir)
    print("Saved split manifests:")
    for key, path in outputs.items():
        print(f"  - {key}: {path}")

    print("\nSplit Summary:")
    print(json.dumps(split_result.summary["splits"], indent=2))


if __name__ == "__main__":
    main()

