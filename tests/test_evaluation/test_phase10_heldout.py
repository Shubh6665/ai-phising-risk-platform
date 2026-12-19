"""Offline unit tests for Phase 10 held-out evaluation helpers."""

import pytest
from scripts.evaluate_phase10_heldout import compute_extended_metrics


def test_compute_extended_metrics_includes_fpr_fnr_and_class_wise():
    y_true = [0, 0, 0, 0, 1, 1, 1, 1]
    y_pred = [0, 0, 0, 1, 0, 1, 1, 1]  # TN=3, FP=1, FN=1, TP=3
    probs = [0.1, 0.2, 0.3, 0.7, 0.4, 0.8, 0.9, 0.95]

    metrics = compute_extended_metrics(y_true, y_pred, probs)

    assert metrics["confusion_matrix"] == [[3, 1], [1, 3]]
    assert metrics["accuracy"] == pytest.approx(0.75)
    assert metrics["false_positive_rate"] == pytest.approx(0.25)
    assert metrics["false_negative_rate"] == pytest.approx(0.25)
    assert metrics["class_wise"]["0_legitimate"]["support"] == 4.0
    assert metrics["class_wise"]["1_phishing_spam"]["support"] == 4.0
    assert metrics["class_wise"]["1_phishing_spam"]["recall"] == pytest.approx(0.75)
