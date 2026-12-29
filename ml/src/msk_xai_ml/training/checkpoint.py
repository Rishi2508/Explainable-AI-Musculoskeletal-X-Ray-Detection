"""Checkpoint saving and loading for resumable training and evaluation.

Note on reproducibility: checkpoints save and restore Python, NumPy, and PyTorch
CPU/CUDA RNG states. When DataLoader uses num_workers > 0, worker-process RNG
streams are not captured, so resumed runs are best-effort reproducible rather than
guaranteed bit-exact across multi-worker DataLoaders.
"""

from __future__ import annotations

import random
from pathlib import Path
from typing import Any, Dict, Optional

import numpy as np
import torch
import torch.nn as nn


def _capture_rng_states() -> Dict[str, Any]:
    return {
        "python": random.getstate(),
        "numpy": np.random.get_state(),
        "torch_cpu": torch.get_rng_state(),
        "torch_cuda": torch.cuda.get_rng_state_all() if torch.cuda.is_available() else None,
    }


def _restore_rng_states(rng_states: Optional[Dict[str, Any]]) -> None:
    if not rng_states:
        return
    if rng_states.get("python") is not None:
        random.setstate(rng_states["python"])
    if rng_states.get("numpy") is not None:
        np.random.set_state(rng_states["numpy"])
    if rng_states.get("torch_cpu") is not None:
        cpu_state = rng_states["torch_cpu"]
        if isinstance(cpu_state, torch.Tensor):
            torch.set_rng_state(cpu_state.cpu())
    if torch.cuda.is_available() and rng_states.get("torch_cuda") is not None:
        cuda_states = [s.cpu() if isinstance(s, torch.Tensor) else s for s in rng_states["torch_cuda"]]
        torch.cuda.set_rng_state_all(cuda_states)


def save_checkpoint(
    path: str | Path,
    epoch: int,
    model: nn.Module,
    optimizer: Optional[torch.optim.Optimizer],
    scheduler: Optional[Any],
    scaler: Optional[Any],
    best_val_auroc: float,
    epochs_without_improvement: int,
    config_dict: Dict[str, Any],
    history: list[Dict[str, Any]],
) -> Path:
    """Saves a complete training checkpoint (including RNG states) for resuming or inference."""
    out_path = Path(path)
    out_path.parent.mkdir(parents=True, exist_ok=True)

    payload = {
        "epoch": epoch,
        "model_state_dict": model.state_dict(),
        "optimizer_state_dict": optimizer.state_dict() if optimizer is not None else None,
        "scheduler_state_dict": scheduler.state_dict() if scheduler is not None else None,
        "scaler_state_dict": scaler.state_dict() if scaler is not None else None,
        "best_val_auroc": best_val_auroc,
        "epochs_without_improvement": epochs_without_improvement,
        "config": config_dict,
        "history": history,
        "rng_states": _capture_rng_states(),
    }
    torch.save(payload, out_path)
    return out_path


def load_checkpoint(
    path: str | Path,
    model: nn.Module,
    optimizer: Optional[torch.optim.Optimizer] = None,
    scheduler: Optional[Any] = None,
    scaler: Optional[Any] = None,
    map_location: str | torch.device = "cpu",
    restore_rng: bool = True,
) -> Dict[str, Any]:
    """Loads a saved checkpoint into model (and optionally optimizer/scheduler/scaler/RNG)."""
    ckpt_path = Path(path)
    if not ckpt_path.exists():
        raise FileNotFoundError(f"Checkpoint not found: {ckpt_path}")

    payload = torch.load(ckpt_path, map_location=map_location, weights_only=False)
    model.load_state_dict(payload["model_state_dict"])

    if optimizer is not None and payload.get("optimizer_state_dict") is not None:
        optimizer.load_state_dict(payload["optimizer_state_dict"])
    if scheduler is not None and payload.get("scheduler_state_dict") is not None:
        scheduler.load_state_dict(payload["scheduler_state_dict"])
    if scaler is not None and payload.get("scaler_state_dict") is not None:
        scaler.load_state_dict(payload["scaler_state_dict"])
    if restore_rng and optimizer is not None:
        _restore_rng_states(payload.get("rng_states"))

    return payload

