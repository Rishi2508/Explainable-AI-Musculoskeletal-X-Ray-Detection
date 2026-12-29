"""Tests for study-level MuraStudyDataset, transforms, and variable-K collation."""

import json
from pathlib import Path

import pandas as pd
import pytest
import torch
from PIL import Image

from msk_xai_ml.data.dataset import MuraStudyDataset, collate_study_batch
from msk_xai_ml.data.transforms import build_transforms


def _make_manifest(tmp_path: Path) -> tuple[Path, Path]:
    data_root = tmp_path / "mura_root"
    img_paths = [
        "train/XR_WRIST/patient00001/study1_positive/image1.png",
        "train/XR_WRIST/patient00001/study1_positive/image2.png",
        "train/XR_WRIST/patient00001/study1_positive/image3.png",
        "train/XR_ELBOW/patient00002/study1_negative/image1.png",
    ]
    for rel in img_paths:
        p = data_root / rel
        p.parent.mkdir(parents=True, exist_ok=True)
        Image.new("L", (64, 48), color=100).save(p, format="PNG")

    manifest_csv = tmp_path / "train.csv"
    df = pd.DataFrame(
        [
            {
                "patient_id": "patient00001",
                "study_id": "train/XR_WRIST/patient00001/study1_positive",
                "anatomical_region": "wrist",
                "label": "Abnormal",
                "label_int": 1,
                "image_paths": json.dumps(img_paths[:3]),
                "image_count": 3,
                "dataset_partition": "train",
            },
            {
                "patient_id": "patient00002",
                "study_id": "train/XR_ELBOW/patient00002/study1_negative",
                "anatomical_region": "elbow",
                "label": "Normal",
                "label_int": 0,
                "image_paths": json.dumps(img_paths[3:]),
                "image_count": 1,
                "dataset_partition": "train",
            },
        ]
    )
    df.to_csv(manifest_csv, index=False)
    return manifest_csv, data_root


def test_multiview_dataset_and_collate(tmp_path: Path):
    manifest_csv, data_root = _make_manifest(tmp_path)
    tf = build_transforms(image_size=64, is_train=False)
    ds = MuraStudyDataset(manifest_csv, data_root, transform=tf)

    assert len(ds) == 2
    s0 = ds[0]
    s1 = ds[1]
    assert s0["views"].shape == (3, 3, 64, 64)
    assert s1["views"].shape == (1, 3, 64, 64)

    batch = collate_study_batch([s0, s1])
    assert batch["views"].shape == (2, 3, 3, 64, 64)
    assert batch["view_mask"].shape == (2, 3)
    assert torch.equal(batch["view_mask"][0], torch.tensor([True, True, True]))
    assert torch.equal(batch["view_mask"][1], torch.tensor([True, False, False]))
    assert torch.equal(batch["labels"], torch.tensor([1.0, 0.0]))


def test_missing_image_raises_clear_error(tmp_path: Path):
    manifest_csv, data_root = _make_manifest(tmp_path)
    (data_root / "train/XR_ELBOW/patient00002/study1_negative/image1.png").unlink()
    ds = MuraStudyDataset(manifest_csv, data_root, transform=build_transforms(64, False))
    with pytest.raises(FileNotFoundError):
        _ = ds[1]

