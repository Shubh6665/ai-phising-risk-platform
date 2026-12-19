import React, { useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowLeft,

  ChevronRight,
  Code2,
  FileJson,
  GitBranch,
  Layers,
  Cpu,
  Database,
  Search,
  Bot,
  Zap,
  PackageCheck,
  X,
} from "lucide-react";

/* ─── Types ──────────────────────────────────────── */
interface PipelineStep {
  id: string;
  num: number;
  icon: React.ComponentType<{ className?: string }>;
  title: string;
  subtitle: string;
  route: string;
  file: string;
  inputLabel: string;
  inputSchema: string;
  outputLabel: string;
  outputSchema: string;
  operations: string[];
  spec: string;
}

/* ─── Pipeline Data ────────────────────────────────── */
const STEPS: PipelineStep[] = [
  {
    id: "gateway",
    num: 1,
    icon: Zap,
    title: "FastAPI Gateway & Validation",
    subtitle: "HTTP ingestion, UUID middleware, Pydantic v2 schema enforcement",
    route: "POST /api/v1/analyze",
    file: "src/api/routes/analyze.py",
    inputLabel: "HTTP request body",
    inputSchema: `{
  "text":    string   // min_length=1, non-whitespace-only
  "subject": string?  // optional email subject
}`,
    outputLabel: "Dependency-injected service call",
    outputSchema: `{
  "request_id": UUID v4   // from RequestIDMiddleware
  "text":       str
  "subject":    str | None
}`,
    operations: [
      "Uvicorn ASGI server receives HTTP/1.1 or HTTP/2 connection and dispatches to FastAPI router.",
      "RequestIDAndLoggingMiddleware generates a UUID v4, injects into request.state, and starts structured logging.",
      "CORSMiddleware validates request origin against whitelist (localhost:5173, 127.0.0.1:5173).",
      "Pydantic v2 AnalyzeRequest enforces min_length=1, rejects whitespace-only bodies with 422 response.",
      "FastAPI Depends() provisions classical model, NLP model, tokenizer, DB session, RAG retriever, and LangGraph graph.",
    ],
    spec: "Pydantic V2 Rust core validator · RFC 4122 UUID v4 · HTTP/ASGI multiplexing",
  },
  {
    id: "features",
    num: 2,
    icon: Layers,
    title: "Text Preprocessing & Feature Engineering",
    subtitle: "10 numeric features — 5 text + 5 URL · DataFrame (1, 10)",
    route: "src.features.feature_pipeline.extract_features()",
    file: "src/features/feature_pipeline.py",
    inputLabel: "Raw subject + body DataFrame",
    inputSchema: `DataFrame {
  "subject": Series[str]
  "body":    Series[str]
}`,
    outputLabel: "10-dimensional numeric feature vector",
    outputSchema: `DataFrame (1, 10) {
  "word_count", "average_word_length",
  "uppercase_ratio", "exclamation_count",
  "phishing_keyword_count", "url_count",
  "https_url_count", "max_url_length",
  "max_hostname_dot_count", "has_ip_address_url"
}`,
    operations: [
      "build_email_text() concatenates subject + '\\n\\n' + body into a normalized combined string.",
      "extract_text_features() counts words, average word length, uppercase ratio, '!', and 5 phishing terms.",
      "extract_url_features() uses offline regex + urlsplit + ipaddress.ip_address to detect HTTP(S) URLs and IP hosts.",
      "Feature dtypes and column ordering follow FEATURE_NAMES to match the saved classical artifact contract.",
      "Zero dataset-fitted transformers or external network lookups occur during feature extraction.",
    ],
    spec: "RFC 3986 urlsplit parsing · ipaddress IPv4/IPv6 check · 10 deterministic numeric features",
  },
  {
    id: "inference",
    num: 3,
    icon: Cpu,
    title: "Dual ML + Transformer Inference",
    subtitle: "Random Forest (tabular) ∥ Fine-tuned DistilBERT (contextual) — independent parallel paths",
    route: "RandomForest.predict_proba() ∥ sample_probabilities(DistilBERT)",
    file: "src/models/classifier.py · src/models/nlp_classifier.py",
    inputLabel: "Feature vector + tokenized sequence",
    inputSchema: `{
  "tabular":      DataFrame (1, 10)
  "token_ids":    Tensor (batch=1, seq≤512)
  "attn_mask":    Tensor (batch=1, seq≤512)
}`,
    outputLabel: "Independent phishing probabilities",
    outputSchema: `{
  "ml_probability":  float ∈ [0, 1]  // RF ensemble weight 0.40
  "nlp_probability": float ∈ [0, 1]  // BERT ensemble weight 0.40
}`,
    operations: [
      "RandomForestClassifier (200 trees, max_depth=12) evaluates the 10-column tabular feature matrix.",
      "DistilBERT tokenizer encodes text into WordPiece subwords with right-side truncation at 512 tokens.",
      "PyTorch evaluates 6 Transformer encoder blocks with multi-head self-attention (12 heads).",
      "Classification head outputs logits; Softmax(dim=-1) yields P(legitimate) and P(phishing_spam).",
      "RF probability extracted from predict_proba()[:,1]; NLP from softmax output index [1].",
    ],
    spec: "scikit-learn RandomForest (200 trees) · HuggingFace DistilBERT · PyTorch Softmax · WordPiece tokenization",
  },
  {
    id: "ensemble",
    num: 4,
    icon: GitBranch,
    title: "Ensemble Scoring & Rule Signals",
    subtitle: "Weighted combination + deterministic rule bonus → 0–100 risk score + classification tier",
    route: "src.models.ensemble.compute_risk_score()",
    file: "src/models/ensemble.py",
    inputLabel: "ML prob + NLP prob + rule signals dict",
    inputSchema: `{
  "ml_probability":    float
  "nlp_probability":   float
  "has_suspicious_url": bool
  "urgency_language":   bool
}`,
    outputLabel: "Risk assessment",
    outputSchema: `RiskAssessment {
  "risk_score":     float ∈ [0, 100]
  "classification": "Low" | "Medium" | "High" | "Critical"
  "rule_bonus":     float ∈ [0, 20]
}`,
    operations: [
      "base_score = (0.40 * ml_prob + 0.40 * nlp_prob) * 100.",
      "rule_bonus adds +10.0 pts each for has_suspicious_url and urgency_language (maximum 20.0).",
      "Final risk_score = min(base_score + rule_bonus, 100.0) (application score, not calibrated probability).",
      "Tier classification: <40 → Low, 40–59.9 → Medium, 60–79.9 → High, ≥80 → Critical.",
      "Escalation triggers when risk_score >= 60.0 OR abs(ml_probability - nlp_probability) > 0.30.",
    ],
    spec: "0.40 ML + 0.40 NLP + 0.20 Rules linear combination · Hard threshold classification",
  },
  {
    id: "db",
    num: 5,
    icon: Database,
    title: "PostgreSQL Persistence",
    subtitle: "Analysis record saved to relational DB for audit trail and deduplication",
    route: "AnalysisRepository.save_analysis_result()",
    file: "src/db/repository.py",
    inputLabel: "Analysis result + email hash",
    inputSchema: `{
  "request_id":    UUID
  "email_hash":    SHA-256 hex
  "ml_probability", "nlp_probability",
  "rule_bonus",    "rule_signals",
  "risk_score",    "classification"
}`,
    outputLabel: "Persisted record ID",
    outputSchema: `{
  "analysis_id": UUID  // PostgreSQL primary key
                       // None if DB not configured
}`,
    operations: [
      "hash_email_text() computes SHA-256 of combined email text for PII-safe deduplication lookup.",
      "SQLAlchemy session.add() inserts AnalysisRecord ORM object into the analyses table.",
      "analysis_id (UUID) returned and threaded through the entire response for audit correlation.",
      "DatabasePersistenceError triggers FastAPI exception handler → 500 ErrorResponse.",
      "If DATABASE_URL is not configured, persistence step is skipped and analysis_id is None.",
    ],
    spec: "PostgreSQL 15 · SQLAlchemy 2.0 ORM · SHA-256 email hashing · UUID primary keys",
  },
  {
    id: "rag",
    num: 6,
    icon: Search,
    title: "RAG Evidence Retrieval",
    subtitle: "Sentence-transformer embeddings → ChromaDB ANN search → top-k knowledge-base chunks",
    route: "retriever(combined_text, RAG_TOP_K)",
    file: "src/rag/retriever.py · src/rag/embeddings.py",
    inputLabel: "Combined email text + k",
    inputSchema: `{
  "query_text": str         // combined subject+body
  "top_k":      int = 3     // from settings.RAG_TOP_K
}`,
    outputLabel: "Retrieved evidence chunks",
    outputSchema: `List[{
  "id":                 str
  "content":            str
  "similarity":         float ∈ [0, 1]
  "document_name":      str
  "document_type":      "source_backed_guidance" | "mock"
  "source_attribution": str  // MITRE / NIST / CISA / APWG
  "is_mock":            bool
}]`,
    operations: [
      "SentenceTransformerEmbedder encodes query into 384-dim dense vector using all-MiniLM-L6-v2 (256-token max).",
      "RAG_TOP_K = 3: ChromaDB cosine similarity search retrieves 3 chunks across 94 indexed chunks.",
      "Knowledge base covers MITRE ATT&CK v20.0, OWASP, NIST SP 800-61 Rev. 3, NIST SP 800-177, CISA, and APWG.",
      "Raw cosine distance is mapped to [0.0, 1.0] similarity; is_mock and document_type are preserved.",
      "On retrieval failure → evidence_status='unavailable'; if RAG_ENABLED=false → 'disabled'.",
    ],
    spec: "all-MiniLM-L6-v2 (384-dim) · ChromaDB cosine space · 4-document, 94-chunk KB",
  },
  {
    id: "agent",
    num: 7,
    icon: Bot,
    title: "LangGraph Agent Investigation",
    subtitle: "StateGraph workflow: validation → KB reuse → URL analysis → policy lookup → aggregation",
    route: "investigation_graph.invoke(agent_state)",
    file: "src/agent/graph.py · src/agent/tools/",
    inputLabel: "Agent initial state",
    inputSchema: `AgentState {
  "request_id", "email_text", "email_subject",
  "ml_probability", "nlp_probability",
  "risk_score", "classification",
  "retrieved_evidence": List[EvidenceChunk],
  "evidence_already_retrieved": bool,
  "rule_bonus", "analysis_id"
}`,
    outputLabel: "Enriched agent state",
    outputSchema: `{
  "url_analysis":           List[URLObservation]
  "requires_escalation":    bool
  "escalation_reason":      str | None
  "structured_explanation": InvestigationExplanation
}`,
    operations: [
      "LangGraph StateGraph executes: validate_input → retrieve_knowledge → analyze_urls → lookup_policy → aggregate_findings → generate_explanation.",
      "retrieve_knowledge_node reuses pre-retrieved RAG chunks (status='reused') without duplicate vector queries.",
      "analyze_urls_node inspects URLs offline: IP literals, '@' userinfo, xn-- Punycode, unusual ports, subdomain depth.",
      "compute_deterministic_escalation triggers when risk_score >= 60.0 OR abs(ml_probability - nlp_probability) > 0.30.",
      "Conditional routing skips explanation only on invalid input; recoverable tool errors proceed to explanation.",
    ],
    spec: "LangGraph StateGraph · Offline URL parser · Deterministic escalation · Conditional edges",
  },
  {
    id: "llm",
    num: 8,
    icon: Zap,
    title: "LLM Explanation Generation",
    subtitle: "Grounded narrative from Gemini / Groq, with deterministic fallback generator",
    route: "generate_investigation_explanation(state, llm)",
    file: "src/agent/llm.py · src/agent/schemas.py",
    inputLabel: "Minimized state + LLM provider",
    inputSchema: `{
  "minimized_prompt":  // no raw body, query tokens stripped
  "primary_llm":       Gemini (gemini-3.8-flash) | None
  "fallback_llm":      Groq (openai/gpt-oss-120b) | None
}`,
    outputLabel: "Structured explanation",
    outputSchema: `InvestigationExplanation {
  "summary":             str
  "key_findings":        List[str]
  "risk_explanation":    str
  "recommended_actions": List[str]  // advisory only
  "limitations":         List[str]
  "evidence_references": List[str]
  "provider_used":       "google" | "groq" | None
  "model_name":          str | None
  "generation_status":   "completed" | "fallback" | "degraded" | "disabled"
}`,
    operations: [
      "Primary LLM (Gemini) invoked with grounding prompt referencing evidence, URLs, and risk score.",
      "On Gemini failure → automatic fallback to Groq LLM with identical structured output schema.",
      "On both LLM failures → generate_deterministic_degraded_explanation() builds rule-based narrative.",
      "All containment recommendations explicitly framed as advisory SOC actions (never claimed as executed).",
      "LangChain LLM abstraction normalizes provider-specific API differences to consistent interface.",
    ],
    spec: "Google Gemini API · Groq API · LangChain abstraction · Pydantic output parsing · Fallback chain",
  },
  {
    id: "response",
    num: 9,
    icon: PackageCheck,
    title: "Response Assembly",
    subtitle: "All pipeline outputs merged into a single validated AnalyzeResponse Pydantic model",
    route: "return AnalyzeResponse(**result)",
    file: "src/api/schemas.py · src/api/services.py",
    inputLabel: "All collected stage outputs",
    inputSchema: `{
  all fields from stages 1–8
  assembled into result dict
}`,
    outputLabel: "HTTP 200 JSON response",
    outputSchema: `AnalyzeResponse {
  "request_id", "analysis_id",
  "risk_score", "classification",
  "ml_probability", "nlp_probability", "rule_bonus",
  "evidence": List[SecurityEvidenceItem],
  "evidence_status": "retrieved" | "empty" | ...
  "requires_escalation": bool,
  "escalation_reason": str | None,
  "url_analysis": List[URLObservation],
  "explanation": InvestigationExplanation | None
}`,
    operations: [
      "AnalysisService.analyze_email() collects outputs from all 8 prior stages into result dict.",
      "AnalyzeResponse(**result) validates all fields against Pydantic v2 frozen model constraints.",
      "FastAPI serializes model to JSON using Pydantic .model_dump() with camelCase/snake_case aliases.",
      "structlog logs analysis_completed event with non-PII fields (score, classification, evidence_count).",
      "HTTP 200 response with Content-Type: application/json and CORS headers sent back to client.",
    ],
    spec: "Pydantic V2 response model · FastAPI JSON serialization · structlog audit logging",
  },
];

