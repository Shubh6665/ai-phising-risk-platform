import React from "react";
import { InvestigationExplanation } from "../types/api";

interface ExplanationPanelProps {
  explanation?: InvestigationExplanation | null;
}

export const ExplanationPanel: React.FC<ExplanationPanelProps> = ({ explanation }) => {
  const providerLabel = !explanation
    ? "Unavailable"
    : explanation.provider_used === "gemini" || explanation.provider_used === "google"
      ? "Gemini"
      : explanation.provider_used === "groq"
        ? "Groq"
        : "Deterministic";
  const status = explanation?.generation_status ?? "disabled";

  return (
    <section className="flex h-full flex-col bg-[#FAF8F4]" aria-label="Intelligence briefing">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D4CFC3] px-5 py-4 sm:px-7">
        <div>
          <p className="label">02 / Investigation</p>
          <h2 className="mt-1.5 font-serif text-[25px] leading-none tracking-[-0.02em] text-ink">
            Investigation <span className="italic">briefing.</span>
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <span className="border border-[#D92B2B]/40 bg-[#D92B2B]/[0.07] px-2.5 py-1 font-mono text-[8.5px] uppercase tracking-[0.1em] text-brand">
            {providerLabel}
            {explanation?.model_name ? ` · ${explanation.model_name}` : ""}
          </span>
          <span className="border border-[#D4CFC3] bg-[#F3F0EA] px-2 py-1 font-mono text-[8px] uppercase tracking-[0.1em] text-secondary">
            {status.toUpperCase()}
          </span>
        </div>
      </header>

      {!explanation ? (
        <p className="p-6 text-xs leading-5 text-secondary">Agent investigation narrative is unavailable for this response.</p>
      ) : (
        <div className="flex flex-1 flex-col space-y-6 p-5 sm:p-7">
          <div className="border-l-[3px] border-[#D92B2B] bg-[#F3F0EA]/70 px-4 py-3.5">
            <p className="label mb-1.5 !text-brand">Executive Summary</p>
            <p className="text-[13px] leading-6 text-ink">{explanation.summary}</p>
          </div>

          {explanation.key_findings.length > 0 && (
            <div>
              <h3 className="label mb-2.5">Key Findings</h3>
              <ul className="divide-y divide-[#D4CFC3] border-y border-[#D4CFC3]">
                {explanation.key_findings.map((finding, index) => (
                  <li key={index} className="flex gap-4 py-2.5 text-[12px] leading-5 text-secondary">
                    <span className="font-mono text-[9px] font-semibold text-ink">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span>{finding}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {explanation.risk_explanation && (
            <div>
              <h3 className="label mb-1.5">Risk Assessment</h3>
              <p className="max-w-prose text-[12.5px] leading-6 text-secondary">{explanation.risk_explanation}</p>
            </div>
          )}

          {explanation.recommended_actions.length > 0 && (
            <div>
              <h3 className="label mb-2.5">Advisory SOC Actions</h3>
              <ol className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {explanation.recommended_actions.map((action, index) => (
                  <li
                    key={index}
                    className="flex min-h-[48px] items-start gap-2.5 border border-[#D4CFC3] bg-[#F3F0EA]/65 p-3 text-[11px] leading-4 text-secondary"
                  >
                    <span className="font-mono text-[8.5px] font-semibold text-brand">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span>{action}</span>
                  </li>
                ))}
              </ol>
            </div>
          )}

          <div className="mt-auto flex flex-col gap-2 border-t border-[#D4CFC3] pt-3.5">
            {explanation.evidence_references.length > 0 && (
              <p className="font-mono text-[8.5px] leading-4 text-muted">
                Citations: {explanation.evidence_references.join(", ")}
              </p>
            )}
            {explanation.limitations.length > 0 && (
              <p className="text-[10px] leading-4 text-muted">
                <span className="mr-2 font-mono text-[8px] font-semibold uppercase tracking-[0.1em] text-secondary">
                  LIMITATIONS
                </span>
                {explanation.limitations.join(" ")}
              </p>
            )}
          </div>
        </div>
      )}
    </section>
  );
};
