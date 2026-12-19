# AI Phishing Risk & Security Triage Platform

A hybrid phishing email detection, risk-scoring, retrieval-augmented evidence lookup, and structured agent triage platform built with **FastAPI**, **scikit-learn**, **DistilBERT**, **ChromaDB**, **LangGraph**, **PostgreSQL**, and **React (Vite + TypeScript + Tailwind + Recharts)**.

## Key Capabilities

1. **Deterministic Hybrid Phishing Detection**:
   - **Classical ML**: `RandomForestClassifier` trained on 10 handcrafted structural/URL/text features.
   - **Transformer NLP**: Fine-tuned `DistilBERT` sequence classifier (`shubhsingh0700/phishing-risk-distilbert`, pinned revision).
   - **Phase 5 Risk Ensemble**: Transparent bounded formula `(ml_probability * 0.4 + nlp_probability * 0.4) * 100 + rule_bonus` (max `+20.0` across 2 heuristic rules, capped at `100.0`), mapped to `Low` (`<40`), `Medium` (`>=40`), `High` (`>=60`), and `Critical` (`>=80`).
2. **Privacy-First Persistence**: Stores SHA-256 email hashes (`email_hash`), scores, classifications, and request IDs in PostgreSQL via SQLAlchemy — raw email text is never stored in the database or application logs.
3. **Retrieval-Augmented Security Evidence (RAG)**: Indexes curated, source-backed security guidance (`data/knowledge_base/`) using `sentence-transformers/all-MiniLM-L6-v2` (384-dim) and persistent local ChromaDB (`94` chunks) with explicit `retrieved` / `empty` / `unavailable` / `disabled` statuses.
4. **LangGraph Investigation & Grounded Explanations**:
   - Sequential workflow (`validate_input -> retrieve_knowledge -> analyze_urls -> lookup_policy -> aggregate_findings -> generate_explanation`) with non-blocking RAG reuse and URL safety parsing (no live DNS/HTTP requests).
   - Deterministic escalation (`risk_score >= 60.0` or `|ml_probability - nlp_probability| > 0.30`) cannot be overridden by any LLM.
   - Primary Google Gemini (`gemini-3.8-flash`) with Groq (`openai/gpt-oss-120b`) fallback and deterministic degraded explanation if both providers fail or are disabled.
5. **React Investigation Dashboard (`frontend/`)**: Interactive dashboard plus step-by-step backend pipeline visualizer connected to `POST /api/v1/analyze` via Vite dev proxy (`/api` -> `http://127.0.0.1:8000`).

## Architecture Flow

```text
React Dashboard (Vite /api proxy)
  -> FastAPI (/api/v1/analyze + X-Request-ID)
    -> Classical RF (10 features) + DistilBERT (512-token sequence)
    -> Phase 5 Ensemble Risk Score & Tier
    -> PostgreSQL Persistence (SHA-256 hash + scores)
    -> ChromaDB RAG Evidence Retrieval (top_k=3)
    -> LangGraph Investigation Agent (URL parser + Triage lookup + Escalation + Gemini/Groq/Degraded Explanation)
  -> Structured AnalyzeResponse JSON
```

## Held-Out Test Benchmark (`12,338` Emails, `splits.test`)

One-time evaluation on the reserved Phase 2 (`seed=42`) test split (see [docs/evaluation_results.md](docs/evaluation_results.md) and [docs/phase10-heldout-evaluation.json](docs/phase10-heldout-evaluation.json)):

| Model | Accuracy | Precision | Recall | F1 | ROC-AUC | FPR | FNR |
|---|---:|---:|---:|---:|---:|---:|---:|
| Classical RF | 0.8674 | 0.9068 | 0.8297 | 0.8665 | 0.9417 | 0.0920 | 0.1703 |
| DistilBERT | 0.9938 | 0.9936 | 0.9945 | 0.9941 | 0.9997 | 0.0069 | 0.0055 |
| Phase 5 Ensemble | 0.9898 | 0.9859 | 0.9945 | 0.9902 | 0.9980 | 0.0153 | 0.0055 |

Warm single-email CPU inference takes ~`0.05s` for ML + DistilBERT + ChromaDB search, and ~`1.8–5.3s` end-to-end when including database persistence and live LLM explanation generation.

## Setup & Running Locally

### 1. Backend (FastAPI + ML/NLP + RAG + LangGraph)

Supports Python 3.11 to 3.13 (`>=3.11,<3.14`), developed on Python 3.12.

```bash
# 1. Create and activate the virtual environment
python3.12 -m venv .venv
source .venv/bin/activate

# 2. Install backend dependencies
pip install -e ".[dev,data,nlp,api,rag,agent]"

# 3. Configure local environment variables (never commit .env)
cp .env.example .env
# Populate HF_TOKEN, DATABASE_URL, GOOGLE_API_KEY, GROQ_API_KEY as needed

# 4. Build/refresh the local ChromaDB security knowledge base index
python -m scripts.index_knowledge_base

# 5. Start the FastAPI server
uvicorn src.api.app:create_app --factory --host 127.0.0.1 --port 8000 --reload
```

### 2. Frontend Dashboard (React + Vite + Tailwind + Recharts)

Requires Node.js 18+ (tested on Node 22.13.1).

```bash
cd frontend
npm install
cp .env.example .env.local   # Optional; empty uses Vite proxy to 127.0.0.1:8000
npm run dev
```

Open `http://127.0.0.1:5173`. Keep `.env` / backend secrets on the backend only (`VITE_*` variables are public to browser clients).

## Verification Commands

```bash
# Backend offline test suite (uses injected test doubles; no live LLM/HF/DB calls)
.venv/bin/pytest tests/ -q

# Frontend checks
cd frontend
npm run typecheck
npm test -- --run
npm run build
```

## Detailed Evaluation & Design Records

- Full metric & latency report: [docs/evaluation_results.md](docs/evaluation_results.md)
- Phase 10 held-out JSON output: [docs/phase10-heldout-evaluation.json](docs/phase10-heldout-evaluation.json)
