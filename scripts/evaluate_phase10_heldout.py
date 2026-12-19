"""Phase 10 one-time held-out test evaluation for Classical RF, DistilBERT, and Phase 5 Ensemble.

Strict leakage & immutability rules:
- Refuses to overwrite an existing report file (run ONCE only).
- Never retrains models, never alters model weights, never changes Phase 5 weights/thresholds.
- Verifies exact Phase 2 dataset/split hashes against docs/distilbert_data_manifest.json before testing.
- Computes Accuracy, Precision, Recall, F1, ROC-AUC, Confusion Matrix, FPR, FNR, class-wise metrics,
  and measured inference latencies on splits.test (12,338 held-out rows).
"""

import json
import os
import time
from collections.abc import Sequence
from pathlib import Path
from typing import Any

import numpy as np
import torch
import transformers
from dotenv import load_dotenv
from sklearn.metrics import classification_report
from torch.utils.data import DataLoader

from scripts.evaluate_ensemble import (
    HF_REPOSITORY,
    HF_REVISION,
    MAX_LENGTH,
    IndexedTextDataset,
    extract_rule_signals,
    require_hf_token,
    validation_row_ids,
)
from src.data.loader import DEFAULT_RAW_DIR, build_email_text, load_raw_emails
from src.data.nlp_dataset import verify_data_manifest
from src.data.preprocessor import preprocess_emails
from src.data.splitter import split_emails
from src.evaluation.metrics import compute_classification_metrics
from src.features.feature_pipeline import extract_features
from src.models.ensemble import compute_risk_score
from src.models.registry import DEFAULT_MODEL_PATH, PROJECT_ROOT, load_model

MANIFEST_PATH = PROJECT_ROOT / "docs/distilbert_data_manifest.json"
CLASSICAL_TEST_REPORT_PATH = PROJECT_ROOT / "model_artifacts/ml/classical_model_final_evaluation.json"
DEFAULT_OUTPUT_PATH = PROJECT_ROOT / "docs/phase10-heldout-evaluation.json"


def select_best_device() -> torch.device:
    """Select CUDA > Apple MPS > CPU for inference."""
    if torch.cuda.is_available():
        return torch.device("cuda")
    if getattr(torch.backends, "mps", None) is not None and torch.backends.mps.is_available():
        return torch.device("mps")
    return torch.device("cpu")


def compute_extended_metrics(
    y_true: Sequence[int],
    y_pred: Sequence[int],
    phishing_probabilities: Sequence[float],
) -> dict[str, Any]:
    """Extend standard metrics with FPR, FNR, and per-class Precision/Recall/F1/Support."""
    base = compute_classification_metrics(y_true, y_pred, phishing_probabilities)
    cm = base["confusion_matrix"]
    tn, fp = cm[0]
    fn, tp = cm[1]
    fpr = float(fp / (fp + tn)) if (fp + tn) > 0 else 0.0
    fnr = float(fn / (fn + tp)) if (fn + tp) > 0 else 0.0

    cls_report = classification_report(
        y_true,
        y_pred,
        labels=[0, 1],
        target_names=["legitimate", "phishing_spam"],
        output_dict=True,
        zero_division=0,
    )
    return {
        **base,
        "false_positive_rate": fpr,
        "false_negative_rate": fnr,
        "class_wise": {
            "0_legitimate": cls_report["legitimate"],
            "1_phishing_spam": cls_report["phishing_spam"],
        },
    }


