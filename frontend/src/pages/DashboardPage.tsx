import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { AlertCircle, LoaderCircle } from "lucide-react";
import { AnalysisForm } from "../components/AnalysisForm";
import { RiskScore } from "../components/RiskScore";
import { ModelBreakdown } from "../components/ModelBreakdown";
import { EvidenceList } from "../components/EvidenceList";
import { InvestigationFindings } from "../components/InvestigationFindings";
import { ExplanationPanel } from "../components/ExplanationPanel";
import { useAnalysis } from "../context/AnalysisContext";

const revealTransition = { duration: 0.4, ease: [0.22, 1, 0.36, 1] as const };

const EmptyDossier: React.FC = () => {
  const flow = ["Features", "RF + BERT", "Rules", "RAG", "LangGraph"];
  const metrics = [
    { value: "82,249", label: "Verified emails" },
    { value: "10", label: "Stateless features" },
    { value: "512t", label: "BERT input cap" },
    { value: "0%", label: "PII stored" },
  ];

  return (
    <div className="flex h-full min-h-[540px] flex-col justify-between p-5 sm:p-8 lg:p-10">
      <div>
        <div className="flex items-start justify-between gap-4">
          <p className="label">PhishGuard · Triage Workspace</p>
          {/* Precision optical crosshair glyph */}
          <svg viewBox="0 0 28 28" className="h-6 w-6 shrink-0 text-[#D92B2B]" fill="none" aria-hidden="true">
            <circle cx="14" cy="14" r="9.5" stroke="#D4CFC3" strokeWidth="1" />
            <line x1="14" y1="1" x2="14" y2="27" stroke="#D4CFC3" strokeWidth="1" />
            <line x1="1" y1="14" x2="27" y2="14" stroke="#D4CFC3" strokeWidth="1" />
            <circle cx="14" cy="14" r="2.2" fill="#D92B2B" />
          </svg>
        </div>

        <h1 className="mt-5 max-w-2xl font-serif text-[46px] leading-[0.94] tracking-[-0.03em] text-ink sm:text-[62px]">
          Deterministic
          <br />
          Phishing <span className="italic text-[#D92B2B]">Triage.</span>
        </h1>

        <p className="mt-5 max-w-xl text-[14px] leading-6 text-secondary">
          Two independent probability signals, fixed security rules, and source-backed guidance.
          The language model explains the verdict; it never moves the score.
        </p>

        {/* Architectural Signal Strip */}
        <div className="mt-8 border-y border-[#D4CFC3] bg-[#F3F0EA]/65">
          <div className="grid grid-cols-2 divide-x divide-y divide-[#D4CFC3] sm:grid-cols-5 sm:divide-y-0">
            {flow.map((label, index) => (
              <div key={label} className="px-3 py-3 transition-colors hover:bg-[#FAF8F4]">
                <span className="block font-mono text-[8px] tracking-[0.14em] text-brand">
                  STAGE 0{index + 1}
                </span>
                <span className="mt-1 block text-[11px] font-semibold tracking-[-0.01em] text-ink">
                  {label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Editorial Specimen Ledger */}
      <div className="pt-8">
        <div className="grid grid-cols-2 divide-x divide-y divide-[#D4CFC3] border-y border-[#111110] sm:grid-cols-4 sm:divide-y-0">
          {metrics.map((metric) => (
            <div key={metric.label} className="px-4 py-4">
              <span className="block font-serif text-[32px] leading-none tracking-[-0.02em] text-ink">
                {metric.value}
              </span>
              <p className="mt-2 font-mono text-[8.5px] uppercase tracking-[0.1em] text-muted">
                {metric.label}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-4 flex items-center justify-between gap-3 text-[11px] text-secondary">
          <span className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 bg-[#176A47]" />
            Ready for inspection — load a specimen or paste an email payload.
          </span>
          <span className="hidden font-mono text-[8.5px] uppercase tracking-[0.14em] text-muted sm:inline">
            Status · Standby
          </span>
        </div>
      </div>
    </div>
  );
};

const AnalysisProgress: React.FC = () => {
  const [elapsed, setElapsed] = React.useState(0);
  React.useEffect(() => {
    const startedAt = Date.now();
    const interval = window.setInterval(() => setElapsed((Date.now() - startedAt) / 1000), 100);
    return () => window.clearInterval(interval);
  }, []);
  const steps = ["Ensemble inference", "RAG evidence retrieval", "Offline URL inspection", "LangGraph explanation", "Dossier assembly"];
  const elapsedDisplay = `00:${elapsed.toFixed(1).padStart(4, "0")}s`;

  return (
    <div className="mt-auto border border-[#D4CFC3] bg-[#F3F0EA] p-5 sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-secondary">
          REQUEST IN PROGRESS
        </span>
        <span className="font-mono text-[11px] font-semibold tabular-nums text-brand" aria-live="off">
          {elapsedDisplay}
        </span>
      </div>
      <div className="relative mb-4 h-[2px] overflow-hidden bg-[#D4CFC3]">
        <motion.div
          className="absolute inset-y-0 left-0 w-1/3 bg-[#D92B2B]"
          animate={{ x: ["-110%", "320%"] }}
          transition={{ duration: 2.1, repeat: Infinity, ease: "easeInOut" }}
        />
      </div>
      <ol className="divide-y divide-[#D4CFC3] border-y border-[#D4CFC3]">
        {steps.map((step, index) => (
          <li key={step} className="flex items-center gap-3 py-2">
            <span className="font-mono text-[9px] font-semibold text-muted">0{index + 1}</span>
            <span className="text-[11px] font-medium text-ink">{step}</span>
            <span className="ml-auto font-mono text-[8px] uppercase tracking-[0.12em] text-brand">RUNNING</span>
          </li>
        ))}
      </ol>
      <p className="mt-3 font-mono text-[8.5px] leading-4 text-muted">
        The API returns one completed JSON response; message text never touches browser storage.
      </p>
    </div>
  );
};

const ResultStage: React.FC<{ result: NonNullable<ReturnType<typeof useAnalysis>["result"]> }> = ({ result }) => (
  <div className="flex h-full min-h-[540px] flex-col">
    <header className="flex items-center justify-between gap-3 border-b border-[#D4CFC3] bg-[#F3F0EA]/60 px-5 py-3.5 sm:px-7">
      <div className="flex items-center gap-3">
        <span className="label !text-ink">Analysis Complete</span>
        <span className="hidden font-mono text-[8.5px] text-muted sm:inline">
          REQUEST RECEIVED · DOSSIER ASSEMBLED
        </span>
      </div>
      <span className="inline-flex items-center gap-1.5 font-mono text-[8.5px] uppercase tracking-[0.14em] text-[#176A47]">
        <span className="h-1.5 w-1.5 bg-[#176A47]" />
        LIVE VERDICT
      </span>
    </header>
    <div className="flex-1">
      <RiskScore
        score={result.risk_score}
        classification={result.classification}
        requiresEscalation={result.requires_escalation}
        escalationReason={result.escalation_reason}
        requestId={result.request_id}
        analysisId={result.analysis_id}
      />
    </div>
  </div>
);

export const DashboardPage: React.FC = () => {
  const { result, isLoading, errorMessage, handleAnalyze, handleReset } = useAnalysis();
  const reducedMotion = useReducedMotion();
  const sectionMotion = reducedMotion
    ? { initial: false as const, animate: { opacity: 1, y: 0 } }
    : { initial: { opacity: 0, y: 8 }, animate: { opacity: 1, y: 0 } };

  return (
    <div className="mx-auto max-w-[1440px] px-4 py-4 sm:px-6 sm:py-6 lg:px-8">
      {/* Main Broadsheet Sheet */}
      <div className="border border-[#111110] bg-[#FAF8F4]">
        {/* Edition Masthead Strip */}
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#111110] bg-[#F3F0EA] px-5 py-2.5 font-mono text-[8.5px] uppercase tracking-[0.14em] text-muted sm:px-7">
          <span className="text-ink">Edition 10 · Deterministic Hybrid Engine</span>
          <span className="hidden md:inline">Seed 42 · Zero Persistent Email Copy</span>
          <span>Weights: 0.40 ML · 0.40 NLP · +20 Rules</span>
        </div>

        {/* Band 1: Specimen Intake + Verdict Plate */}
        <section className="grid grid-cols-1 lg:grid-cols-12" aria-label="Forensic workspace">
          <div className="border-b border-[#111110] lg:col-span-5 lg:border-b-0 lg:border-r lg:border-[#D4CFC3]">
            <AnalysisForm onSubmit={handleAnalyze} isLoading={isLoading} onReset={handleReset} hasResult={result !== null} />
          </div>

          <div className="min-h-[540px] lg:col-span-7">
            {result ? (
              <motion.div {...sectionMotion} transition={revealTransition} className="h-full">
                <ResultStage result={result} />
              </motion.div>
            ) : isLoading ? (
              <div className="flex h-full min-h-[540px] flex-col p-5 sm:p-8 lg:p-10" aria-live="polite">
                <div className="flex items-center gap-2 text-brand">
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                  <span className="label !text-brand">Analyzing Specimen</span>
                </div>
                <h2 className="mt-5 font-serif text-[40px] leading-none tracking-[-0.02em] text-ink">
                  Dispatching to <span className="italic">backend pipeline.</span>
                </h2>
                <p className="mt-3 max-w-md text-[13px] leading-6 text-secondary">
                  Executing classical Random Forest, DistilBERT, ChromaDB RAG retrieval, and LangGraph explanation.
                </p>
                <AnalysisProgress />
              </div>
            ) : (
              <EmptyDossier />
            )}
          </div>
        </section>

        {/* Error Callout Strip */}
        {errorMessage && (
          <div
            role="alert"
            className="flex items-start gap-3 border-t border-[#111110] border-l-[4px] border-l-[#D92B2B] bg-[#D92B2B]/[0.06] px-5 py-4 sm:px-7"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-threat-critical" />
            <div>
              <p className="label !text-threat-critical">Analysis request failed</p>
              <p className="mt-1 text-xs leading-5 text-secondary">{errorMessage}</p>
            </div>
          </div>
        )}

        {/* Idle Standby Index Columns */}
        {!result && !isLoading && !errorMessage && (
          <div className="flex items-center justify-between gap-3 border-t border-[#111110] bg-[#F3F0EA] px-5 py-3 sm:px-7">
            <p className="text-[11px] text-secondary">
              <span className="font-semibold text-ink">No Analysis Executed Yet.</span> Choose a specimen or paste a message to open a dossier.
            </p>
            <span className="hidden font-mono text-[8.5px] uppercase tracking-[0.14em] text-muted sm:inline">
              AWAITING INPUT
            </span>
          </div>
        )}

        {!result && !isLoading && (
          <section
            className="grid grid-cols-1 divide-y divide-[#D4CFC3] border-t border-[#D4CFC3] sm:grid-cols-3 sm:divide-x sm:divide-y-0"
            aria-label="Pipeline summary"
          >
            {[
              { n: "01", title: "Signal extraction", body: "Ten text and URL features feed the tabular Random Forest." },
              { n: "02", title: "Independent inference", body: "Random Forest and DistilBERT compute calibrated phishing probabilities separately." },
              { n: "03", title: "Evidence review", body: "Three relevant ChromaDB guidance chunks anchor the SOC explanation." },
            ].map((item) => (
              <div key={item.n} className="px-5 py-5 sm:px-7">
                <div className="flex items-baseline gap-2.5">
                  <span className="font-mono text-[10px] font-semibold text-brand">{item.n}</span>
                  <h2 className="font-serif text-[21px] leading-none tracking-[-0.02em] text-ink">{item.title}</h2>
                </div>
                <p className="mt-2.5 text-[11.5px] leading-5 text-secondary">{item.body}</p>
              </div>
            ))}
          </section>
        )}

        {/* Band 2 & Band 3: Analysis Results Broadsheet */}
        {result && (
          <>
            <section className="grid grid-cols-1 border-t border-[#111110] lg:grid-cols-12" aria-label="Model analysis and explanation">
              <motion.div
                {...sectionMotion}
                transition={{ ...revealTransition, delay: 0.04 }}
                className="border-b border-[#111110] lg:col-span-5 lg:border-b-0 lg:border-r lg:border-[#D4CFC3]"
              >
                <ModelBreakdown
                  mlProbability={result.ml_probability}
                  nlpProbability={result.nlp_probability}
                  ruleBonus={result.rule_bonus}
                  requiresEscalation={result.requires_escalation}
                />
              </motion.div>
              <motion.div {...sectionMotion} transition={{ ...revealTransition, delay: 0.08 }} className="lg:col-span-7">
                <ExplanationPanel explanation={result.explanation} />
              </motion.div>
            </section>

            <section className="grid grid-cols-1 border-t border-[#111110] lg:grid-cols-12" aria-label="Investigation evidence">
              <motion.div
                {...sectionMotion}
                transition={{ ...revealTransition, delay: 0.04 }}
                className="border-b border-[#111110] lg:col-span-5 lg:border-b-0 lg:border-r lg:border-[#D4CFC3]"
              >
                <InvestigationFindings urls={result.url_analysis} />
              </motion.div>
              <motion.div {...sectionMotion} transition={{ ...revealTransition, delay: 0.08 }} className="lg:col-span-7">
                <EvidenceList evidence={result.evidence} status={result.evidence_status} />
              </motion.div>
            </section>

            <div className="flex items-center justify-between gap-3 border-t border-[#111110] bg-[#F3F0EA] px-5 py-2.5 font-mono text-[8.5px] uppercase tracking-[0.12em] text-muted sm:px-7">
              <span>DOSSIER COMPLETE · ANALYST REVIEW ADVISED</span>
              <span className="hidden sm:block">Extracted URLs displayed strictly as inert text</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;
