"""Reusable MURA v1.1 metadata parser and dataset integrity inspector."""

from __future__ import annotations

import csv
import json
import os
import re
import stat
from collections import defaultdict
from concurrent.futures import ThreadPoolExecutor
from dataclasses import asdict, dataclass
from pathlib import Path
from typing import Dict, List, Optional, Sequence, Tuple

from PIL import Image

MURA_REGION_MAP: Dict[str, str] = {
    "XR_ELBOW": "elbow",
    "XR_FINGER": "finger",
    "XR_FOREARM": "forearm",
    "XR_HAND": "hand",
    "XR_HUMERUS": "humerus",
    "XR_SHOULDER": "shoulder",
    "XR_WRIST": "wrist",
}

MURA_REGIONS: Tuple[str, ...] = tuple(MURA_REGION_MAP.values())
LABEL_MAP: Dict[int, str] = {0: "Normal", 1: "Abnormal"}

_PATIENT_RE = re.compile(r"^patient\d+$")
_STUDY_RE = re.compile(r"^study\d+_(positive|negative)$")


@dataclass(frozen=True)
class StudyRecord:
    """Represents a single MURA radiographic study (containing 1..K image views)."""

    patient_id: str
    study_id: str
    anatomical_region: str
    label: str
    label_int: int
    image_paths: List[str]
    image_count: int
    dataset_partition: str

    def to_manifest_row(self) -> Dict[str, object]:
        return {
            "patient_id": self.patient_id,
            "study_id": self.study_id,
            "anatomical_region": self.anatomical_region,
            "label": self.label,
            "label_int": self.label_int,
            "image_paths": json.dumps(self.image_paths),
            "image_count": self.image_count,
            "dataset_partition": self.dataset_partition,
        }


@dataclass
class DatasetInspectionReport:
    """Summary of raw MURA v1.1 integrity, counts, and anomalies."""

    data_root: str
    train_images_csv_rows: int
    train_studies_csv_rows: int
    valid_images_csv_rows: int
    valid_studies_csv_rows: int
    total_studies: int
    total_images: int
    unique_patients_train: int
    unique_patients_valid: int
    official_patient_overlap_count: int
    official_patient_overlap_ids: List[str]
    missing_files: List[str]
    corrupted_images: List[str]
    duplicate_image_paths: List[str]
    duplicate_study_keys: List[str]
    malformed_records: List[str]
    unmatched_images: List[str]
    empty_studies: List[str]
    regions_found: List[str]
    verification_mode: str = "full"
    images_decoded_verified: bool = True

    def to_dict(self) -> Dict[str, object]:
        return asdict(self)


def normalize_mura_relative_path(raw_path: str) -> str:
    """
    Normalizes a MURA CSV path by converting backslashes to forward slashes,
    stripping any leading 'MURA-v1.1/' prefix, and trimming trailing slashes.
    """
    cleaned = raw_path.strip().replace("\\", "/").rstrip("/")
    if cleaned.startswith("MURA-v1.1/"):
        cleaned = cleaned[len("MURA-v1.1/") :]
    return cleaned


def extract_mura_identifiers(rel_path: str) -> Tuple[str, str, str, str]:
    """
    Extracts (partition, anatomical_region, patient_id, study_key) from a normalized
    MURA path such as 'train/XR_SHOULDER/patient00001/study1_positive/image1.png'
    or 'train/XR_SHOULDER/patient00001/study1_positive'.
    """
    parts = [p for p in rel_path.split("/") if p]
    if len(parts) < 4:
        raise ValueError(f"Malformed MURA path (expected >= 4 segments): '{rel_path}'")

    partition, raw_region, patient_id, study_folder = parts[0], parts[1], parts[2], parts[3]

    if partition not in ("train", "valid"):
        raise ValueError(f"Unexpected partition '{partition}' in path '{rel_path}'")
    if raw_region not in MURA_REGION_MAP:
        raise ValueError(f"Unknown anatomical region '{raw_region}' in path '{rel_path}'")
    if not _PATIENT_RE.match(patient_id):
        raise ValueError(f"Malformed patient ID '{patient_id}' in path '{rel_path}'")
    if not _STUDY_RE.match(study_folder):
        raise ValueError(f"Malformed study folder '{study_folder}' in path '{rel_path}'")

    region = MURA_REGION_MAP[raw_region]
    # Unique study identifier across the dataset
    study_key = f"{partition}/{raw_region}/{patient_id}/{study_folder}"
    return partition, region, patient_id, study_key


