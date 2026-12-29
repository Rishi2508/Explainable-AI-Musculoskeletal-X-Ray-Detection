"""Pure-NumPy study-level evaluation metrics for binary classification."""

from __future__ import annotations

from collections import defaultdict
from typing import Any, Dict, Sequence

import numpy as np


def _compute_auroc(y_true: np.ndarray, y_prob: np.ndarray) -> float:
    """Computes exact ROC AUC via rank-based Mann-Whitney U statistic."""
    n_pos = int((y_true == 1).sum())
    n_neg = int((y_true == 0).sum())
    if n_pos == 0 or n_neg == 0:
        return float("nan")

    # Sort descending by probability; handle ties with average rank
    order = np.argsort(-y_prob, kind="mergesort")
    y_sorted = y_true[order]
    p_sorted = y_prob[order]

    ranks = np.empty(len(y_sorted), dtype=np.float64)
    i = 0
    n = len(p_sorted)
    while i < n:
        j = i + 1
        while j < n and p_sorted[j] == p_sorted[i]:
            j += 1
        avg_rank = 0.5 * ((i + 1) + j)  # 1-indexed average rank
        ranks[i:j] = avg_rank
        i = j

    # Highest probability gets rank 1 -> invert for Mann-Whitney U
    pos_ranks_sum = ranks[y_sorted == 1].sum()
    u_stat = n_pos * n_neg + (n_pos * (n_pos + 1)) / 2.0 - pos_ranks_sum
    return float(u_stat / (n_pos * n_neg))


def _compute_cohen_kappa(tn: int, fp: int, fn: int, tp: int) -> float:
    total = tn + fp + fn + tp
    if total == 0:
        return 0.0
    p_o = (tp + tn) / total
    p_yes = ((tp + fp) / total) * ((tp + fn) / total)
    p_no = ((tn + fn) / total) * ((tn + fp) / total)
    p_e = p_yes + p_no
    if abs(1.0 - p_e) < 1e-12:
        return 0.0
    return float((p_o - p_e) / (1.0 - p_e))


def compute_study_metrics(
    y_true: Sequence[int] | np.ndarray,
    y_prob: Sequence[float] | np.ndarray,
    threshold: float = 0.5,
) -> Dict[str, Any]:
    """
    Computes study-level binary classification metrics:
    AUROC, accuracy, precision, recall/sensitivity, specificity, F1, Cohen's Kappa,
    and confusion matrix.
    """
    yt = np.asarray(y_true, dtype=np.int64)
    yp = np.asarray(y_prob, dtype=np.float64)

    if yt.shape != yp.shape:
        raise ValueError(f"Shape mismatch: y_true {yt.shape} vs y_prob {yp.shape}")
    if len(yt) == 0:
        raise ValueError("Cannot compute metrics on empty arrays.")

    y_pred = (yp >= threshold).astype(np.int64)

    tp = int(((yt == 1) & (y_pred == 1)).sum())
    tn = int(((yt == 0) & (y_pred == 0)).sum())
    fp = int(((yt == 0) & (y_pred == 1)).sum())
    fn = int(((yt == 1) & (y_pred == 0)).sum())

    total = tp + tn + fp + fn
    accuracy = float((tp + tn) / total) if total > 0 else 0.0
    precision = float(tp / (tp + fp)) if (tp + fp) > 0 else 0.0
    sensitivity = float(tp / (tp + fn)) if (tp + fn) > 0 else 0.0
    specificity = float(tn / (tn + fp)) if (tn + fp) > 0 else 0.0
    f1 = (
        float(2.0 * precision * sensitivity / (precision + sensitivity))
        if (precision + sensitivity) > 0
        else 0.0
    )

    return {
        "n_studies": int(total),
        "threshold": float(threshold),
        "auroc": _compute_auroc(yt, yp),
        "accuracy": accuracy,
        "precision": precision,
        "recall": sensitivity,
        "sensitivity": sensitivity,
        "specificity": specificity,
        "f1": f1,
        "cohen_kappa": _compute_cohen_kappa(tn, fp, fn, tp),
        "confusion_matrix": {"tn": tn, "fp": fp, "fn": fn, "tp": tp},
    }


def evaluate_predictions_by_region(
    y_true: Sequence[int] | np.ndarray,
    y_prob: Sequence[float] | np.ndarray,
    regions: Sequence[str],
    threshold: float = 0.5,
) -> Dict[str, Any]:
    """Computes overall metrics plus per-anatomical-region breakdown."""
    overall = compute_study_metrics(y_true, y_prob, threshold=threshold)

    grouped_true: Dict[str, list[int]] = defaultdict(list)
    grouped_prob: Dict[str, list[float]] = defaultdict(list)
    for yt, yp, reg in zip(y_true, y_prob, regions):
        grouped_true[reg].append(int(yt))
        grouped_prob[reg].append(float(yp))

    per_region: Dict[str, Any] = {}
    for reg in sorted(grouped_true.keys()):
        per_region[reg] = compute_study_metrics(
            grouped_true[reg], grouped_prob[reg], threshold=threshold
        )

    return {
        "overall": overall,
        "per_region": per_region,
    }

