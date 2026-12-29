"""Tests for patient-level 80/10/10 + held-out test splitting."""

from pathlib import Path
from typing import List

import pytest

from msk_xai_ml.data.mura_parser import MURA_REGIONS, StudyRecord
from msk_xai_ml.data.splitter import create_patient_level_splits, save_splits


def _make_synthetic_studies(num_train_patients: int = 50, num_valid_patients: int = 10) -> List[StudyRecord]:
    records: List[StudyRecord] = []

    for i in range(1, num_train_patients + 1):
        pid = f"patient{i:05d}"
        region = MURA_REGIONS[i % len(MURA_REGIONS)]
        label_int = i % 2
        label = "Abnormal" if label_int == 1 else "Normal"
        # Give every 3rd patient 2 studies to verify multi-study patient grouping
        num_studies = 2 if i % 3 == 0 else 1
        for s_idx in range(1, num_studies + 1):
            suffix = "positive" if label_int == 1 else "negative"
            study_id = f"train/XR_{region.upper()}/{pid}/study{s_idx}_{suffix}"
            records.append(
                StudyRecord(
                    patient_id=pid,
                    study_id=study_id,
                    anatomical_region=region,
                    label=label,
                    label_int=label_int,
                    image_paths=[f"{study_id}/image1.png", f"{study_id}/image2.png"],
                    image_count=2,
                    dataset_partition="train",
                )
            )

    for j in range(1, num_valid_patients + 1):
        pid = f"patient{90000 + j:05d}"
        region = MURA_REGIONS[j % len(MURA_REGIONS)]
        label_int = j % 2
        label = "Abnormal" if label_int == 1 else "Normal"
        suffix = "positive" if label_int == 1 else "negative"
        study_id = f"valid/XR_{region.upper()}/{pid}/study1_{suffix}"
        records.append(
            StudyRecord(
                patient_id=pid,
                study_id=study_id,
                anatomical_region=region,
                label=label,
                label_int=label_int,
                image_paths=[f"{study_id}/image1.png"],
                image_count=1,
                dataset_partition="valid",
            )
        )

    return records


def test_zero_patient_overlap_and_test_isolation():
    records = _make_synthetic_studies(num_train_patients=60, num_valid_patients=12)
    res = create_patient_level_splits(records, train_ratio=0.80, val_ratio=0.10, cal_ratio=0.10, seed=42)

    train_pids = {r.patient_id for r in res.train}
    val_pids = {r.patient_id for r in res.val}
    cal_pids = {r.patient_id for r in res.calibration}
    test_pids = {r.patient_id for r in res.test}

    assert train_pids.isdisjoint(val_pids)
    assert train_pids.isdisjoint(cal_pids)
    assert val_pids.isdisjoint(cal_pids)
    assert train_pids.isdisjoint(test_pids)
    assert val_pids.isdisjoint(test_pids)
    assert cal_pids.isdisjoint(test_pids)

    # Official valid partition must be 100% isolated in test
    assert all(r.dataset_partition == "valid" for r in res.test)
    assert all(r.dataset_partition == "train" for r in res.train + res.val + res.calibration)
    assert len(test_pids) == 12
    assert len(train_pids) + len(val_pids) + len(cal_pids) == 60
    assert 44 <= len(train_pids) <= 50
    assert len(val_pids) >= 4
    assert len(cal_pids) >= 4


def test_split_reproducibility_and_distributions(tmp_path: Path):
    records = _make_synthetic_studies(num_train_patients=70, num_valid_patients=14)
    res1 = create_patient_level_splits(records, seed=42)
    res2 = create_patient_level_splits(records, seed=42)

    assert [r.study_id for r in res1.train] == [r.study_id for r in res2.train]
    assert [r.study_id for r in res1.val] == [r.study_id for r in res2.val]
    assert [r.study_id for r in res1.calibration] == [r.study_id for r in res2.calibration]
    assert [r.study_id for r in res1.test] == [r.study_id for r in res2.test]

    # Verify region and label distributions are populated
    train_stats = res1.summary["splits"]["train"]
    assert sum(train_stats["regions"].values()) == train_stats["studies"]
    assert sum(train_stats["labels"].values()) == train_stats["studies"]

    # Verify saving CSVs + split_summary.json
    saved = save_splits(res1, tmp_path / "processed")
    for key in ("train", "val", "calibration", "test", "summary"):
        assert saved[key].exists()


def test_official_train_valid_patient_overlap_fails_closed():
    records = _make_synthetic_studies(num_train_patients=20, num_valid_patients=5)
    # Inject a patient from train into valid
    overlapping_pid = records[0].patient_id
    records.append(
        StudyRecord(
            patient_id=overlapping_pid,
            study_id=f"valid/XR_WRIST/{overlapping_pid}/study1_positive",
            anatomical_region="wrist",
            label="Abnormal",
            label_int=1,
            image_paths=[f"valid/XR_WRIST/{overlapping_pid}/study1_positive/image1.png"],
            image_count=1,
            dataset_partition="valid",
        )
    )
    with pytest.raises(ValueError, match="Patient overlap detected between official train and valid"):
        create_patient_level_splits(records, seed=42)


def test_direct_splitter_rejects_non_positive_ratios():
    records = _make_synthetic_studies(num_train_patients=20, num_valid_patients=5)
    with pytest.raises(ValueError, match="All split ratios must be > 0"):
        create_patient_level_splits(records, train_ratio=1.0, val_ratio=0.0, cal_ratio=0.0, seed=42)
