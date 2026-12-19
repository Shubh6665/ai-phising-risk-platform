import React from "react";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from "recharts";

interface ModelBreakdownProps {
  mlProbability: number;
  nlpProbability: number;
  ruleBonus: number;
  requiresEscalation?: boolean;
}

export const ModelBreakdown: React.FC<ModelBreakdownProps> = ({
  mlProbability,
  nlpProbability,
  ruleBonus,
  requiresEscalation = false,
}) => {
  const divergence = Math.abs(mlProbability - nlpProbability);
  const isDivergent = divergence > 0.30;
  const mlPoints = mlProbability * 40;
  const nlpPoints = nlpProbability * 40;

  const chartData = [
    { name: "Random Forest", value: +(mlProbability * 100).toFixed(1) },
    { name: "DistilBERT", value: +(nlpProbability * 100).toFixed(1) },
  ];
  const inputs = [
    { label: "Random Forest", value: `${(mlProbability * 100).toFixed(1)}%`, weight: "Weight 0.40", pts: `+${mlPoints.toFixed(1)} pts`, color: "#111110", width: mlProbability * 100 },
    { label: "DistilBERT", value: `${(nlpProbability * 100).toFixed(1)}%`, weight: "Weight 0.40", pts: `+${nlpPoints.toFixed(1)} pts`, color: "#D92B2B", width: nlpProbability * 100 },
    { label: "Rule bonus", value: `+${ruleBonus.toFixed(1)}`, weight: "+10 pts each · max +20", pts: `+${ruleBonus.toFixed(1)} pts`, color: "#A66008", width: Math.min(100, ruleBonus * 5) },
  ];

  return (
    <section className="flex flex-col bg-[#FAF8F4]" aria-label="Model breakdown">
      <header className="flex items-start justify-between gap-3 border-b border-[#D4CFC3] px-5 py-4 sm:px-7">
        <div>
          <p className="label">01 · Model Inputs</p>
          <h2 className="mt-1.5 font-serif text-[25px] leading-none tracking-[-0.02em] text-ink">
            The score, <span className="italic">unpacked.</span>
          </h2>
        </div>
        {isDivergent && (
          <span role="status" className="shrink-0 border border-threat-high/40 bg-threat-high/10 px-2.5 py-1 font-mono text-[8px] uppercase tracking-[0.1em] text-threat-high">
            Δ {(divergence * 100).toFixed(0)}% DIVERGENCE / REVIEW
          </span>
        )}
      </header>

      <div className="space-y-4 px-5 py-5 sm:px-7">
        {inputs.map((item) => (
          <div key={item.label}>
            <div className="mb-1.5 flex items-baseline justify-between gap-3">
              <span className="text-[12px] font-semibold text-ink">
                {item.label}
                <span className="ml-2 font-mono text-[9px] font-normal text-muted">{item.weight}</span>
              </span>
              <span className="flex items-baseline gap-2.5 font-mono tabular-nums">
                <span className="text-[9px] text-muted">{item.pts}</span>
                <span className="text-[11px] font-semibold text-ink">{item.value}</span>
              </span>
            </div>
            <div className="h-[5px] overflow-hidden bg-[#E5E1D7]">
              <div className="h-full transition-[width] duration-500" style={{ width: `${item.width}%`, backgroundColor: item.color }} />
            </div>
          </div>
        ))}
      </div>

      <div className="h-[112px] px-4 pb-2 sm:px-5" aria-label="Model probability chart">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} layout="vertical" margin={{ left: 0, right: 12, top: 0, bottom: 0 }} barCategoryGap={14}>
            <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 8.5, fill: "#76726A", fontFamily: "JetBrains Mono" }} axisLine={{ stroke: "#D4CFC3" }} tickLine={false} tickFormatter={(value) => `${value}%`} />
            <YAxis type="category" dataKey="name" tick={{ fontSize: 9.5, fill: "#43413B", fontFamily: "Space Grotesk" }} axisLine={false} tickLine={false} width={96} />
            <Tooltip
              contentStyle={{ background: "#FAF8F4", border: "1px solid #111110", borderRadius: 2, fontSize: 10, color: "#111110" }}
              itemStyle={{ color: "#111110" }}
              formatter={(value: number) => [`${value}%`, "P(phishing)"]}
            />
            <Bar dataKey="value" barSize={9} radius={[0, 0, 0, 0]}>
              {chartData.map((_, index) => (
                <Cell key={index} fill={index === 0 ? "#111110" : "#D92B2B"} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="border-t border-[#D4CFC3] bg-[#F3F0EA]/70 px-5 py-4 sm:px-7">
        <div className="grid divide-y divide-[#D4CFC3] border-b border-[#D4CFC3] pb-2.5 text-[9px]">
          <div className="flex items-center justify-between gap-3 pb-2">
            <span className="font-mono text-[8.5px] uppercase tracking-[0.12em] text-muted">Decision Basis</span>
            <span className="font-mono text-ink">0.40 ML + 0.40 NLP + RULES</span>
          </div>
          <div className="flex items-center justify-between gap-3 pt-2">
            <span className="font-mono text-[8.5px] uppercase tracking-[0.12em] text-muted">Escalation Gate</span>
            <span className={`font-mono font-semibold uppercase tracking-[0.1em] ${requiresEscalation ? "text-threat-critical" : "text-threat-low"}`}>
              {requiresEscalation ? "REVIEW REQUIRED" : "NO TRIGGER"}
            </span>
          </div>
        </div>
        <p className="mt-2.5 text-[10px] leading-4 text-muted">
          Escalate at score ≥ 60 or model divergence &gt; 0.30. The LLM never sets the score.
        </p>
      </div>
    </section>
  );
};