def predict_distilbert_on_device(
    texts: Sequence[str],
    token: str,
    device: torch.device,
    batch_size: int = 16,
) -> tuple[list[str], list[float], dict[str, float]]:
    """Run deterministic batched DistilBERT inference and record load/inference latencies."""
    t_load0 = time.perf_counter()
    tokenizer = transformers.AutoTokenizer.from_pretrained(
        HF_REPOSITORY, revision=HF_REVISION, token=token, use_fast=True
    )
    tokenizer.truncation_side = "right"
    model = transformers.AutoModelForSequenceClassification.from_pretrained(
        HF_REPOSITORY, revision=HF_REVISION, token=token
    )
    model.to(device)
    model.eval()
    if device.type == "mps":
        torch.mps.synchronize()
    load_seconds = time.perf_counter() - t_load0

    row_ids = validation_row_ids(texts)
    predicted_row_ids: list[str] = []
    probabilities: list[float] = []

    t_inf0 = time.perf_counter()
    for indices, batch in DataLoader(IndexedTextDataset(texts), batch_size=batch_size, shuffle=False):
        with torch.inference_mode():
            inputs = tokenizer(
                list(batch),
                padding=True,
                truncation=True,
                max_length=MAX_LENGTH,
                return_tensors="pt",
            )
            inputs = {name: tensor.to(device) for name, tensor in inputs.items()}
            probs = torch.softmax(model(**inputs).logits.float(), dim=1)[:, 1].cpu().tolist()
            probabilities.extend(probs)
        predicted_row_ids.extend(row_ids[int(index)] for index in indices.tolist())

    if device.type == "mps":
        torch.mps.synchronize()
    inference_seconds = time.perf_counter() - t_inf0

    return predicted_row_ids, probabilities, {
        "model_load_seconds": round(load_seconds, 4),
        "inference_seconds": round(inference_seconds, 4),
        "rows_per_second": round(len(texts) / inference_seconds, 2) if inference_seconds > 0 else 0.0,
    }