def _read_image_paths_csv(
    csv_path: Path, expected_partition: str
) -> Tuple[List[str], List[str], List[str]]:
    """Reads a MURA *_image_paths.csv (no header row)."""
    if not csv_path.exists():
        raise FileNotFoundError(f"Missing MURA image paths CSV: {csv_path}")

    paths: List[str] = []
    seen: set[str] = set()
    duplicates: List[str] = []
    malformed: List[str] = []

    with csv_path.open("r", encoding="utf-8", newline="") as f:
        reader = csv.reader(f)
        for line_no, row in enumerate(reader, start=1):
            if not row:
                continue
            if len(row) != 1:
                malformed.append(f"{csv_path.name}:{line_no} -> expected 1 column, got {len(row)}")
                continue
            norm = normalize_mura_relative_path(row[0])
            try:
                partition, _, _, _ = extract_mura_identifiers(norm)
                if partition != expected_partition:
                    malformed.append(
                        f"{csv_path.name}:{line_no} -> partition '{partition}' != '{expected_partition}'"
                    )
                    continue
            except ValueError as exc:
                malformed.append(f"{csv_path.name}:{line_no} -> {exc}")
                continue

            if norm in seen:
                duplicates.append(norm)
            else:
                seen.add(norm)
                paths.append(norm)

    return paths, duplicates, malformed


def _read_labeled_studies_csv(
    csv_path: Path, expected_partition: str
) -> Tuple[Dict[str, Tuple[str, str, str, int]], List[str], List[str]]:
    """Reads a MURA *_labeled_studies.csv (no header row: study_path,label)."""
    if not csv_path.exists():
        raise FileNotFoundError(f"Missing MURA labeled studies CSV: {csv_path}")

    studies: Dict[str, Tuple[str, str, str, int]] = {}
    duplicates: List[str] = []
    malformed: List[str] = []

    with csv_path.open("r", encoding="utf-8", newline="") as f:
        reader = csv.reader(f)
        for line_no, row in enumerate(reader, start=1):
            if not row:
                continue
            if len(row) != 2:
                malformed.append(f"{csv_path.name}:{line_no} -> expected 2 columns, got {len(row)}")
                continue

            norm_study = normalize_mura_relative_path(row[0])
            raw_label = row[1].strip()
            if raw_label not in ("0", "1"):
                malformed.append(f"{csv_path.name}:{line_no} -> invalid label '{raw_label}'")
                continue
            label_int = int(raw_label)

            try:
                partition, region, patient_id, study_key = extract_mura_identifiers(norm_study)
                if partition != expected_partition:
                    malformed.append(
                        f"{csv_path.name}:{line_no} -> partition '{partition}' != '{expected_partition}'"
                    )
                    continue
            except ValueError as exc:
                malformed.append(f"{csv_path.name}:{line_no} -> {exc}")
                continue

            if study_key in studies:
                duplicates.append(study_key)
            else:
                studies[study_key] = (partition, region, patient_id, label_int)

    return studies, duplicates, malformed


def _check_file_existence(full_path: Path) -> Optional[str]:
    """
    Checks regular-file existence and non-zero size using a single os.stat() call
    without calling PIL.Image.open().
    """
    try:
        st = os.stat(full_path)
    except OSError:
        return "missing"

    if not stat.S_ISREG(st.st_mode):
        return "missing"
    if st.st_size <= 0:
        return "empty (0-byte) file"
    return None


def _verify_image_file(full_path: Path) -> Optional[str]:
    """Verifies file existence, non-zero size, and PNG/image header readability."""
    existence_err = _check_file_existence(full_path)
    if existence_err is not None:
        return existence_err
    try:
        with Image.open(full_path) as img:
            img.verify()
        return None
    except Exception as exc:
        return f"corrupted ({exc})"


def _run_bounded_file_checks(
    paths: Sequence[Path],
    mode: str,
    workers: int,
) -> List[Optional[str]]:
    """
    Executes file checks in bounded batches while preserving exact input order.
    """
    check_fn = _verify_image_file if mode == "full" else _check_file_existence
    if workers == 1 or len(paths) <= 1:
        return [check_fn(p) for p in paths]

    results: List[Optional[str]] = []
    batch_size = max(workers * 16, 256)
    with ThreadPoolExecutor(max_workers=workers) as executor:
        for start in range(0, len(paths), batch_size):
            batch = paths[start : start + batch_size]
            results.extend(executor.map(check_fn, batch))
    return results


