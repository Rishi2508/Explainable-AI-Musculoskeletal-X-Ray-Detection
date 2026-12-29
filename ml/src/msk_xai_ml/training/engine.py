"""Training and validation engine for P1 DenseNet-169 baseline."""

from __future__ import annotations

import logging
import math
from dataclasses import dataclass
from pathlib import Path
from typing import Any, Dict, List, Optional, Sequence

import torch
import torch.nn as nn
from torch.utils.data import DataLoader
from tqdm import tqdm

from msk_xai_ml.config import ExperimentConfig
from msk_xai_ml.evaluation.metrics import compute_study_metrics, evaluate_predictions_by_region
from msk_xai_ml.tracking.logger import ExperimentLogger
from msk_xai_ml.training.checkpoint import (
    apply_checkpoint_payload,
    read_checkpoint_payload,
    save_checkpoint,
)

logger = logging.getLogger("msk_xai_ml.engine")


@dataclass
class TrainingSummary:
    best_epoch: int
    best_val_auroc: float
    best_checkpoint: Path
    last_checkpoint: Path
    history: List[Dict[str, Any]]


def compute_pos_weight(labels: Sequence[int]) -> torch.Tensor:
    """Computes pos_weight = N_negative / N_positive for BCEWithLogitsLoss."""
    n_pos = sum(1 for y in labels if int(y) == 1)
    n_neg = sum(1 for y in labels if int(y) == 0)
    if n_pos == 0:
        return torch.tensor([1.0], dtype=torch.float32)
    return torch.tensor([n_neg / n_pos], dtype=torch.float32)


def get_device() -> torch.device:
    return torch.device("cuda" if torch.cuda.is_available() else "cpu")


@torch.no_grad()
def evaluate_loader(
    model: nn.Module,
    loader: DataLoader,
    criterion: nn.Module,
    device: torch.device,
    threshold: float = 0.5,
    use_amp: bool = False,
) -> Dict[str, Any]:
    """Runs study-level inference over a DataLoader and computes loss + metrics."""
    model.eval()
    total_loss = 0.0
    total_samples = 0

    all_labels: List[int] = []
    all_probs: List[float] = []
    all_regions: List[str] = []
    all_study_ids: List[str] = []

    amp_enabled = use_amp and device.type == "cuda"

    for batch in loader:
        views = batch["views"].to(device, non_blocking=True)
        view_mask = batch["view_mask"].to(device, non_blocking=True)
        labels = batch["labels"].to(device, non_blocking=True)

        with torch.amp.autocast("cuda", enabled=amp_enabled):
            logits = model(views, view_mask=view_mask)
            loss = criterion(logits, labels)

        probs = torch.sigmoid(logits)
        batch_size = labels.shape[0]
        total_loss += float(loss.item()) * batch_size
        total_samples += batch_size

        all_labels.extend(labels.detach().cpu().long().tolist())
        all_probs.extend(probs.detach().cpu().float().tolist())
        all_regions.extend(batch["anatomical_regions"])
        all_study_ids.extend(batch["study_ids"])

    avg_loss = total_loss / max(total_samples, 1)
    metrics = evaluate_predictions_by_region(
        y_true=all_labels,
        y_prob=all_probs,
        regions=all_regions,
        threshold=threshold,
    )
    metrics["loss"] = float(avg_loss)
    metrics["predictions"] = [
        {"study_id": sid, "region": reg, "label": yt, "prob": yp}
        for sid, reg, yt, yp in zip(all_study_ids, all_regions, all_labels, all_probs)
    ]
    return metrics


