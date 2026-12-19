import React, { useState } from "react";
import { ArrowRight, RotateCcw } from "lucide-react";
import { AnalyzeRequest } from "../types/api";

interface AnalysisFormProps {
  onSubmit: (payload: AnalyzeRequest) => Promise<void>;
  isLoading: boolean;
  onReset: () => void;
  hasResult: boolean;
}

const PHISHING_SAMPLE: AnalyzeRequest = {
  subject: "URGENT: Unauthorized access detected on your corporate account",
  text: "Dear Employee,\n\nOur automated security monitors detected multiple failed login attempts from an unrecognized IP address (45.33.32.156). Your corporate single sign-on access will be terminated within 2 hours unless verified immediately.\n\nPlease authenticate your identity at our secure authentication portal:\nhttp://192.168.1.100:8080/auth/login?session=verify-now\n\nFailure to comply will result in administrative account lockout.\n\nIT Security Operations Desk",
};

const LEGITIMATE_SAMPLE: AnalyzeRequest = {
  subject: "Q3 Engineering All-Hands Meeting Agenda and Slides",
  text: "Hi Team,\n\nAttached is the agenda for our upcoming quarterly engineering all-hands scheduled for Thursday at 2:00 PM EST. We will review our Phase 8 architecture achievements, infrastructure milestones, and the Phase 9 roadmap.\n\nPlease review the preliminary slides before the session:\nhttps://docs.corp.internal/teams/engineering/q3-slides\n\nBest regards,\nEngineering Management",
};

export const AnalysisForm: React.FC<AnalysisFormProps> = ({ onSubmit, isLoading, onReset, hasResult }) => {
  const [subject, setSubject] = useState("");
  const [text, setText] = useState("");
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!text.trim()) {
      setValidationError("Email body text cannot be empty or whitespace only.");
      return;
    }
    setValidationError(null);
    await onSubmit({ subject: subject.trim() ? subject.trim() : undefined, text: text.trim() });
  };

  const loadSample = (sample: AnalyzeRequest) => {
    setSubject(sample.subject || "");
    setText(sample.text);
    setValidationError(null);
  };

  const handleClear = () => {
    setSubject("");
    setText("");
    setValidationError(null);
    onReset();
  };

  return (
    <section className="flex h-full flex-col bg-[#FAF8F4]" aria-label="Specimen intake form">
      <header className="flex items-start justify-between gap-4 border-b border-[#D4CFC3] px-5 py-5 sm:px-7">
        <div>
          <p className="label">01 · Specimen Intake</p>
          <h2 className="mt-2 font-serif text-[31px] leading-[0.98] tracking-[-0.02em] text-ink">
            Inspect a <span className="italic">message.</span>
          </h2>
          <p className="mt-2 max-w-sm text-[12px] leading-5 text-secondary">
            Paste subject headers and raw body copy to dispatch through the deterministic triage pipeline.
          </p>
        </div>
        <span className="shrink-0 border border-[#D4CFC3] bg-[#F3F0EA] px-2.5 py-1 font-mono text-[8px] uppercase tracking-[0.12em] text-secondary">
          In-Memory Only
        </span>
      </header>

      <form onSubmit={handleSubmit} className="flex flex-1 flex-col p-5 sm:p-7">
        <div>
          <div className="mb-2 flex items-center justify-between gap-3">
            <label className="label" htmlFor="email-subject">
              Subject <span className="font-normal lowercase tracking-normal text-muted">· optional</span>
            </label>
            {(subject || text || hasResult) && !isLoading && (
              <button type="button" onClick={handleClear} className="btn-ghost" aria-label="Clear">
                <RotateCcw className="h-3 w-3" /> Reset
              </button>
            )}
          </div>
          <input
            id="email-subject"
            type="text"
            value={subject}
            onChange={(event) => setSubject(event.target.value)}
            disabled={isLoading}
            placeholder="e.g. Urgent security notice"
            className="input"
          />
        </div>

        <div className="mt-5 flex flex-1 flex-col">
          <div className="mb-2 flex items-center justify-between gap-3">
            <label htmlFor="email-body-content" className="label">
              Message Payload
            </label>
            <span className="telemetry text-[10px] tabular-nums text-muted">
              {text.length.toLocaleString()} chars
            </span>
          </div>
          <textarea
            id="email-body-content"
            aria-label="Email Body Content"
            value={text}
            onChange={(event) => {
              setText(event.target.value);
              if (validationError) setValidationError(null);
            }}
            disabled={isLoading}
            placeholder="Paste complete email body here…"
            rows={9}
            className="input min-h-[215px] flex-1 resize-y font-mono text-[11.5px] leading-relaxed"
          />
          <div className="mt-2 flex min-h-4 items-center justify-between gap-3">
            {validationError ? (
              <span className="font-mono text-[10px] font-medium text-threat-critical" role="alert">
                {validationError}
              </span>
            ) : (
              <span className="font-mono text-[9px] uppercase tracking-[0.08em] text-muted">
                Zero browser retention
              </span>
            )}
            <span className="font-mono text-[8px] uppercase tracking-[0.12em] text-muted">
              SHA-256 Digest Only
            </span>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 border border-[#D4CFC3] divide-x divide-[#D4CFC3]">
          <button
            type="button"
            onClick={() => loadSample(PHISHING_SAMPLE)}
            disabled={isLoading}
            aria-label="Phishing sample"
            className="group flex flex-col justify-between gap-1 bg-[#F3F0EA]/60 px-3.5 py-3 text-left transition-colors hover:bg-[#D92B2B]/[0.07]"
          >
            <span className="flex items-center justify-between font-mono text-[8px] uppercase tracking-[0.12em] text-threat-critical">
              <span>Specimen 01</span>
              <span className="opacity-70 transition-opacity group-hover:opacity-100">[LOAD]</span>
            </span>
            <span className="text-[11px] font-semibold text-ink">Phishing attack</span>
          </button>

          <button
            type="button"
            onClick={() => loadSample(LEGITIMATE_SAMPLE)}
            disabled={isLoading}
            aria-label="Legitimate sample"
            className="group flex flex-col justify-between gap-1 bg-[#F3F0EA]/60 px-3.5 py-3 text-left transition-colors hover:bg-[#176A47]/[0.07]"
          >
            <span className="flex items-center justify-between font-mono text-[8px] uppercase tracking-[0.12em] text-threat-low">
              <span>Specimen 02</span>
              <span className="opacity-70 transition-opacity group-hover:opacity-100">[LOAD]</span>
            </span>
            <span className="text-[11px] font-semibold text-ink">Legitimate memo</span>
          </button>
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="btn-primary mt-4"
          aria-label={isLoading ? "Analyzing Signals" : "Analyze Email"}
        >
          {isLoading ? (
            <>
              <span className="scan-line" aria-hidden="true" />
              <span className="relative">Analysis in progress…</span>
            </>
          ) : (
            <>
              <span>Run Forensic Analysis</span>
              <ArrowRight className="h-4 w-4" />
            </>
          )}
        </button>

        <p className="mt-3 text-center font-mono text-[9px] tracking-[0.04em] text-muted">
          Authorized inspection only · Raw text never persists to disk or DB
        </p>
      </form>
    </section>
  );
};