def parse_mura_dataset(
    data_root: str | Path,
    verify_images: bool = True,
    verification_mode: Optional[str] = None,
    workers: int = 16,
) -> Tuple[List[StudyRecord], DatasetInspectionReport]:
    """
    Parses the official MURA v1.1 dataset directory into study-level records
    and produces a comprehensive DatasetInspectionReport.

    Args:
        data_root: Root directory containing train/, valid/, and MURA CSV files.
        verify_images: Legacy boolean flag (used when verification_mode is None).
        verification_mode: Explicit mode 'existence' (no PIL decode) or 'full' (PIL decode).
        workers: Number of worker threads for filesystem verification (>= 1, default 16).
    """
    if workers < 1:
        raise ValueError(f"workers must be >= 1, got {workers}")

    if verification_mode is not None:
        if verification_mode not in ("existence", "full"):
            raise ValueError(
                f"Invalid verification_mode '{verification_mode}'. Expected 'existence' or 'full'."
            )
        mode = verification_mode
    else:
        mode = "full" if verify_images else "existence"
    root = Path(data_root)
    if not root.exists():
        raise FileNotFoundError(f"MURA dataset root not found: {root}")

    partitions: Sequence[Tuple[str, str, str]] = (
        ("train", "train_image_paths.csv", "train_labeled_studies.csv"),
        ("valid", "valid_image_paths.csv", "valid_labeled_studies.csv"),
    )

    all_records: List[StudyRecord] = []
    missing_files: List[str] = []
    corrupted_images: List[str] = []
    duplicate_image_paths: List[str] = []
    duplicate_study_keys: List[str] = []
    malformed_records: List[str] = []
    unmatched_images: List[str] = []
    empty_studies: List[str] = []

    counts_csv: Dict[str, int] = {}
    patients_by_partition: Dict[str, set[str]] = {"train": set(), "valid": set()}
    regions_seen: set[str] = set()
    total_images = 0

    for partition, img_csv_name, study_csv_name in partitions:
        img_paths, img_dups, img_mal = _read_image_paths_csv(root / img_csv_name, partition)
        studies_map, study_dups, study_mal = _read_labeled_studies_csv(root / study_csv_name, partition)

        counts_csv[f"{partition}_images"] = len(img_paths) + len(img_dups)
        counts_csv[f"{partition}_studies"] = len(studies_map) + len(study_dups)

        duplicate_image_paths.extend(img_dups)
        duplicate_study_keys.extend(study_dups)
        malformed_records.extend(img_mal)
        malformed_records.extend(study_mal)

        study_to_images: Dict[str, List[str]] = defaultdict(list)
        candidates: List[Tuple[str, str, Path]] = []

        for rel_img in img_paths:
            _, _, _, study_key = extract_mura_identifiers(rel_img)
            if study_key not in studies_map:
                unmatched_images.append(rel_img)
                continue
            candidates.append((study_key, rel_img, root / rel_img))

        check_errors = _run_bounded_file_checks(
            [c[2] for c in candidates],
            mode=mode,
            workers=workers,
        )

        for (study_key, rel_img, _), err in zip(candidates, check_errors):
            if err == "missing":
                missing_files.append(rel_img)
                continue
            if err is not None:
                corrupted_images.append(f"{rel_img}: {err}")
                continue
            study_to_images[study_key].append(rel_img)

        for study_key in sorted(studies_map.keys()):
            part, region, patient_id, label_int = studies_map[study_key]
            views = sorted(study_to_images.get(study_key, []))
            if not views:
                empty_studies.append(study_key)
                continue

            patients_by_partition[part].add(patient_id)
            regions_seen.add(region)
            total_images += len(views)

            all_records.append(
                StudyRecord(
                    patient_id=patient_id,
                    study_id=study_key,
                    anatomical_region=region,
                    label=LABEL_MAP[label_int],
                    label_int=label_int,
                    image_paths=views,
                    image_count=len(views),
                    dataset_partition=part,
                )
            )

    overlap = sorted(patients_by_partition["train"] & patients_by_partition["valid"])

    report = DatasetInspectionReport(
        data_root=str(root),
        train_images_csv_rows=counts_csv["train_images"],
        train_studies_csv_rows=counts_csv["train_studies"],
        valid_images_csv_rows=counts_csv["valid_images"],
        valid_studies_csv_rows=counts_csv["valid_studies"],
        total_studies=len(all_records),
        total_images=total_images,
        unique_patients_train=len(patients_by_partition["train"]),
        unique_patients_valid=len(patients_by_partition["valid"]),
        official_patient_overlap_count=len(overlap),
        official_patient_overlap_ids=overlap,
        missing_files=missing_files,
        corrupted_images=corrupted_images,
        duplicate_image_paths=duplicate_image_paths,
        duplicate_study_keys=duplicate_study_keys,
        malformed_records=malformed_records,
        unmatched_images=unmatched_images,
        empty_studies=empty_studies,
        regions_found=sorted(regions_seen),
        verification_mode=mode,
        images_decoded_verified=(mode == "full"),
    )
    return all_records, report


def inspect_mura_dataset(
    data_root: str | Path,
    verify_images: bool = True,
    verification_mode: Optional[str] = None,
    workers: int = 16,
) -> DatasetInspectionReport:
    """Convenience wrapper returning only the DatasetInspectionReport."""
    _, report = parse_mura_dataset(
        data_root=data_root,
        verify_images=verify_images,
        verification_mode=verification_mode,
        workers=workers,
    )
    return report

