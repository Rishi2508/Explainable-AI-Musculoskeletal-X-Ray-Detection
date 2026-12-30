"""Tests for MURA v1.1 metadata parsing, study grouping, and integrity checks."""

from pathlib import Path

import pytest
from PIL import Image

import msk_xai_ml.data.mura_parser as mura_parser_mod
from msk_xai_ml.data.mura_parser import (
    MURA_REGIONS,
    extract_mura_identifiers,
    normalize_mura_relative_path,
    parse_mura_dataset,
)


def _create_png(path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    Image.new("L", (32, 32), color=128).save(path, format="PNG")


def _build_synthetic_mura(root: Path) -> Path:
    """Creates a minimal synthetic MURA-v1.1 directory with multi-view studies."""
    # Train: 2 patients, 3 studies (one multi-view with 3 images)
    train_images = [
        "MURA-v1.1/train/XR_WRIST/patient00001/study1_positive/image1.png",
        "MURA-v1.1/train/XR_WRIST/patient00001/study1_positive/image2.png",
        "MURA-v1.1/train/XR_WRIST/patient00001/study1_positive/image3.png",
        "MURA-v1.1/train/XR_ELBOW/patient00001/study2_negative/image1.png",
        "MURA-v1.1/train/XR_HAND/patient00002/study1_negative/image1.png",
        "MURA-v1.1/train/XR_HAND/patient00002/study1_negative/image2.png",
    ]
    train_studies = [
        "MURA-v1.1/train/XR_WRIST/patient00001/study1_positive/,1",
        "MURA-v1.1/train/XR_ELBOW/patient00001/study2_negative/,0",
        "MURA-v1.1/train/XR_HAND/patient00002/study1_negative/,0",
    ]
    valid_images = [
        "MURA-v1.1/valid/XR_SHOULDER/patient11185/study1_positive/image1.png",
        "MURA-v1.1/valid/XR_SHOULDER/patient11185/study1_positive/image2.png",
    ]
    valid_studies = [
        "MURA-v1.1/valid/XR_SHOULDER/patient11185/study1_positive/,1",
    ]

    for rel in train_images + valid_images:
        norm = normalize_mura_relative_path(rel)
        _create_png(root / norm)

    (root / "train_image_paths.csv").write_text("\n".join(train_images) + "\n", encoding="utf-8")
    (root / "train_labeled_studies.csv").write_text("\n".join(train_studies) + "\n", encoding="utf-8")
    (root / "valid_image_paths.csv").write_text("\n".join(valid_images) + "\n", encoding="utf-8")
    (root / "valid_labeled_studies.csv").write_text("\n".join(valid_studies) + "\n", encoding="utf-8")
    return root


def test_identifier_extraction():
    norm = normalize_mura_relative_path(
        "MURA-v1.1/train/XR_SHOULDER/patient00007/study2_negative/image1.png"
    )
    assert norm == "train/XR_SHOULDER/patient00007/study2_negative/image1.png"
    partition, region, patient_id, study_key = extract_mura_identifiers(norm)
    assert partition == "train"
    assert region == "shoulder"
    assert region in MURA_REGIONS
    assert patient_id == "patient00007"
    assert study_key == "train/XR_SHOULDER/patient00007/study2_negative"


def test_study_grouping_and_multiview_preservation(tmp_path: Path):
    root = _build_synthetic_mura(tmp_path / "MURA")
    records, report = parse_mura_dataset(root, verify_images=True)

    assert report.total_studies == 4
    assert report.total_images == 8
    assert report.unique_patients_train == 2
    assert report.unique_patients_valid == 1
    assert report.official_patient_overlap_count == 0
    assert not report.missing_files
    assert not report.corrupted_images
    assert not report.duplicate_image_paths

    by_id = {r.study_id: r for r in records}
    wrist_study = by_id["train/XR_WRIST/patient00001/study1_positive"]
    assert wrist_study.patient_id == "patient00001"
    assert wrist_study.anatomical_region == "wrist"
    assert wrist_study.label == "Abnormal"
    assert wrist_study.label_int == 1
    assert wrist_study.image_count == 3
    assert len(wrist_study.image_paths) == 3


def test_missing_and_duplicate_detection(tmp_path: Path):
    root = _build_synthetic_mura(tmp_path / "MURA_anom")

    # Delete one image to simulate missing file
    missing_target = root / "train/XR_HAND/patient00002/study1_negative/image2.png"
    missing_target.unlink()

    # Append a duplicate image path and duplicate study row
    img_csv = root / "train_image_paths.csv"
    img_csv.write_text(
        img_csv.read_text(encoding="utf-8")
        + "MURA-v1.1/train/XR_WRIST/patient00001/study1_positive/image1.png\n",
        encoding="utf-8",
    )
    study_csv = root / "train_labeled_studies.csv"
    study_csv.write_text(
        study_csv.read_text(encoding="utf-8")
        + "MURA-v1.1/train/XR_WRIST/patient00001/study1_positive/,1\n",
        encoding="utf-8",
    )

    records, report = parse_mura_dataset(root, verify_images=True)
    assert "train/XR_HAND/patient00002/study1_negative/image2.png" in report.missing_files
    assert "train/XR_WRIST/patient00001/study1_positive/image1.png" in report.duplicate_image_paths
    assert "train/XR_WRIST/patient00001/study1_positive" in report.duplicate_study_keys
    assert len(records) == 4


def test_existence_mode_skips_pil_open_and_records_status(tmp_path: Path, monkeypatch):
    root = _build_synthetic_mura(tmp_path / "MURA_exist")

    def fail_if_called(*_args, **_kwargs):
        raise AssertionError("PIL.Image.open should not be called in existence mode!")

    monkeypatch.setattr(Image, "open", fail_if_called)
    records, report = parse_mura_dataset(root, verification_mode="existence")

    assert len(records) == 4
    assert report.verification_mode == "existence"
    assert report.images_decoded_verified is False


def test_full_mode_invokes_pil_open_and_detects_corrupted_file(tmp_path: Path, monkeypatch):
    root = _build_synthetic_mura(tmp_path / "MURA_full")

    # Overwrite one image with non-empty garbage bytes
    corrupt_path = root / "train/XR_WRIST/patient00001/study1_positive/image2.png"
    corrupt_path.write_bytes(b"not-a-valid-png-header-at-all")

    open_calls = 0
    orig_open = Image.open

    def counting_open(*args, **kwargs):
        nonlocal open_calls
        open_calls += 1
        return orig_open(*args, **kwargs)

    monkeypatch.setattr(Image, "open", counting_open)
    _, report = parse_mura_dataset(root, verification_mode="full")

    assert open_calls == 8
    assert report.verification_mode == "full"
    assert report.images_decoded_verified is True
    assert len(report.corrupted_images) == 1
    assert "image2.png" in report.corrupted_images[0]


def test_missing_and_zero_byte_files_fail_in_both_modes(tmp_path: Path):
    for mode in ("existence", "full"):
        root = _build_synthetic_mura(tmp_path / f"MURA_{mode}")
        # 1. Missing file
        (root / "train/XR_HAND/patient00002/study1_negative/image2.png").unlink()
        # 2. Zero-byte file
        (root / "train/XR_WRIST/patient00001/study1_positive/image3.png").write_bytes(b"")

        _, report = parse_mura_dataset(root, verification_mode=mode)
        assert "train/XR_HAND/patient00002/study1_negative/image2.png" in report.missing_files
        assert any("image3.png" in entry for entry in report.corrupted_images)
        assert report.verification_mode == mode
        assert report.images_decoded_verified is (mode == "full")


def test_directory_in_place_of_image_fails_in_both_modes(tmp_path: Path):
    for mode in ("existence", "full"):
        root = _build_synthetic_mura(tmp_path / f"MURA_dir_{mode}")
        target = root / "train/XR_HAND/patient00002/study1_negative/image2.png"
        target.unlink()
        target.mkdir()  # Replace file with a directory

        _, report = parse_mura_dataset(root, verification_mode=mode, workers=2)
        assert "train/XR_HAND/patient00002/study1_negative/image2.png" in report.missing_files


def test_sequential_vs_parallel_equivalence_and_deterministic_ordering(tmp_path: Path):
    root = _build_synthetic_mura(tmp_path / "MURA_equiv")
    # Inject deterministic anomalies (1 missing, 1 zero-byte)
    (root / "train/XR_HAND/patient00002/study1_negative/image1.png").unlink()
    (root / "train/XR_WRIST/patient00001/study1_positive/image2.png").write_bytes(b"")

    for mode in ("existence", "full"):
        rec_seq, rep_seq = parse_mura_dataset(root, verification_mode=mode, workers=1)
        rec_par, rep_par = parse_mura_dataset(root, verification_mode=mode, workers=4)

        assert rec_seq == rec_par
        assert rep_seq == rep_par


def test_invalid_worker_count_raises(tmp_path: Path):
    root = _build_synthetic_mura(tmp_path / "MURA_bad_workers")
    for bad_workers in (0, -2):
        with pytest.raises(ValueError, match="workers must be >= 1"):
            parse_mura_dataset(root, verification_mode="existence", workers=bad_workers)


def test_existence_mode_makes_exactly_one_stat_call_per_image(tmp_path: Path, monkeypatch):
    root = _build_synthetic_mura(tmp_path / "MURA_stat_count")
    orig_stat = mura_parser_mod.os.stat
    png_stat_calls = []

    def counting_stat(path, *args, **kwargs):
        if str(path).endswith(".png"):
            png_stat_calls.append(str(path))
        return orig_stat(path, *args, **kwargs)

    monkeypatch.setattr(mura_parser_mod.os, "stat", counting_stat)
    records, report = parse_mura_dataset(root, verification_mode="existence", workers=4)

    assert len(records) == 4
    assert report.total_images == 8
    assert len(png_stat_calls) == 8