def train_baseline(
    model: nn.Module,
    train_loader: DataLoader,
    val_loader: DataLoader,
    train_labels: Sequence[int],
    cfg: ExperimentConfig,
    run_dir: str | Path,
    resume_from: Optional[str | Path] = None,
    show_progress: bool = True,
) -> TrainingSummary:
    """
    Trains DenseNet169Baseline using train_loader and validates on val_loader.
    Never accesses calibration or test splits.
    """
    device = get_device()
    model = model.to(device)

    amp_enabled = cfg.training.use_amp and device.type == "cuda"
    pos_weight = compute_pos_weight(train_labels).to(device)
    criterion = nn.BCEWithLogitsLoss(pos_weight=pos_weight)

    optimizer = torch.optim.AdamW(
        [
            {"params": model.backbone.parameters(), "lr": cfg.training.lr},
            {"params": model.head.parameters(), "lr": cfg.training.head_lr},
        ],
        weight_decay=cfg.training.weight_decay,
    )
    scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(
        optimizer, T_max=max(cfg.training.epochs, 1)
    )
    scaler = torch.amp.GradScaler("cuda", enabled=amp_enabled)

    start_epoch = 1
    best_val_auroc = -1.0
    best_epoch = 0
    epochs_without_improvement = 0
    history: List[Dict[str, Any]] = []

    if resume_from is not None:
        # Read and validate compatibility BEFORE mutating any state or overwriting config.yaml
        ckpt = read_checkpoint_payload(resume_from, map_location=device)
        ckpt_cfg = ckpt.get("config") or {}
        ckpt_model = ckpt_cfg.get("model") or {}
        ckpt_data = ckpt_cfg.get("data") or {}
        ckpt_train = ckpt_cfg.get("training") or {}
        if ckpt_model.get("backbone") and ckpt_model["backbone"] != cfg.model.backbone:
            raise ValueError(
                f"Checkpoint backbone '{ckpt_model['backbone']}' does not match config '{cfg.model.backbone}'."
            )
        if ckpt_model.get("pooling") and ckpt_model["pooling"] != cfg.model.pooling:
            raise ValueError(
                f"Checkpoint pooling '{ckpt_model['pooling']}' does not match config '{cfg.model.pooling}'."
            )
        if "dropout" in ckpt_model and float(ckpt_model["dropout"]) != cfg.model.dropout:
            raise ValueError(
                f"Checkpoint dropout {ckpt_model['dropout']} does not match config {cfg.model.dropout}."
            )
        if ckpt_data.get("image_size") and int(ckpt_data["image_size"]) != cfg.data.image_size:
            raise ValueError(
                f"Checkpoint image_size {ckpt_data['image_size']} does not match config {cfg.data.image_size}."
            )
        if "seed" in ckpt_cfg and int(ckpt_cfg["seed"]) != cfg.seed:
            raise ValueError(
                f"Checkpoint seed {ckpt_cfg['seed']} does not match config {cfg.seed}."
            )
        if "lr" in ckpt_train and float(ckpt_train["lr"]) != cfg.training.lr:
            raise ValueError(
                f"Checkpoint lr {ckpt_train['lr']} does not match config {cfg.training.lr}."
            )
        if "head_lr" in ckpt_train and float(ckpt_train["head_lr"]) != cfg.training.head_lr:
            raise ValueError(
                f"Checkpoint head_lr {ckpt_train['head_lr']} does not match config {cfg.training.head_lr}."
            )
        if "weight_decay" in ckpt_train and float(ckpt_train["weight_decay"]) != cfg.training.weight_decay:
            raise ValueError(
                f"Checkpoint weight_decay {ckpt_train['weight_decay']} does not match config {cfg.training.weight_decay}."
            )

        apply_checkpoint_payload(
            ckpt,
            model=model,
            optimizer=optimizer,
            scheduler=scheduler,
            scaler=scaler if amp_enabled else None,
        )
        start_epoch = int(ckpt["epoch"]) + 1
        best_val_auroc = float(ckpt.get("best_val_auroc", -1.0))
        epochs_without_improvement = int(ckpt.get("epochs_without_improvement", 0))
        history = list(ckpt.get("history", []))

    exp_logger = ExperimentLogger(run_dir)
    exp_logger.save_config(cfg.to_dict())
    if history:
        exp_logger.set_history(history)
        for row in history:
            raw_auroc = row.get("val_auroc")
            if raw_auroc is not None and float(raw_auroc) == best_val_auroc:
                best_epoch = int(row.get("epoch", 0))

    run_path = Path(run_dir)
    best_ckpt_path = run_path / "best.pt"
    last_ckpt_path = run_path / "last.pt"

    for epoch in range(start_epoch, cfg.training.epochs + 1):
        model.train()
        running_loss = 0.0
        total_train = 0

        iterator = (
            tqdm(train_loader, desc=f"Epoch {epoch}/{cfg.training.epochs}", leave=False)
            if show_progress
            else train_loader
        )

        for batch in iterator:
            views = batch["views"].to(device, non_blocking=True)
            view_mask = batch["view_mask"].to(device, non_blocking=True)
            labels = batch["labels"].to(device, non_blocking=True)

            optimizer.zero_grad(set_to_none=True)
            with torch.amp.autocast("cuda", enabled=amp_enabled):
                logits = model(views, view_mask=view_mask)
                loss = criterion(logits, labels)

            scaler.scale(loss).backward()
            if cfg.training.grad_clip_norm > 0:
                scaler.unscale_(optimizer)
                torch.nn.utils.clip_grad_norm_(model.parameters(), cfg.training.grad_clip_norm)
            scaler.step(optimizer)
            scaler.update()

            bs = labels.shape[0]
            running_loss += float(loss.item()) * bs
            total_train += bs

        scheduler.step()
        train_loss = running_loss / max(total_train, 1)

        val_res = evaluate_loader(
            model=model,
            loader=val_loader,
            criterion=criterion,
            device=device,
            threshold=cfg.evaluation.default_threshold,
            use_amp=cfg.training.use_amp,
        )
        val_overall = val_res["overall"]
        val_auroc = float(val_overall["auroc"])
        val_loss = float(val_res["loss"])

        epoch_record = {
            "epoch": epoch,
            "train_loss": round(train_loss, 6),
            "val_loss": round(val_loss, 6),
            "val_auroc": None if math.isnan(val_auroc) else round(val_auroc, 6),
            "val_accuracy": round(float(val_overall["accuracy"]), 6),
            "val_sensitivity": round(float(val_overall["sensitivity"]), 6),
            "val_specificity": round(float(val_overall["specificity"]), 6),
            "val_f1": round(float(val_overall["f1"]), 6),
            "val_kappa": round(float(val_overall["cohen_kappa"]), 6),
            "lr_backbone": optimizer.param_groups[0]["lr"],
        }
        history.append(epoch_record)
        exp_logger.log_epoch(epoch_record)

        # Save best checkpoint on validation AUROC improvement
        comparable_auroc = -1.0 if math.isnan(val_auroc) else val_auroc
        if comparable_auroc > best_val_auroc:
            best_val_auroc = comparable_auroc
            best_epoch = epoch
            epochs_without_improvement = 0
            save_checkpoint(
                best_ckpt_path,
                epoch=epoch,
                model=model,
                optimizer=optimizer,
                scheduler=scheduler,
                scaler=scaler if amp_enabled else None,
                best_val_auroc=best_val_auroc,
                epochs_without_improvement=epochs_without_improvement,
                config_dict=cfg.to_dict(),
                history=history,
            )
            exp_logger.save_metrics("best_val_metrics", val_res)
        else:
            epochs_without_improvement += 1

        # Always save latest checkpoint for resume support
        save_checkpoint(
            last_ckpt_path,
            epoch=epoch,
            model=model,
            optimizer=optimizer,
            scheduler=scheduler,
            scaler=scaler if amp_enabled else None,
            best_val_auroc=best_val_auroc,
            epochs_without_improvement=epochs_without_improvement,
            config_dict=cfg.to_dict(),
            history=history,
        )

        if epochs_without_improvement >= cfg.training.early_stopping_patience:
            logger.info(
                f"Early stopping triggered at epoch {epoch} "
                f"(best val AUROC={best_val_auroc:.4f} at epoch {best_epoch})."
            )
            break

    return TrainingSummary(
        best_epoch=best_epoch,
        best_val_auroc=best_val_auroc,
        best_checkpoint=best_ckpt_path,
        last_checkpoint=last_ckpt_path,
        history=history,
    )