/* ─── Component: Step item ──────────────────────────── */
const StepPill: React.FC<{
  step: PipelineStep;
  isActive: boolean;
  onClick: () => void;
}> = ({ step, isActive, onClick }) => (
  <button
    onClick={onClick}
    aria-current={isActive ? "step" : undefined}
    className={`group flex w-full items-start gap-3 border-l-2 px-4 py-3.5 text-left transition-colors ${
      isActive
        ? "border-l-[#D92B2B] bg-[#F3F0EA] text-ink"
        : "border-l-transparent text-muted hover:bg-[#F3F0EA]/60 hover:text-ink"
    }`}
  >
    <span className={`telemetry w-6 shrink-0 text-[10px] ${isActive ? "text-brand" : "text-muted"}`}>
      {String(step.num).padStart(2, "0")}
    </span>
    <span className="min-w-0 flex-1">
      <span className="block text-xs font-semibold leading-5 text-ink">{step.title}</span>
      <span className="mt-0.5 block truncate text-[10px] leading-4 text-muted">{step.subtitle}</span>
    </span>
    <span
      className={`mt-1.5 h-1.5 w-1.5 shrink-0 ${
        isActive ? "bg-brand" : "border border-[#D4CFC3] group-hover:border-secondary"
      }`}
      aria-hidden="true"
    />
  </button>
);

