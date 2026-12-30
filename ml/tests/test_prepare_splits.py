"""Regression tests for prepare_splits.py fail-closed integrity checks (P1.1)."""

import json
import os
import subprocess
import sys
from pathlib import Path

from PIL import Image


def _create_png(path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    Image.new("L", (32, 32), color=128).save(path, format="PNG")


def _build_mura_with_missing_image(root: Path) -> Path:
    train_images = [
        f"MURA-v1.1/train/XR_WRIST/patient{i:05d}/study1_{'positive' if i % 2 else 'negative'}/image1.png"
        for i in range(1, 11)
    ]
    train_studies = [
        f"MURA-v1.1/train/XR_WRIST/patient{i:05d}/study1_{'positive' if i % 2 else 'negative'}/,{i % 2}"
        for i in range(1, 11)
    ]
    valid_images = [
        "MURA-v1.1/valid/XR_WRIST/patient90001/study1_positive/image1.png",
    ]
    valid_studies = [
        "MURA-v1.1/valid/XR_WRIST/patient90001/study1_positive/,1",
    ]

    for rel in train_images[:-1] + valid_images:  # Intentionally omit last train image
        cleaned = rel.replace("MURA-v1.1/", "")
        _create_png(root / cleaned)

    (root / "train_image_paths.csv").write_text("\n".join(train_images) + "\n", encoding="utf-8")
    (root / "train_labeled_studies.csv").write_text("\n".join(train_studies) + "\n", encoding="utf-8")
    (root / "valid_image_paths.csv").write_text("\n".join(valid_images) + "\n", encoding="utf-8")
    (root / "valid_labeled_studies.csv").write_text("\n".join(valid_studies) + "\n", encoding="utf-8")
    return root


def test_prepare_splits_fails_closed_on_integrity_issues(tmp_path: Path):
    mura_root = _build_mura_with_missing_image(tmp_path / "mura")
    out_dir = tmp_path / "processed"
    ml_dir = Path(__file__).resolve().parents[1]
    src_dir = str(ml_dir / "src")
    env = os.environ.copy()
    existing_pp = env.get("PYTHONPATH", "")
    env["PYTHONPATH"] = f"{src_dir}{os.pathsep}{existing_pp}" if existing_pp else src_dir

    res = subprocess.run(
        [
            sys.executable,
            str(ml_dir / "scripts" / "prepare_splits.py"),
            "--data-root",
            str(mura_root),
            "--output-dir",
            str(out_dir),
            "--config",
            str(ml_dir / "configs" / "p1_baseline.yaml"),
        ],
        env=env,
        capture_output=True,
        text=True,
    )
    assert res.returncode != 0
    assert "Dataset integrity check failed" in res.stderr
    assert not (out_dir / "train.csv").exists()

    # With explicit override, succeeds and records override in split_summary.json
    res_override = subprocess.run(
        [
            sys.executable,
            str(ml_dir / "scripts" / "prepare_splits.py"),
            "--data-root",
            str(mura_root),
            "--output-dir",
            str(out_dir),
            "--config",
            str(ml_dir / "configs" / "p1_baseline.yaml"),
            "--allow-integrity-issues",
        ],
        env=env,
        capture_output=True,
        text=True,
    )
    assert res_override.returncode == 0
    summary = json.loads((out_dir / "split_summary.json").read_text(encoding="utf-8"))
    assert summary["integrity_override_used"] is True
    assert summary["integrity_issue_counts"]["missing_files"] == 1
    assert summary["inspection_report"]["verification_mode"] == "full"
    assert summary["inspection_report"]["images_decoded_verified"] is True


def test_prepare_splits_existence_mode_records_unverified_status(tmp_path: Path):
    mura_root = _build_mura_with_missing_image(tmp_path / "mura_ok")
    # Restore the missing image so all 10 train + 1 valid images exist
    _create_png(mura_root / "train/XR_WRIST/patient00010/study1_negative/image1.png")

    out_dir = tmp_path / "processed_exist"
    ml_dir = Path(__file__).resolve().parents[1]
    src_dir = str(ml_dir / "src")
    env = os.environ.copy()
    existing_pp = env.get("PYTHONPATH", "")
    env["PYTHONPATH"] = f"{src_dir}{os.pathsep}{existing_pp}" if existing_pp else src_dir

    res = subprocess.run(
        [
            sys.executable,
            str(ml_dir / "scripts" / "prepare_splits.py"),
            "--data-root",
            str(mura_root),
            "--output-dir",
            str(out_dir),
            "--config",
            str(ml_dir / "configs" / "p1_baseline.yaml"),
            "--verification-mode",
            "existence",
        ],
        env=env,
        capture_output=True,
        text=True,
    )
    assert res.returncode == 0
    summary = json.loads((out_dir / "split_summary.json").read_text(encoding="utf-8"))
    assert summary["inspection_report"]["verification_mode"] == "existence"
    assert summary["inspection_report"]["images_decoded_verified"] is False

