"""YAML-driven configuration dataclasses for P1 experiments."""

from dataclasses import asdict, dataclass, field
from pathlib import Path
from typing import Any, Dict

import yaml


@dataclass
class DataConfig:
    image_size: int = 320
    train_ratio: float = 0.80
    val_ratio: float = 0.10
    cal_ratio: float = 0.10
    num_workers: int = 4
    pin_memory: bool = True

    def __post_init__(self) -> None:
        if self.image_size <= 0:
            raise ValueError(f"image_size must be positive, got {self.image_size}")
        if self.train_ratio <= 0 or self.val_ratio <= 0 or self.cal_ratio <= 0:
            raise ValueError(
                f"All split ratios must be > 0, got train={self.train_ratio}, val={self.val_ratio}, cal={self.cal_ratio}"
            )
        if self.num_workers < 0:
            raise ValueError(f"num_workers must be >= 0, got {self.num_workers}")
        total = round(self.train_ratio + self.val_ratio + self.cal_ratio, 6)
        if abs(total - 1.0) > 1e-5:
            raise ValueError(
                f"Split ratios must sum to 1.0, got {self.train_ratio} + {self.val_ratio} + {self.cal_ratio} = {total}"
            )


@dataclass
class ModelConfig:
    backbone: str = "densenet169"
    pretrained: bool = True
    pooling: str = "mean"
    dropout: float = 0.2

    def __post_init__(self) -> None:
        if self.backbone != "densenet169":
            raise ValueError(
                f"Unsupported P1 backbone '{self.backbone}'. Only 'densenet169' is supported in P1."
            )
        if self.pooling != "mean":
            raise ValueError(
                f"Unsupported P1 pooling '{self.pooling}'. Only 'mean' is supported in P1."
            )
        if not (0.0 <= self.dropout < 1.0):
            raise ValueError(f"dropout must be in [0.0, 1.0), got {self.dropout}")


@dataclass
class TrainingConfig:
    epochs: int = 30
    batch_size: int = 16
    lr: float = 1e-4
    head_lr: float = 1e-3
    weight_decay: float = 1e-4
    use_amp: bool = True
    early_stopping_patience: int = 7
    grad_clip_norm: float = 1.0

    def __post_init__(self) -> None:
        if self.epochs < 1:
            raise ValueError(f"epochs must be >= 1, got {self.epochs}")
        if self.batch_size < 1:
            raise ValueError(f"batch_size must be >= 1, got {self.batch_size}")
        if self.lr <= 0 or self.head_lr <= 0:
            raise ValueError(f"Learning rates must be > 0, got lr={self.lr}, head_lr={self.head_lr}")
        if self.weight_decay < 0:
            raise ValueError(f"weight_decay must be >= 0, got {self.weight_decay}")
        if self.early_stopping_patience < 1:
            raise ValueError(
                f"early_stopping_patience must be >= 1, got {self.early_stopping_patience}"
            )
        if self.grad_clip_norm < 0:
            raise ValueError(f"grad_clip_norm must be >= 0, got {self.grad_clip_norm}")


@dataclass
class EvaluationConfig:
    default_threshold: float = 0.5
    sensitivity_target: float = 0.90

    def __post_init__(self) -> None:
        if not (0.0 < self.default_threshold < 1.0):
            raise ValueError(
                f"default_threshold must be in (0.0, 1.0), got {self.default_threshold}"
            )
        if not (0.0 < self.sensitivity_target < 1.0):
            raise ValueError(
                f"sensitivity_target must be in (0.0, 1.0), got {self.sensitivity_target}"
            )


@dataclass
class ExperimentConfig:
    experiment_name: str = "p1_densenet169_meanpool_baseline"
    seed: int = 42
    data: DataConfig = field(default_factory=DataConfig)
    model: ModelConfig = field(default_factory=ModelConfig)
    training: TrainingConfig = field(default_factory=TrainingConfig)
    evaluation: EvaluationConfig = field(default_factory=EvaluationConfig)

    def to_dict(self) -> Dict[str, Any]:
        return asdict(self)


def load_config(config_path: str | Path) -> ExperimentConfig:
    """Loads and validates an ExperimentConfig from a YAML file."""
    path = Path(config_path)
    if not path.exists():
        raise FileNotFoundError(f"Config file not found: {path}")

    with path.open("r", encoding="utf-8") as f:
        raw: Dict[str, Any] = yaml.safe_load(f) or {}

    return ExperimentConfig(
        experiment_name=raw.get("experiment_name", "p1_densenet169_meanpool_baseline"),
        seed=int(raw.get("seed", 42)),
        data=DataConfig(**raw.get("data", {})),
        model=ModelConfig(**raw.get("model", {})),
        training=TrainingConfig(**raw.get("training", {})),
        evaluation=EvaluationConfig(**raw.get("evaluation", {})),
    )