/* ─── Component: Schema block ──────────────────────── */
const Schema: React.FC<{ label: string; badge: string; badgeColor: string; schema: string; description: string }> = ({
  label, badge, badgeColor, schema, description,
}) => (
  <div className="border border-[#D4CFC3] bg-[#FAF8F4]">
    <div className="flex items-center justify-between gap-2 border-b border-[#D4CFC3] bg-[#F3F0EA]/70 px-4 py-2.5">
      <div className="flex items-center gap-2">
        <Code2 className="h-3.5 w-3.5 text-muted" />
        <span className="text-xs font-semibold text-ink">{label}</span>
      </div>
      <span className={`label font-mono ${badgeColor}`}>{badge}</span>
    </div>
    <div className="space-y-2.5 p-4">
      <p className="text-[11px] leading-relaxed text-secondary">{description}</p>
      <pre className="overflow-x-auto whitespace-pre-wrap border border-[#D4CFC3] bg-[#F3F0EA] p-3 font-mono text-[10px] leading-relaxed text-ink">
        {schema}
      </pre>
    </div>
  </div>
);

/* ─── Main page ─────────────────────────────────────── */
const PipelineVisualizerPage: React.FC = () => {
  const [activeId, setActiveId] = useState<string | null>(null);
  const activeStep = STEPS.find((s) => s.id === activeId) ?? null;

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-4 sm:px-6 sm:py-6 lg:px-8">
      <div className="border border-[#111110] bg-[#FAF8F4]">
        {/* Top schematic masthead bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#111110] bg-[#F3F0EA] px-5 py-2.5 font-mono text-[8.5px] uppercase tracking-[0.14em] text-muted sm:px-7">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-ink transition-colors hover:text-brand"
          >
            <ArrowLeft className="h-3 w-3" />
            Analysis
          </Link>
          <span className="telemetry flex items-center gap-2 text-secondary">
            <FileJson className="h-3.5 w-3.5 text-brand" />
            <span>POST /api/v1/analyze → AnalyzeResponse</span>
          </span>
        </div>

        {/* Page editorial header */}
        <header className="border-b border-[#111110] px-5 py-6 sm:px-8 sm:py-8">
          <p className="label mb-3">Technical Schematic · 09 Stages</p>
          <h1 className="font-serif text-[42px] leading-[0.95] tracking-[-0.03em] text-ink sm:text-[56px]">
            Backend Request Pipeline
          </h1>
          <p className="mt-4 max-w-2xl text-[14px] leading-6 text-secondary">
            Every email submission passes through {STEPS.length} sequential processing stages.
            Select any stage to inspect its input schema, internal operations, and output contract.
          </p>
        </header>

        {/* Main two-column broadsheet layout */}
        <div className="grid grid-cols-1 lg:grid-cols-[310px_minmax(0,1fr)]">
          {/* Left: processing stages index */}
          <aside className="border-b border-[#111110] lg:border-b-0 lg:border-r lg:border-[#D4CFC3]">
            <div className="flex items-center justify-between border-b border-[#D4CFC3] bg-[#F3F0EA]/60 px-5 py-3">
              <span className="label">Processing stages</span>
              <span className="telemetry text-[9px] text-muted">{STEPS.length} steps</span>
            </div>
            <div className="divide-y divide-[#D4CFC3]">
              {STEPS.map((step) => (
                <StepPill key={step.id} step={step} isActive={activeId === step.id} onClick={() => setActiveId(step.id)} />
              ))}
            </div>
          </aside>

          {/* Right: stage detail folio */}
          <div className="min-w-0 lg:sticky lg:top-[64px] lg:self-start">
            {!activeStep ? (
              <div className="flex min-h-[460px] flex-col items-center justify-center p-10 text-center">
                <Layers className="mb-4 h-5 w-5 text-brand" />
                <p className="font-serif text-[28px] leading-none text-ink">Select a stage.</p>
                <p className="mt-2.5 max-w-xs text-xs leading-relaxed text-muted">
                  Choose a numbered index on the left to inspect its route, source module, internal operations, and contract.
                </p>
              </div>
            ) : (
              <article className="reveal-up overflow-hidden">
                {/* Detail header */}
                <div className="flex items-start justify-between gap-4 border-b border-[#D4CFC3] bg-[#F3F0EA]/60 px-5 py-4 sm:px-7">
                  <div>
                    <div className="mb-1 flex items-center gap-2.5">
                      <span className="telemetry text-[10px] font-semibold text-brand">
                        {String(activeStep.num).padStart(2, "0")}
                      </span>
                      <span className="font-serif text-[26px] leading-none text-ink">{activeStep.title}</span>
                    </div>
                    <p className="mt-1.5 text-xs text-secondary">{activeStep.subtitle}</p>
                  </div>
                  <button
                    onClick={() => setActiveId(null)}
                    className="border border-[#D4CFC3] bg-[#FAF8F4] p-1.5 text-muted transition-colors hover:border-[#111110] hover:text-ink"
                    aria-label="Close detail"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>

                {/* Route + Source strip */}
                <div className="grid grid-cols-1 border-b border-[#D4CFC3] sm:grid-cols-2">
                  <div className="border-b border-[#D4CFC3] px-5 py-3.5 sm:border-b-0 sm:border-r sm:px-7">
                    <p className="label mb-1.5">Route</p>
                    <p className="break-words font-mono text-[10.5px] leading-5 text-ink">{activeStep.route}</p>
                  </div>
                  <div className="px-5 py-3.5 sm:px-7">
                    <p className="label mb-1.5">Source file</p>
                    <p className="break-words font-mono text-[10.5px] leading-5 text-secondary">{activeStep.file}</p>
                  </div>
                </div>

                <div className="space-y-6 p-5 sm:p-7">
                  {/* Internal operations */}
                  <div>
                    <span className="label mb-3 block">Internal operations</span>
                    <div className="grid grid-cols-1 divide-y divide-[#D4CFC3] border-y border-[#D4CFC3]">
                      {activeStep.operations.map((op, i) => (
                        <div key={i} className="flex items-start gap-3 py-3 text-xs leading-5 text-ink">
                          <span className="telemetry mt-0.5 w-5 shrink-0 text-right text-[9.5px] font-semibold text-brand">
                            {String(i + 1).padStart(2, "0")}
                          </span>
                          <span>{op}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Technical spec */}
                  <div className="flex items-start gap-3 border-l-[3px] border-[#111110] bg-[#F3F0EA] px-4 py-3.5">
                    <Cpu className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                    <div>
                      <span className="label mb-1 block">Technical specification</span>
                      <p className="font-mono text-[10.5px] leading-relaxed text-ink">{activeStep.spec}</p>
                    </div>
                  </div>

                  {/* Input + Output schemas */}
                  <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
                    <Schema
                      label="Input Schema"
                      badge="→ incoming"
                      badgeColor="text-muted"
                      schema={activeStep.inputSchema}
                      description={activeStep.inputLabel}
                    />
                    <Schema
                      label="Output Contract"
                      badge="← return"
                      badgeColor="text-muted"
                      schema={activeStep.outputSchema}
                      description={activeStep.outputLabel}
                    />
                  </div>
                </div>
              </article>
            )}
          </div>
        </div>

        {/* Complete request flow summary bar */}
        <div className="border-t border-[#111110] bg-[#F3F0EA] px-5 py-4 sm:px-7">
          <span className="label mb-3 block">Complete request flow</span>
          <div className="flex flex-wrap items-center gap-1.5">
            {STEPS.map((step, i) => (
              <React.Fragment key={step.id}>
                <button
                  onClick={() => setActiveId(step.id)}
                  className={
                    activeId === step.id
                      ? "border border-[#D92B2B] bg-[#D92B2B] px-2.5 py-1.5 font-mono text-[9px] font-semibold text-white"
                      : "border border-[#D4CFC3] bg-[#FAF8F4] px-2.5 py-1.5 font-mono text-[9px] text-secondary transition-colors hover:border-[#111110] hover:text-ink"
                  }
                >
                  {step.num}. {step.title.split(" ")[0]}
                </button>
                {i < STEPS.length - 1 && <ChevronRight className="h-3 w-3 shrink-0 text-muted" />}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export { PipelineVisualizerPage };
export default PipelineVisualizerPage;
