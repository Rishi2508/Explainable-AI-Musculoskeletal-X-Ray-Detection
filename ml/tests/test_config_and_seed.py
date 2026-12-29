"""Tests for Stage 1: YAML config loading and deterministic seeding."""

from pathlib import Path

import pytest
import torch

from msk_xai_ml.config import ExperimentConfig, load_config
from msk_xai_ml.seed import set_global_seed


def test_load_baseline_config():
    cfg_path = Path(__file__).resolve().parents[1] / "configs" / "p1_baseline.yaml"
    cfg = load_config(cfg_path)
    assert isinstance(cfg, ExperimentConfig)
    assert cfg.data.image_size == 320
    assert cfg.data.train_ratio == 0.80
    assert cfg.data.val_ratio == 0.10
    assert cfg.data.cal_ratio == 0.10
    assert cfg.model.backbone == "densenet169"
    assert cfg.model.pooling == "mean"


def test_invalid_split_ratio_raises(tmp_path: Path):
    bad_yaml = tmp_path / "bad.yaml"
    bad_yaml.write_text("data:\n  train_ratio: 0.5\n  val_ratio: 0.2\n  cal_ratio: 0.1\n")
    with pytest.raises(ValueError, match="sum to 1.0"):
        load_config(bad_yaml)


def test_set_global_seed_reproducible():
    set_global_seed(123)
    a = torch.rand(4)
    set_global_seed(123)
    b = torch.rand(4)
    assert torch.allclose(a, b)

