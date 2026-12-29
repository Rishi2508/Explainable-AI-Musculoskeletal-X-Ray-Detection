"""Tests for pure-NumPy study-level evaluation metrics."""

import json
import math

import pytest

from msk_xai_ml.evaluation.metrics import compute_study_metrics, evaluate_predictions_by_region
from msk_xai_ml.tracking.logger import sanitize_json


def test_perfect_predictions_metrics():
    y_true = [0, 0, 1, 1]
    y_prob = [0.1, 0.2, 0.8, 0.9]
    m = compute_study_metrics(y_true, y_prob, threshold=0.5)

    assert m["auroc"] == pytest.approx(1.0)
    assert m["accuracy"] == pytest.approx(1.0)
    assert m["precision"] == pytest.approx(1.0)
    assert m["recall"] == pytest.approx(1.0)
    assert m["sensitivity"] == pytest.approx(1.0)
    assert m["specificity"] == pytest.approx(1.0)
    assert m["f1"] == pytest.approx(1.0)
    assert m["cohen_kappa"] == pytest.approx(1.0)
    assert m["confusion_matrix"] == {"tn": 2, "fp": 0, "fn": 0, "tp": 2}


def test_mixed_predictions_confusion_matrix_and_rates():
    # tn=1, fp=1, fn=1, tp=1 -> acc=0.5, prec=0.5, sens=0.5, spec=0.5, kappa=0.0
    y_true = [0, 0, 1, 1]
    y_prob = [0.2, 0.7, 0.3, 0.8]
    m = compute_study_metrics(y_true, y_prob, threshold=0.5)

    assert m["confusion_matrix"] == {"tn": 1, "fp": 1, "fn": 1, "tp": 1}
    assert m["accuracy"] == pytest.approx(0.5)
    assert m["precision"] == pytest.approx(0.5)
    assert m["sensitivity"] == pytest.approx(0.5)
    assert m["specificity"] == pytest.approx(0.5)
    assert m["f1"] == pytest.approx(0.5)
    assert m["cohen_kappa"] == pytest.approx(0.0)
    assert 0.0 < m["auroc"] < 1.0


def test_single_class_auroc_is_nan():
    m = compute_study_metrics([0, 0, 0], [0.1, 0.2, 0.3])
    assert math.isnan(m["auroc"])


def test_evaluate_predictions_by_region():
    y_true = [0, 1, 0, 1]
    y_prob = [0.1, 0.9, 0.2, 0.8]
    regions = ["wrist", "wrist", "elbow", "elbow"]

    res = evaluate_predictions_by_region(y_true, y_prob, regions)
    assert res["overall"]["auroc"] == pytest.approx(1.0)
    assert set(res["per_region"].keys()) == {"elbow", "wrist"}
    assert res["per_region"]["wrist"]["n_studies"] == 2
    assert res["per_region"]["elbow"]["n_studies"] == 2


def test_sanitize_json_handles_nan_and_inf():
    payload = {"auroc": float("nan"), "nested": [1.0, float("inf")]}
    cleaned = sanitize_json(payload)
    assert cleaned == {"auroc": None, "nested": [1.0, None]}
    serialized = json.dumps(cleaned, allow_nan=False)
    assert '"auroc": null' in serialized

