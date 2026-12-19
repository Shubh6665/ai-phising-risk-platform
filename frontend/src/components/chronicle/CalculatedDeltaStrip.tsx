import React from "react";
import { ChronicleArtifact } from "../../data/chronicleData";

type DeltaArtifactData = Extract<ChronicleArtifact, { type: "delta" }>;

interface CalculatedDeltaStripProps {
  artifact: DeltaArtifactData;
}

const formatValue = (value: number, kind: "count" | "score", digits = 4) =>
  kind === "count" ? new Intl.NumberFormat("en-US").format(value) : value.toFixed(digits);

const formatDelta = (delta: number, kind: "count" | "score", digits = 4) => {
  const sign = delta > 0 ? "+" : delta < 0 ? "−" : "";
  return `${sign}${formatValue(Math.abs(delta), kind, digits)}`;
};

export const CalculatedDeltaStrip: React.FC<CalculatedDeltaStripProps> = ({ artifact }) => (
  <section className="border border-[#D4CFC3] bg-[#FAF8F4] p-4 sm:p-5" aria-label={`Calculated deltas: ${artifact.title}`}>
    <header className="mb-4 flex flex-wrap items-end justify-between gap-2 border-b border-hairline pb-3">
      <div>
        <p className="font-mono text-[8px] tracking-[0.1em] text-[#77757D]">CALCULATED FROM REPORTED VALUES</p>
        <h3 className="mt-1 font-serif text-xl leading-none tracking-normal text-[#1B1B1D]">{artifact.title}</h3>
      </div>
      <p className="font-mono text-[7px] text-[#77757D]">{artifact.source}</p>
    </header>

    <div className="space-y-4">
      {artifact.transitions.map((transition) => (
        <section key={`${transition.from}-${transition.to}`} className="overflow-hidden border border-[#D4CFC3]">
          <header className="flex flex-wrap items-center gap-2 border-b border-hairline bg-[#F1F0EB] px-3 py-2">
            <span className="font-mono text-[8px] font-semibold tracking-[0.08em] text-[#1B1B1D]">{transition.from}</span>
            <span aria-hidden="true" className="text-[#D92B2B]">→</span>
            <span className="font-mono text-[8px] font-semibold tracking-[0.08em] text-[#1B1B1D]">{transition.to}</span>
          </header>
          <div className="grid divide-y divide-hairline sm:grid-cols-3 sm:divide-x sm:divide-y-0">
            {transition.metrics.map((metric) => {
              const delta = metric.after - metric.before;
              const favorable = delta === 0 || (metric.direction === "higher" ? delta > 0 : delta < 0);
              const color = delta === 0 ? "text-[#77757D] border-hairline bg-[#EBE8DF]" : favorable ? "text-[#1B6B46] border-[#1B6B46]/40 bg-[#1B6B46]/5" : "text-[#D92B2B] border-[#D92B2B]/40 bg-[#D92B2B]/5";
              return (
                <div key={metric.label} className="flex min-h-[94px] flex-col justify-between gap-3 p-3">
                  <p className="font-mono text-[8px] uppercase tracking-[0.08em] text-[#77757D]">{metric.label}</p>
                  <div className="flex flex-wrap items-end justify-between gap-2">
                    <p className="font-mono text-[9px] tabular-nums text-[#1B1B1D]">
                      {formatValue(metric.before, metric.kind, metric.digits)} <span className="text-[#96939A]">→</span> {formatValue(metric.after, metric.kind, metric.digits)}
                    </p>
                    <span className={`border px-1.5 py-1 font-mono text-[9px] font-semibold tabular-nums ${color}`} aria-label={`${delta > 0 ? "plus" : delta < 0 ? "minus" : "no"} ${formatValue(Math.abs(delta), metric.kind, metric.digits)}`}>
                      {formatDelta(delta, metric.kind, metric.digits)}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      ))}
    </div>

    {artifact.facts && (
      <div className="mt-3 flex flex-wrap gap-2">
        {artifact.facts.map((fact) => {
          const value = fact.calculation?.kind === "percentReduction"
            ? `${(((fact.calculation.before - fact.calculation.after) / fact.calculation.before) * 100).toFixed(fact.calculation.digits ?? 1)}%`
            : fact.value;
          return (
            <div key={fact.label} className={`flex flex-wrap items-baseline gap-2 border px-3 py-2 ${fact.tone === "amber" ? "border-[#B86B11]/40 bg-[#B86B11]/5" : "border-[#1B6B46]/40 bg-[#1B6B46]/5"}`}>
              <span className="font-mono text-[8px] uppercase tracking-[0.06em] text-[#77757D]">{fact.label}</span>
              <strong className={`font-mono text-[10px] tabular-nums ${fact.tone === "amber" ? "text-[#B86B11]" : "text-[#1B6B46]"}`}>{value}</strong>
            </div>
          );
        })}
      </div>
    )}
    {artifact.note && <p className="mt-3 border-l-2 border-[#D92B2B] pl-3 text-[9px] leading-4 text-[#4B4A51]">{artifact.note}</p>}
  </section>
);
