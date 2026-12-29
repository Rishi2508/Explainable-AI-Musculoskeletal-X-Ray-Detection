"""Patient-level stratified dataset splitting for MURA v1.1 (Option A)."""

from __future__ import annotations

import json
import random
from collections import Counter, defaultdict
from dataclasses import dataclass
from pathlib import Path
from typing import Any, Dict, List, Sequence, Tuple

import pandas as pd

from msk_xai_ml.data.mura_parser import DatasetInspectionReport, StudyRecord


@dataclass
class SplitResult:
    """Container for patient-disjoint splits and summary statistics."""

    train: List[StudyRecord]
    val: List[StudyRecord]
    calibration: List[StudyRecord]
    test: List[StudyRecord]
    summary: Dict[str, Any]


def _patient_stratum_key(studies: Sequence[StudyRecord]) -> str:
    """
    Computes a deterministic patient-level stratification key from
    (primary_anatomical_region, has_any_abnormal_study).
    """
    region_counts = Counter(s.anatomical_region for s in studies)
    # Deterministic tie-break by region name ascending
    primary_region = sorted(region_counts.items(), key=lambda x: (-x[1], x[0]))[0][0]
    has_abnormal = int(any(s.label_int == 1 for s in studies))
    return f"{primary_region}__{has_abnormal}"


def _prepare_strata(
    patient_ids: List[str],
    patient_to_studies: Dict[str, List[StudyRecord]],
    min_count_per_stratum: int = 4,
) -> Tuple[List[str] | None, str]:
    """
    Builds stratification labels for patient_ids.
    Groups rare strata (< min_count_per_stratum) into '__RARE__' if needed;
    falls back to label-only or unstratified if dataset is too small (e.g. tiny unit tests).
    """
    raw_strata = [_patient_stratum_key(patient_to_studies[pid]) for pid in patient_ids]
    counts = Counter(raw_strata)

    if all(c >= min_count_per_stratum for c in counts.values()):
        return raw_strata, "region_x_label"

    grouped = [s if counts[s] >= min_count_per_stratum else "__RARE__" for s in raw_strata]
    grouped_counts = Counter(grouped)
    if len(grouped_counts) > 1 and all(c >= 2 for c in grouped_counts.values()):
        return grouped, "region_x_label_with_rare_grouped"

    # Fallback to binary patient abnormality status
    label_only = [str(int(any(s.label_int == 1 for s in patient_to_studies[pid]))) for pid in patient_ids]
    label_counts = Counter(label_only)
    if len(label_counts) > 1 and all(c >= 2 for c in label_counts.values()):
        return label_only, "label_only_fallback"

    return None, "unstratified_small_sample_fallback"


def _split_stats(records: Sequence[StudyRecord]) -> Dict[str, Any]:
    """Computes patient, study, image, region, and label counts for a split."""
    patients = {r.patient_id for r in records}
    region_counts = dict(sorted(Counter(r.anatomical_region for r in records).items()))
    label_counts = dict(sorted(Counter(r.label for r in records).items()))
    region_label_counts: Dict[str, Dict[str, int]] = defaultdict(lambda: {"Normal": 0, "Abnormal": 0})
    for r in records:
        region_label_counts[r.anatomical_region][r.label] += 1

    return {
        "patients": len(patients),
        "studies": len(records),
        "images": sum(r.image_count for r in records),
        "regions": region_counts,
        "labels": label_counts,
        "region_by_label": {k: dict(v) for k, v in sorted(region_label_counts.items())},
    }


def _stratified_split_ids(
    item_ids: List[str],
    strata: List[str] | None,
    test_size: float,
    seed: int,
) -> Tuple[List[str], List[str]]:
    """
    Pure-Python deterministic stratified split on item_ids.
    Avoids compiled Cython/DLL dependencies while preserving exact per-stratum ratios.
    """
    rng = random.Random(seed)
    if strata is None:
        shuffled = list(item_ids)
        rng.shuffle(shuffled)
        n_test = max(1, round(len(shuffled) * test_size))
        return sorted(shuffled[n_test:]), sorted(shuffled[:n_test])

    by_stratum: Dict[str, List[str]] = defaultdict(list)
    for item_id, stratum in zip(item_ids, strata):
        by_stratum[stratum].append(item_id)

    train_out: List[str] = []
    test_out: List[str] = []
    for stratum in sorted(by_stratum.keys()):
        group = list(by_stratum[stratum])
        rng.shuffle(group)
        n_test = round(len(group) * test_size)
        if len(group) >= 2:
            n_test = max(1, min(len(group) - 1, n_test))
        test_out.extend(group[:n_test])
        train_out.extend(group[n_test:])

    return sorted(train_out), sorted(test_out)


