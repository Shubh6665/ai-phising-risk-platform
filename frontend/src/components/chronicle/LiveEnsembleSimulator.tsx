import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

const classify = (score: number) => {
  if (score >= 80) return "Critical";
  if (score >= 60) return "High";
  if (score >= 40) return "Medium";
  return "Low";
};

export const LiveEnsembleSimulator: React.FC = () => {
  const [mlProbability, setMlProbability] = useState(0.7);
  const [nlpProbability, setNlpProbability] = useState(0.7);
  const [hasSuspiciousUrl, setHasSuspiciousUrl] = useState(false);
  const [urgencyLanguage, setUrgencyLanguage] = useState(false);
  const reducedMotion = useReducedMotion();

  const ruleBonus = (Number(hasSuspiciousUrl) + Number(urgencyLanguage)) * 10;
  const baseScore = (0.4 * mlProbability + 0.4 * nlpProbability) * 100;
  const score = Math.min(baseScore + ruleBonus, 100);
  const tier = classify(score);
  const tierColor = tier === "Critical" ? "#D92B2B" : tier === "High" ? "#B86B11" : tier === "Medium" ? "#B86B11" : "#1B6B46";
  const divergence = Math.abs(mlProbability - nlpProbability);
  const scoreEscalation = score >= 60;
  const divergenceEscalation = divergence > 0.3;
  const escalated = scoreEscalation || divergenceEscalation;

  return (
    <section className="overflow-hidden border border-[#D4CFC3] bg-[#FAF8F4]" aria-label="Live deterministic ensemble simulator">
      <header className="flex flex-wrap items-end justify-between gap-3 border-b border-hairline px-4 py-3 sm:px-5">
        <div>
          <p className="font-mono text-[8px] tracking-[0.1em] text-[#77757D]">PHASE 05 / LOCAL CALCULATOR</p>
          <h3 className="mt-1 font-sans text-base font-semibold leading-tight tracking-[-0.04em] text-[#1B1B1D]">Change the inputs. Watch the tier move.</h3>
        </div>
        <span className="font-mono text-[8px] text-[#77757D]">NO API CALLS · PURE CLIENT-SIDE MATH</span>
      </header>

      <div className="grid gap-4 p-4 md:grid-cols-[1fr_0.82fr] sm:p-5">
        <div className="space-y-5">
          <label className="block">
            <span className="mb-2 flex items-center justify-between gap-3 font-mono text-[9px] text-[#1B1B1D]">
              <span>Random Forest probability</span><strong className="tabular-nums">{mlProbability.toFixed(2)}</strong>
            </span>
            <input aria-label="Random Forest Prob" type="range" min="0" max="1" step="0.01" value={mlProbability} onChange={(event) => setMlProbability(Number(event.target.value))} className="h-1.5 w-full cursor-pointer accent-brand" />
            <span className="mt-1 flex justify-between font-mono text-[7px] text-[#96939A]"><span>0.00</span><span>1.00</span></span>
          </label>
          <label className="block">
            <span className="mb-2 flex items-center justify-between gap-3 font-mono text-[9px] text-[#1B1B1D]">
              <span>DistilBERT probability</span><strong className="tabular-nums">{nlpProbability.toFixed(2)}</strong>
            </span>
            <input aria-label="DistilBERT Prob" type="range" min="0" max="1" step="0.01" value={nlpProbability} onChange={(event) => setNlpProbability(Number(event.target.value))} className="h-1.5 w-full cursor-pointer accent-brand" />
            <span className="mt-1 flex justify-between font-mono text-[7px] text-[#96939A]"><span>0.00</span><span>1.00</span></span>
          </label>

          <div className="space-y-2 border-t border-[#D4CFC3] pt-4">
            <label className="flex cursor-pointer items-center justify-between gap-3 border border-[#D4CFC3] bg-[#F3F0EA] px-3 py-2.5 transition-colors hover:bg-[#FAF8F4]">
              <span className="font-mono text-[9px] text-ink">has_suspicious_url <span className="text-muted">(+10)</span></span>
              <input aria-label="has_suspicious_url (+10)" type="checkbox" checked={hasSuspiciousUrl} onChange={(event) => setHasSuspiciousUrl(event.target.checked)} className="h-4 w-4 accent-[#D92B2B]" />
            </label>
            <label className="flex cursor-pointer items-center justify-between gap-3 border border-[#D4CFC3] bg-[#F3F0EA] px-3 py-2.5 transition-colors hover:bg-[#FAF8F4]">
              <span className="font-mono text-[9px] text-ink">urgency_language <span className="text-muted">(+10)</span></span>
              <input aria-label="urgency_language (+10)" type="checkbox" checked={urgencyLanguage} onChange={(event) => setUrgencyLanguage(event.target.checked)} className="h-4 w-4 accent-[#D92B2B]" />
            </label>
          </div>
        </div>

        <div className="flex flex-col border border-[#D4CFC3] bg-[#FFFFFF] p-4 text-ink">
          <p className="font-mono text-[8px] tracking-[0.08em] text-muted">LIVE OUTPUT</p>
          <output aria-label="Current risk score" aria-live="polite" className="mt-2 font-mono text-4xl font-semibold tabular-nums text-ink">{score.toFixed(1)}</output>
          <div className="mt-2 flex items-center justify-between gap-3 border-y border-[#D4CFC3] py-2">
            <span className="font-mono text-[8px] text-muted">RISK TIER</span>
            <strong aria-label={`Risk tier ${tier}`} className="border-l-2 px-2.5 py-0.5 font-mono text-[9px]" style={{ borderColor: tierColor, color: tierColor, backgroundColor: `${tierColor}12` }}>{tier.toUpperCase()}</strong>
          </div>
          <div className="mt-3 space-y-1.5 font-mono text-[8px] leading-4 text-secondary">
            <p>base = (0.40 × {mlProbability.toFixed(2)} + 0.40 × {nlpProbability.toFixed(2)}) × 100 = {baseScore.toFixed(1)}</p>
            <p>rule_bonus = {ruleBonus.toFixed(1)} · score = min(base + bonus, 100)</p>
            <p>|ml − nlp| = {divergence.toFixed(2)} · divergence trigger is &gt; 0.30</p>
          </div>
          <div className="mt-auto pt-4">
            <AnimatePresence initial={false}>
              {escalated ? (
                <motion.div key="escalated" role="status" initial={reducedMotion ? false : { opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }} transition={{ duration: reducedMotion ? 0 : 0.2 }} className="border-l-2 border-[#D92B2B] bg-[#D92B2B]/[0.06] p-3">
                  <p className="font-mono text-[8px] font-semibold tracking-[0.08em] text-[#D92B2B]">DETERMINISTIC ESCALATION</p>
                  <p className="mt-1 text-[9px] leading-4 text-ink">
                    {scoreEscalation && divergenceEscalation ? "Risk score ≥ 60 and model divergence > 0.30." : scoreEscalation ? "Risk score ≥ 60. The score alone triggers escalation." : "Model divergence > 0.30. Escalate despite the lower score."}
                  </p>
                </motion.div>
              ) : (
                <motion.p key="clear" role="status" initial={reducedMotion ? false : { opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="border border-[#D4CFC3] px-3 py-2 font-mono text-[8px] text-muted">
                  No escalation trigger at these inputs.
                </motion.p>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
      <footer className="border-t border-hairline bg-[#FFFFFF] px-4 py-2.5 font-mono text-[8px] leading-4 text-[#77757D] sm:px-5">
        Source formula: `src/models/ensemble.py`; escalation: `src/agent/state.py`. The weights are plan-derived and the resulting 0–100 score is not calibrated probability.
      </footer>
    </section>
  );
};
