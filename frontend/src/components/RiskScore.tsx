import React, { useEffect, useState } from "react";
import { animate, motion, useReducedMotion } from "framer-motion";
import { Copy, Check } from "lucide-react";

interface RiskScoreProps {
  score: number;
  classification: string;
  requiresEscalation: boolean;
  escalationReason?: string | null;
  requestId: string;
  analysisId?: string | null;
}

const TIER: Record<string, { color: string; label: string; status: string }> = {
  Critical: { color: "#D92B2B", label: "Critical Tier", status: "High-Confidence Phishing — Mandatory SOC Escalation" },
  High: { color: "#C94912", label: "High Tier", status: "High Uncertainty — Automated Quarantine & SOC Review Recommended" },
  Medium: { color: "#A66008", label: "Medium Tier", status: "Suspicious language — add a warning and check the evidence." },
  Low: { color: "#176A47", label: "Low Tier", status: "Clean / Low Risk — standard gateway delivery." },
};

const ScoreNumber: React.FC<{ score: number }> = ({ score }) => {
  const [value, setValue] = useState(score);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || typeof window.matchMedia !== "function" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setValue(score);
      return;
    }
    const controls = animate(0, score, { duration: 0.75, ease: [0.22, 1, 0.36, 1], onUpdate: setValue });
    return () => controls.stop();
  }, [score, reducedMotion]);

  return <>{value.toFixed(1)}</>;
};

const IdChip: React.FC<{ label: string; value: string }> = ({ label, value }) => {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard?.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <button
      type="button"
      onClick={copy}
      title={`Copy ${label.toLowerCase()}`}
      className="inline-flex min-w-0 items-center gap-2 border border-[#D4CFC3] bg-[#F3F0EA] px-2.5 py-1.5 text-left transition-colors hover:border-[#111110]"
      aria-label={`Copy ${label}: ${value}`}
    >
      <span className="font-mono text-[8px] uppercase tracking-[0.1em] text-muted">{label}</span>
      <span className="max-w-[130px] truncate font-mono text-[9.5px] tabular-nums text-ink">{value.slice(0, 8)}…</span>
      {copied ? <Check className="h-3 w-3 shrink-0 text-threat-low" /> : <Copy className="h-3 w-3 shrink-0 text-muted" />}
    </button>
  );
};