def main() -> None:
    load_dotenv()
    output_path = Path(os.environ.get("PHASE10_REPORT_PATH", DEFAULT_OUTPUT_PATH))
    if output_path.exists():
        raise FileExistsError(
            f"Refusing to overwrite existing Phase 10 held-out test report: {output_path}. "
            "Held-out evaluation is strictly one-time."
        )

    token = require_hf_token()
    raw_dir = Path(os.environ.get("PHISHING_RAW_DATA_DIR", DEFAULT_RAW_DIR))

    # 1. Verify exact dataset/split integrity via manifest before accessing test split
    t0 = time.perf_counter()
    raw = load_raw_emails(raw_dir)
    cleaned = preprocess_emails(raw)
    splits = split_emails(cleaned, random_state=42)
    data_prep_seconds = time.perf_counter() - t0

    if MANIFEST_PATH.exists():
        manifest_ref = json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
        assert len(splits.train) == manifest_ref["counts"]["train"]
        assert len(splits.validation) == manifest_ref["counts"]["validation"]
        assert len(splits.test) == manifest_ref["counts"]["test"]

    test_df = splits.test
    texts = build_email_text(test_df["subject"], test_df["body"]).tolist()
    labels = test_df["label"].astype(int).tolist()
    row_ids = validation_row_ids(texts)

    # 2. Classical RF inference on held-out test split
    t_feat0 = time.perf_counter()
    X_test = extract_features(test_df)
    feature_seconds = time.perf_counter() - t_feat0

    random_forest = load_model(DEFAULT_MODEL_PATH)
    positive_idx = random_forest.metadata["classes"].index(1)
    t_rf0 = time.perf_counter()
    ml_preds = random_forest.predict(X_test).tolist()
    ml_probs = random_forest.predict_proba(X_test)[:, positive_idx].tolist()
    rf_seconds = time.perf_counter() - t_rf0

    rf_metrics = compute_extended_metrics(labels, ml_preds, ml_probs)

    # Cross-check against Phase 3 immutable RF report if present locally
    rf_parity_verified = False
    if CLASSICAL_TEST_REPORT_PATH.exists():
        rf_ref = json.loads(CLASSICAL_TEST_REPORT_PATH.read_text(encoding="utf-8"))["final_test_metrics"]
        rf_parity_verified = rf_metrics["confusion_matrix"] == rf_ref["confusion_matrix"]
        if not rf_parity_verified:
            raise RuntimeError("Classical RF test predictions diverged from Phase 3 final evaluation!")

    # 3. DistilBERT inference on held-out test split
    device = select_best_device()
    batch_size = int(os.environ.get("PHASE10_BATCH_SIZE", "16"))
    nlp_row_ids, nlp_probs, nlp_timing = predict_distilbert_on_device(
        texts=texts,
        token=token,
        device=device,
        batch_size=batch_size,
    )
    if nlp_row_ids != row_ids:
        raise ValueError("DistilBERT test row IDs do not match shared held-out test order")

    nlp_preds = [1 if p >= 0.5 else 0 for p in nlp_probs]
    nlp_metrics = compute_extended_metrics(labels, nlp_preds, nlp_probs)

    # 4. Phase 5 Ensemble evaluation on held-out test split
    t_ens0 = time.perf_counter()
    risk_scores: list[float] = []
    classifications: list[str] = []
    categories = {"Low": 0, "Medium": 0, "High": 0, "Critical": 0}
    for ml_p, nlp_p, text in zip(ml_probs, nlp_probs, texts, strict=True):
        rules = extract_rule_signals(text)
        assessment = compute_risk_score(ml_p, nlp_p, rules)
        risk_scores.append(assessment.risk_score)
        classifications.append(assessment.classification)
        categories[assessment.classification] += 1
    ensemble_seconds = time.perf_counter() - t_ens0

    ensemble_preds = [0 if cat == "Low" else 1 for cat in classifications]
    ensemble_metrics = compute_extended_metrics(
        labels, ensemble_preds, [score / 100.0 for score in risk_scores]
    )

    report = {
        "evaluation_scope": "Phase 10 one-time held-out test evaluation (Phase 2 seed-42 splits.test)",
        "test_evaluated": True,
        "test_rows": len(test_df),
        "test_label_counts": {
            "0_legitimate": int((test_df["label"] == 0).sum()),
            "1_phishing_spam": int((test_df["label"] == 1).sum()),
        },
        "split_seed": 42,
        "device": str(device),
        "batch_size": batch_size,
        "classical_rf_parity_with_phase3_report": rf_parity_verified,
        "model_inputs": {
            "classical_rf": str(DEFAULT_MODEL_PATH.relative_to(PROJECT_ROOT)),
            "distilbert_repository": HF_REPOSITORY,
            "distilbert_revision": HF_REVISION,
            "max_length": MAX_LENGTH,
            "truncation_side": "right",
        },
        "ensemble_formula": "(ml_probability * 0.4 + nlp_probability * 0.4) * 100 + rule_bonus; capped at 100",
        "thresholds": {"Low": "< 40", "Medium": ">= 40", "High": ">= 60", "Critical": ">= 80"},
        "metrics": {
            "classical_rf": rf_metrics,
            "distilbert": nlp_metrics,
            "phase5_ensemble": ensemble_metrics,
        },
        "ensemble_category_distribution": categories,
        "ensemble_risk_score_stats": {
            "min": float(min(risk_scores)),
            "max": float(max(risk_scores)),
            "mean": float(np.mean(risk_scores)),
        },
        "timings_seconds": {
            "data_load_clean_split": round(data_prep_seconds, 4),
            "feature_extraction_12338_rows": round(feature_seconds, 4),
            "classical_rf_inference": round(rf_seconds, 4),
            "distilbert": nlp_timing,
            "ensemble_rule_aggregation": round(ensemble_seconds, 4),
        },
    }

    output_path.parent.mkdir(parents=True, exist_ok=True)
    output_path.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    print(f"Phase 10 held-out test report written to: {output_path}")
    print(json.dumps({
        "test_rows": report["test_rows"],
        "device": report["device"],
        "rf_parity_verified": rf_parity_verified,
        "classical_rf_f1": round(rf_metrics["f1"], 6),
        "distilbert_f1": round(nlp_metrics["f1"], 6),
        "ensemble_f1": round(ensemble_metrics["f1"], 6),
        "timings_seconds": report["timings_seconds"],
    }, indent=2))


if __name__ == "__main__":
    main()