def create_patient_level_splits(
    records: Sequence[StudyRecord],
    train_ratio: float = 0.80,
    val_ratio: float = 0.10,
    cal_ratio: float = 0.10,
    seed: int = 42,
    inspection_report: DatasetInspectionReport | None = None,
) -> SplitResult:
    """
    Splits official MURA 'train' studies at the patient level into train/val/calibration,
    while preserving official MURA 'valid' studies untouched as the held-out test set.
    """
    if train_ratio <= 0 or val_ratio <= 0 or cal_ratio <= 0:
        raise ValueError(
            f"All split ratios must be > 0, got train={train_ratio}, val={val_ratio}, cal={cal_ratio}"
        )
    total = round(train_ratio + val_ratio + cal_ratio, 6)
    if abs(total - 1.0) > 1e-5:
        raise ValueError(f"Split ratios must sum to 1.0, got {total}")

    official_train = [r for r in records if r.dataset_partition == "train"]
    official_valid = [r for r in records if r.dataset_partition == "valid"]

    if not official_train:
        raise ValueError("No studies found in official 'train' partition.")
    if not official_valid:
        raise ValueError("No studies found in official 'valid' partition.")

    train_patients_all = {r.patient_id for r in official_train}
    valid_patients_all = {r.patient_id for r in official_valid}
    official_overlap = sorted(train_patients_all & valid_patients_all)
    if official_overlap:
        raise ValueError(
            f"Patient overlap detected between official train and valid partitions: "
            f"{len(official_overlap)} overlapping patients (sample: {official_overlap[:5]})."
        )

    # Group official_train studies by patient_id
    patient_to_studies: Dict[str, List[StudyRecord]] = defaultdict(list)
    for r in official_train:
        patient_to_studies[r.patient_id].append(r)

    sorted_patient_ids = sorted(patient_to_studies.keys())
    strata, strat_strategy = _prepare_strata(sorted_patient_ids, patient_to_studies)

    holdout_ratio = val_ratio + cal_ratio
    train_pids, temp_pids = _stratified_split_ids(
        sorted_patient_ids,
        strata=strata,
        test_size=holdout_ratio,
        seed=seed,
    )

    # Second split: val vs calibration
    temp_strata, strat_strategy_2 = _prepare_strata(
        temp_pids, patient_to_studies, min_count_per_stratum=2
    )
    cal_fraction_of_temp = cal_ratio / holdout_ratio
    val_pids, cal_pids = _stratified_split_ids(
        temp_pids,
        strata=temp_strata,
        test_size=cal_fraction_of_temp,
        seed=seed + 1,
    )

    train_pid_set = set(train_pids)
    val_pid_set = set(val_pids)
    cal_pid_set = set(cal_pids)
    test_pid_set = valid_patients_all

    # Hard patient-disjoint checks (fail closed with explicit exceptions, never stripped by -O)
    if not train_pid_set.isdisjoint(val_pid_set):
        raise ValueError("Patient leakage detected between train and val splits!")
    if not train_pid_set.isdisjoint(cal_pid_set):
        raise ValueError("Patient leakage detected between train and calibration splits!")
    if not val_pid_set.isdisjoint(cal_pid_set):
        raise ValueError("Patient leakage detected between val and calibration splits!")
    if not train_pid_set.isdisjoint(test_pid_set):
        raise ValueError("Patient leakage detected between train and test splits!")
    if not val_pid_set.isdisjoint(test_pid_set):
        raise ValueError("Patient leakage detected between val and test splits!")
    if not cal_pid_set.isdisjoint(test_pid_set):
        raise ValueError("Patient leakage detected between calibration and test splits!")

    train_records = [r for r in official_train if r.patient_id in train_pid_set]
    val_records = [r for r in official_train if r.patient_id in val_pid_set]
    cal_records = [r for r in official_train if r.patient_id in cal_pid_set]
    test_records = list(official_valid)

    summary: Dict[str, Any] = {
        "seed": seed,
        "split_convention": "Option A: MURA train -> 80% train / 10% val / 10% calibration; MURA valid -> held-out test",
        "requested_ratios": {
            "train": train_ratio,
            "val": val_ratio,
            "calibration": cal_ratio,
        },
        "stratification": {
            "stage1_train_vs_valcal": strat_strategy,
            "stage2_val_vs_cal": strat_strategy_2,
        },
        "patient_overlap_checks": {
            "train_vs_val": len(train_pid_set & val_pid_set),
            "train_vs_calibration": len(train_pid_set & cal_pid_set),
            "val_vs_calibration": len(val_pid_set & cal_pid_set),
            "official_train_vs_valid": len(official_overlap),
            "official_train_vs_valid_ids": official_overlap,
        },
        "splits": {
            "train": _split_stats(train_records),
            "val": _split_stats(val_records),
            "calibration": _split_stats(cal_records),
            "test": _split_stats(test_records),
        },
    }

    if inspection_report is not None:
        summary["inspection_report"] = inspection_report.to_dict()

    return SplitResult(
        train=train_records,
        val=val_records,
        calibration=cal_records,
        test=test_records,
        summary=summary,
    )


def save_splits(split_result: SplitResult, output_dir: str | Path) -> Dict[str, Path]:
    """Saves immutable split manifests (CSV) and split_summary.json to output_dir."""
    out = Path(output_dir)
    out.mkdir(parents=True, exist_ok=True)

    outputs: Dict[str, Path] = {}
    split_map = {
        "train": split_result.train,
        "val": split_result.val,
        "calibration": split_result.calibration,
        "test": split_result.test,
    }

    columns = [
        "patient_id",
        "study_id",
        "anatomical_region",
        "label",
        "label_int",
        "image_paths",
        "image_count",
        "dataset_partition",
    ]

    for name, records in split_map.items():
        df = pd.DataFrame([r.to_manifest_row() for r in records], columns=columns)
        csv_path = out / f"{name}.csv"
        df.to_csv(csv_path, index=False)
        outputs[name] = csv_path

    summary_path = out / "split_summary.json"
    with summary_path.open("w", encoding="utf-8") as f:
        json.dump(split_result.summary, f, indent=2)
    outputs["summary"] = summary_path

    return outputs