export const RiskScore: React.FC<RiskScoreProps> = ({
  score,
  classification,
  requiresEscalation,
  escalationReason,
  requestId,
  analysisId,
}) => {
  const tier = TIER[classification] ?? TIER.Low;
  const value = Math.min(100, Math.max(0, score));
  const segments = [
    { label: "LOW", range: "0–40", width: 40, color: "#176A47" },
    { label: "MED", range: "40–60", width: 20, color: "#A66008" },
    { label: "HIGH", range: "60–80", width: 20, color: "#C94912" },
    { label: "CRIT", range: "80–100", width: 20, color: "#D92B2B" },
  ];

  // Radial architectural tick marks along semicircle (0..100 in 10 steps)
  const ticks = Array.from({ length: 11 }, (_, index) => {
    const angle = Math.PI - (index / 10) * Math.PI;
    const x1 = 100 + Math.cos(angle) * 70;
    const y1 = 110 - Math.sin(angle) * 70;
    const x2 = 100 + Math.cos(angle) * 76;
    const y2 = 110 - Math.sin(angle) * 76;
    return { x1, y1, x2, y2, major: index % 2 === 0 };
  });

  return (
    <article className="relative flex h-full flex-col bg-[#FAF8F4] p-5 sm:p-7" aria-label="Forensic risk assessment">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D4CFC3] pb-4">
        <div>
          <p className="label">Verdict Calibration</p>
          <p className="mt-1 font-mono text-[9px] uppercase tracking-[0.12em] text-muted">
            Deterministic Composite Scale (0–100)
          </p>
        </div>
        <span
          className="border-l-2 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.14em]"
          style={{
            color: tier.color,
            borderColor: tier.color,
            backgroundColor: `${tier.color}12`,
          }}
        >
          {classification.toUpperCase()} RISK
        </span>
      </div>

      <div className="my-auto grid items-center gap-7 py-6 sm:grid-cols-[minmax(200px,0.85fr)_1.15fr]">
        <div className="relative mx-auto w-full max-w-[260px]">
          <svg viewBox="0 0 200 124" className="w-full overflow-visible" role="img" aria-label={`Risk gauge: ${score.toFixed(1)} out of 100`}>
            {ticks.map((t, i) => (
              <line
                key={i}
                x1={t.x1}
                y1={t.y1}
                x2={t.x2}
                y2={t.y2}
                stroke={t.major ? "#8E887C" : "#C9C3B6"}
                strokeWidth={t.major ? "1.3" : "0.9"}
              />
            ))}
            <path d="M 18 110 A 82 82 0 0 1 182 110" fill="none" stroke="#E3DFD5" strokeWidth="7" strokeLinecap="butt" />
            <motion.path
              d="M 18 110 A 82 82 0 0 1 182 110"
              fill="none"
              stroke={tier.color}
              strokeWidth="7"
              strokeLinecap="butt"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: value / 100 }}
              transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
            />
            <text x="100" y="79" textAnchor="middle" fill="#111110" fontFamily="JetBrains Mono, monospace" fontWeight="600" fontSize="38" letterSpacing="-1.5">
              <ScoreNumber score={score} />
            </text>
            <text x="100" y="100" textAnchor="middle" fill="#76726A" fontFamily="JetBrains Mono, monospace" fontSize="9" letterSpacing="1.5">
              / 100 SCORE
            </text>
          </svg>
        </div>

        <div>
          <p className="font-serif text-[32px] leading-none tracking-[-0.02em] text-ink">{tier.label}</p>
          <p className="mt-2.5 max-w-md text-[12.5px] leading-5 text-secondary">{tier.status}</p>

          <div className="mt-6">
            <div
              className="relative flex h-2.5 overflow-visible border border-[#C9C3B6] bg-[#EAE6DC]"
              role="progressbar"
              aria-label="Risk score threshold scale"
              aria-valuenow={score}
              aria-valuemin={0}
              aria-valuemax={100}
            >
              {segments.map((segment, index) => (
                <span
                  key={segment.label}
                  className={index > 0 ? "border-l border-[#FAF8F4]" : ""}
                  style={{ width: `${segment.width}%`, backgroundColor: segment.color, opacity: 0.72 }}
                />
              ))}
              <span
                className="absolute -top-1.5 h-5 w-[2px] bg-[#111110]"
                style={{ left: `${value}%` }}
                aria-hidden="true"
              />
            </div>
            <div className="mt-2 grid grid-cols-4 gap-1 font-mono text-[8px] uppercase tracking-[0.08em] text-muted">
              {segments.map((segment) => (
                <span key={segment.label}>
                  {segment.label} <span className="hidden sm:inline text-muted/75">{segment.range}</span>
                </span>
              ))}
            </div>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            <IdChip label="REQUEST_ID" value={requestId} />
            {analysisId && <IdChip label="ANALYSIS_ID" value={analysisId} />}
          </div>
        </div>
      </div>

      {requiresEscalation && (
        <motion.div
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25 }}
          className="mt-auto flex items-start gap-3 border-l-[3px] border-[#D92B2B] bg-[#D92B2B]/[0.06] px-4 py-3.5 text-xs leading-5 text-secondary"
        >
          <span className="mt-1.5 h-2 w-2 shrink-0 bg-[#D92B2B]" aria-hidden="true" />
          <span>
            <strong className="mr-2 font-mono text-[9.5px] uppercase tracking-[0.12em] text-threat-critical">
              ESCALATION REQUIRED · DETERMINISTIC
            </strong>
            {escalationReason || "Risk score or model divergence requires analyst review."}
          </span>
        </motion.div>
      )}
    </article>
  );
};
