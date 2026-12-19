import React from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ChronicleArtifact } from "../../data/chronicleData";

type TradeoffArtifactData = Extract<ChronicleArtifact, { type: "tradeoff" }>;

interface VisualTradeoffCardProps {
  artifact: TradeoffArtifactData;
}

export const VisualTradeoffCard: React.FC<VisualTradeoffCardProps> = ({ artifact }) => {
  const reducedMotion = useReducedMotion();

  return (
    <section className="border border-[#D4CFC3] bg-[#FAF8F4] p-4 sm:p-5" aria-label="Model comparison and engineering tradeoff">
      <header className="mb-4 flex flex-wrap items-end justify-between gap-2 border-b border-[#D4CFC3] pb-3">
        <div>
          <p className="font-mono text-[8px] tracking-[0.1em] text-[#76726A]">MEASURED COMPARISON</p>
          <h3 className="mt-1 font-sans text-base font-semibold leading-tight tracking-[-0.04em] text-[#111110]">{artifact.title}</h3>
        </div>
        <span className="font-mono text-[7px] text-[#76726A]">VALIDATION METRIC</span>
      </header>

      <div className="space-y-4">
        {artifact.metrics.map((metric, index) => {
          const width = `${Math.max(0, Math.min(100, metric.score * 100))}%`;
          return (
            <div key={metric.label}>
              <div className="mb-1.5 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-semibold text-[#111110]">{metric.label}</span>
                  {metric.chosen && <span className="border-l-2 border-[#176A47] bg-[#176A47]/5 px-2 py-0.5 font-mono text-[7px] font-semibold tracking-[0.08em] text-[#176A47]">CHOSEN</span>}
                </div>
                <span className="font-mono text-[10px] tabular-nums text-[#111110]">{metric.value}</span>
              </div>
              <div className="h-[5px] overflow-hidden bg-[#E5E1D7]">
                <motion.div initial={{ width: 0 }} whileInView={{ width }} viewport={{ once: true, amount: 0.15 }} transition={{ duration: reducedMotion ? 0 : 0.55, delay: reducedMotion ? 0 : index * 0.06, ease: [0.22, 1, 0.36, 1] }} className={`h-full ${metric.chosen ? "bg-brand" : "bg-[#8E887C]"}`} />
              </div>
              <div className="mt-1 flex flex-wrap justify-between gap-2 font-mono text-[8px] text-[#77757D]">
                <span>{metric.detail}</span>
                {metric.errors && <span>{metric.errors}</span>}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-5 grid gap-3 border-t border-hairline pt-3 sm:grid-cols-2">
        <p className="text-[9px] leading-4 text-[#4B4A51]"><span className="font-mono font-semibold text-[#1B1B1D]">WHY NOT THE OTHERS? </span>{artifact.why}</p>
        <p className="text-[9px] leading-4 text-[#77757D]"><span className="font-mono font-semibold text-[#1B1B1D]">NEXT UPGRADE </span>{artifact.next}</p>
      </div>
    </section>
  );
};
