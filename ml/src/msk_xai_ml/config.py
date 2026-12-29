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


@dataclass
class EvaluationConfig:
    default_threshold: float = 0.5
    sensitivity_target: float = 0.90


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

