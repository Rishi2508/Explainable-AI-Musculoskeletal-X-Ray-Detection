"""Tests for MURA v1.1 metadata parsing, study grouping, and integrity checks."""

from pathlib import Path

from PIL import Image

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

