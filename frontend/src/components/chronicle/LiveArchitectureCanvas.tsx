import React, { useId, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";

const NODES = [
  { id: 0, label: "Modular repo", module: "src/ · seven packages" },
  { id: 1, label: "Load + clean corpus", module: "src/data/preprocessor.py" },
  { id: 2, label: "10 numeric features", module: "src/features/feature_pipeline.py" },
  { id: 3, label: "Random Forest", module: "src/models/classifier.py" },
  { id: 4, label: "DistilBERT · 512 tokens", module: "src/models/nlp_classifier.py" },
  { id: 5, label: "Deterministic ensemble", module: "src/models/ensemble.py" },
  { id: 6, label: "FastAPI + PostgreSQL", module: "src/api/app.py · src/db/models.py" },
  { id: 7, label: "ChromaDB RAG · top 3", module: "src/rag/retriever.py" },
  { id: 8, label: "LangGraph agent", module: "src/agent/graph.py" },
];

const POSITIONS = [
  [18, 20], [288, 20], [558, 20],
  [558, 120], [288, 120], [18, 120],
  [18, 220], [288, 220], [558, 220],
] as const;

const EDGES = [
  "M 218 46 H 284", "M 488 46 H 554", "M 660 74 V 114",
  "M 558 146 H 494", "M 288 146 H 224", "M 124 174 V 214",
  "M 218 246 H 284", "M 488 246 H 554",
];

interface LiveArchitectureCanvasProps {
  phase: number;
}

export const LiveArchitectureCanvas: React.FC<LiveArchitectureCanvasProps> = ({ phase }) => {
  const [selectedNode, setSelectedNode] = useState(phase);
  const reducedMotion = useReducedMotion();
  const canvasId = useId().replace(/:/g, "");
  const activePhase = Math.max(0, Math.min(8, phase));
  const selected = NODES[selectedNode] ?? NODES[activePhase];

  return (
    <section className="overflow-hidden border border-[#111110] bg-[#141416] text-[#F4F2EC]" aria-label="Backend architecture flowchart">
      <header className="flex items-start justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-5">
        <div>
          <p className="font-mono text-[8px] tracking-[0.1em] text-[#A4A3A0]">BACKEND / BUILD GRAPH</p>
          <h3 className="mt-1 font-sans text-base font-semibold leading-tight tracking-[-0.04em] text-white">A request, through the system</h3>
        </div>
        <span className="shrink-0 font-mono text-[8px] tabular-nums text-[#A4A3A0]">PHASE {String(activePhase).padStart(2, "0")} / 08</span>
      </header>

      <div className="overflow-x-auto p-3 sm:p-4" style={{ backgroundImage: "radial-gradient(#303036 0.7px, transparent 0.7px)", backgroundSize: "16px 16px" }}>
        <svg viewBox="0 0 800 292" role="img" aria-labelledby={`${canvasId}-title ${canvasId}-description`} className="min-w-[660px] w-full">
          <title id={`${canvasId}-title`}>Connected backend module flow</title>
          <desc id={`${canvasId}-description`}>Click a node to inspect its Python source module. The current chapter is outlined in vermilion.</desc>
          <defs>
            <marker id={`${canvasId}-arrow`} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M 0 0 L 8 4 L 0 8 z" fill="#77777E" />
            </marker>
          </defs>

          {EDGES.map((path, index) => {
            const completed = index < activePhase;
            const edgeStroke = completed ? "#C8C7C2" : "#55555C";
            return (
              <g key={path}>
                <path d={path} fill="none" stroke={edgeStroke} strokeWidth="1.3" markerEnd={`url(#${canvasId}-arrow)`} />
                {!reducedMotion && (
                  <motion.path d={path} fill="none" stroke={completed ? "#F4F2EC" : "#77777E"} strokeWidth="1" strokeDasharray="4 7" markerEnd={`url(#${canvasId}-arrow)`} initial={{ strokeDashoffset: 0 }} animate={{ strokeDashoffset: -22 }} transition={{ duration: 1.8, repeat: Infinity, ease: "linear", delay: index * 0.06 }} />
                )}
              </g>
            );
          })}

          {NODES.map((node, index) => {
            const [x, y] = POSITIONS[index];
            const built = index < activePhase;
            const current = index === activePhase;
            const fill = built ? "#26262B" : "#141416";
            const stroke = current ? "#D92B2B" : built ? "#45454D" : "#55555C";
            const text = index > activePhase ? "#77777E" : "#F4F2EC";
            return (
              <g
                key={node.module}
                role="button"
                tabIndex={0}
                aria-label={`${node.label}, ${node.module}${current ? ", new this phase" : ""}`}
                aria-pressed={selectedNode === index}
                onClick={() => setSelectedNode(index)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    setSelectedNode(index);
                  }
                }}
                className="cursor-pointer outline-none"
              >
                <rect x={x} y={y} width="224" height="54" fill={fill} stroke={stroke} strokeWidth={current ? "1.5" : "1"} strokeDasharray={index > activePhase ? "5 5" : undefined} />
                <text x={x + 12} y={y + 19} fill={text} fontFamily="JetBrains Mono, monospace" fontSize="8">{String(index).padStart(2, "0")}</text>
                <text x={x + 12} y={y + 38} fill={text} fontFamily="Inter, sans-serif" fontSize="10" fontWeight={current ? "600" : "400"}>{node.label}</text>
                {current && (
                  <g>
                    <rect x={x + 171} y={y + 5} width="43" height="14" fill="#D92B2B" />
                    <text x={x + 192.5} y={y + 15} fill="#FFFFFF" textAnchor="middle" fontFamily="JetBrains Mono, monospace" fontSize="7" fontWeight="600">NEW</text>
                    <circle cx={x + 163} cy={y + 12} r="2.5" fill="#D92B2B">
                      {!reducedMotion && (
                        <>
                          <animate attributeName="r" values="2.5;4;2.5" dur="1.8s" repeatCount="indefinite" />
                          <animate attributeName="opacity" values="1;0.45;1" dur="1.8s" repeatCount="indefinite" />
                        </>
                      )}
                    </circle>
                  </g>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      <div className="flex flex-col gap-2 border-t border-white/10 bg-[#1B1B1F] px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5">
        <span className="font-mono text-[8px] text-[#A4A3A0]">CLICK A NODE · MODULE PATH</span>
        <span className="break-all font-mono text-[9px] text-[#F4F2EC]" aria-live="polite">{selected.module}</span>
      </div>
    </section>
  );
};
