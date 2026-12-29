"""Study-level PyTorch Dataset and multi-view collate function for MURA manifests."""

from __future__ import annotations

import json
import logging
from pathlib import Path
from typing import Any, Callable, Dict, List, Optional, Sequence, Tuple

import pandas as pd
import torch
from PIL import Image
from torch.utils.data import Dataset

logger = logging.getLogger("msk_xai_ml.dataset")


class MuraStudyDataset(Dataset):
    """
    Loads MURA studies from a split manifest CSV (train.csv, val.csv, calibration.csv, test.csv).
    Each item represents one complete radiographic study with 1..K views.
    """

    def __init__(
        self,
        manifest_csv: str | Path,
        data_root: str | Path,
        transform: Optional[Callable[[Image.Image], torch.Tensor]] = None,
    ) -> None:
        self.manifest_path = Path(manifest_csv)
        self.data_root = Path(data_root)
        self.transform = transform

        if not self.manifest_path.exists():
            raise FileNotFoundError(f"Manifest CSV not found: {self.manifest_path}")
        if not self.data_root.exists():
            raise FileNotFoundError(f"Dataset root not found: {self.data_root}")

        self.df = pd.read_csv(self.manifest_path)
        required_cols = {
            "patient_id",
            "study_id",
            "anatomical_region",
            "label_int",
            "image_paths",
        }
        missing_cols = required_cols - set(self.df.columns)
        if missing_cols:
            raise ValueError(f"Manifest {self.manifest_path} missing required columns: {missing_cols}")

        self.records: List[Dict[str, Any]] = []
        for idx, row in self.df.iterrows():
            raw_paths = row["image_paths"]
            paths = json.loads(raw_paths) if isinstance(raw_paths, str) else list(raw_paths)
            if not isinstance(paths, list) or not paths or not all(isinstance(p, str) and p for p in paths):
                raise ValueError(f"Study {row['study_id']} at row {idx} has invalid or empty image_paths.")
            label_int = int(row["label_int"])
            if label_int not in (0, 1):
                raise ValueError(f"Study {row['study_id']} at row {idx} has invalid label_int={label_int}.")
            self.records.append(
                {
                    "patient_id": str(row["patient_id"]),
                    "study_id": str(row["study_id"]),
                    "anatomical_region": str(row["anatomical_region"]),
                    "label_int": label_int,
                    "image_paths": paths,
                }
            )

    def __len__(self) -> int:
        return len(self.records)

    @property
    def labels(self) -> List[int]:
        return [r["label_int"] for r in self.records]

    def _load_image(self, rel_path: str) -> Image.Image:
        full_path = self.data_root / rel_path
        if not full_path.exists():
            raise FileNotFoundError(f"Study image file not found: {full_path}")
        try:
            with Image.open(full_path) as img:
                return img.convert("RGB")
        except Exception as exc:
            raise RuntimeError(f"Failed to load image '{full_path}': {exc}") from exc

    def __getitem__(self, index: int) -> Dict[str, Any]:
        rec = self.records[index]
        views: List[torch.Tensor] = []

        for rel_path in rec["image_paths"]:
            img = self._load_image(rel_path)
            if self.transform is not None:
                tensor = self.transform(img)
            else:
                # Minimal fallback tensor if no transform passed
                import numpy as np

                arr = torch.from_numpy(np.array(img)).permute(2, 0, 1).float() / 255.0
                tensor = arr
            views.append(tensor)

        views_tensor = torch.stack(views, dim=0)  # [K, C, H, W]
        return {
            "views": views_tensor,
            "num_views": views_tensor.shape[0],
            "label": torch.tensor(rec["label_int"], dtype=torch.float32),
            "study_id": rec["study_id"],
            "patient_id": rec["patient_id"],
            "anatomical_region": rec["anatomical_region"],
        }


def collate_study_batch(batch: Sequence[Dict[str, Any]]) -> Dict[str, Any]:
    """
    Pads variable-length study view bags [K_i, C, H, W] to [B, K_max, C, H, W]
    and produces a boolean view_mask [B, K_max] (True for valid views, False for padding).
    """
    batch_size = len(batch)
    max_views = max(item["num_views"] for item in batch)
    c, h, w = batch[0]["views"].shape[1:]

    padded_views = torch.zeros((batch_size, max_views, c, h, w), dtype=batch[0]["views"].dtype)
    view_mask = torch.zeros((batch_size, max_views), dtype=torch.bool)
    labels = torch.stack([item["label"] for item in batch], dim=0)

    study_ids: List[str] = []
    patient_ids: List[str] = []
    regions: List[str] = []

    for i, item in enumerate(batch):
        k = item["num_views"]
        padded_views[i, :k] = item["views"]
        view_mask[i, :k] = True
        study_ids.append(item["study_id"])
        patient_ids.append(item["patient_id"])
        regions.append(item["anatomical_region"])

    return {
        "views": padded_views,
        "view_mask": view_mask,
        "labels": labels,
        "study_ids": study_ids,
        "patient_ids": patient_ids,
        "anatomical_regions": regions,
    }

