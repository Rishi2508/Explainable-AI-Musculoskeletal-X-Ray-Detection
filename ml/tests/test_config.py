"""Non-PyTorch tests for YAML config validation (P1.1)."""

from pathlib import Path

import pytest

from msk_xai_ml.config import ExperimentConfig, load_config


def test_load_baseline_config_valid():
    cfg_path = Path(__file__).resolve().parents[1] / "configs" / "p1_baseline.yaml"
    cfg = load_config(cfg_path)
    assert isinstance(cfg, ExperimentConfig)
    assert cfg.model.backbone == "densenet169"
    assert cfg.model.pooling == "mean"


def test_unsupported_backbone_raises(tmp_path: Path):
    bad = tmp_path / "bad_backbone.yaml"
    bad.write_text("model:\n  backbone: resnet50\n", encoding="utf-8")
    with pytest.raises(ValueError, match="Unsupported P1 backbone"):
        load_config(bad)


def test_unsupported_pooling_raises(tmp_path: Path):
    bad = tmp_path / "bad_pooling.yaml"
    bad.write_text("model:\n  pooling: attention\n", encoding="utf-8")
    with pytest.raises(ValueError, match="Unsupported P1 pooling"):
        load_config(bad)


def test_invalid_hyperparameters_raise(tmp_path: Path):
    bad_epochs = tmp_path / "bad_epochs.yaml"
    bad_epochs.write_text("training:\n  epochs: 0\n", encoding="utf-8")
    with pytest.raises(ValueError, match="epochs must be >= 1"):
        load_config(bad_epochs)

    bad_thresh = tmp_path / "bad_thresh.yaml"
    bad_thresh.write_text("evaluation:\n  default_threshold: 1.5\n", encoding="utf-8")
    with pytest.raises(ValueError, match="default_threshold"):
        load_config(bad_thresh)

    bad_ratio = tmp_path / "bad_ratio.yaml"
    bad_ratio.write_text("data:\n  train_ratio: 1.0\n  val_ratio: 0.0\n  cal_ratio: 0.0\n", encoding="utf-8")
    with pytest.raises(ValueError, match="All split ratios must be > 0"):
        load_config(bad_ratio)

