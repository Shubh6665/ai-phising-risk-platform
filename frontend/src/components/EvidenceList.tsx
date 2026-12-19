import React, { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ChevronDown } from "lucide-react";
import { SecurityEvidenceItem } from "../types/api";

interface EvidenceListProps {
  evidence: SecurityEvidenceItem[];
  status: "retrieved" | "empty" | "unavailable" | "disabled";
}

const statusText = (status: EvidenceListProps["status"]) => {
  if (status === "disabled") return "Knowledge-base retrieval is disabled in this configuration.";
  if (status === "unavailable") return "Knowledge-base retrieval is currently unavailable.";
  return "No relevant knowledge-base context found for this message.";
};

export const EvidenceList: React.FC<EvidenceListProps> = ({ evidence, status }) => {
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const reducedMotion = useReducedMotion();
  const unavailable = status !== "retrieved" || evidence.length === 0;

  return (
    <section className="flex flex-col bg-[#FAF8F4]" aria-label="Security evidence">
      <header className="flex items-center justify-between gap-3 border-b border-[#D4CFC3] px-5 py-4 sm:px-7">
        <div>
          <p className="label">04 · Grounded Context</p>
          <h2 className="mt-1.5 font-serif text-[25px] leading-none tracking-[-0.02em] text-ink">
            Source <span className="italic">citations.</span>
          </h2>
        </div>
        <span className="border border-[#D4CFC3] bg-[#F3F0EA] px-2.5 py-1 font-mono text-[8.5px] uppercase tracking-[0.1em] text-secondary">
          TOP_K = 3 <span className="px-1 text-muted">·</span> {evidence.length} CHUNKS
        </span>
      </header>

      {unavailable ? (
        <div className="p-5 text-xs leading-5 text-secondary sm:p-7">{statusText(status)}</div>
      ) : (
        <div className="divide-y divide-[#D4CFC3]">
          {evidence.map((item, idx) => {
            const isOpen = expandedId === item.chunk_id;
            const similarity = Math.max(0, Math.min(100, item.similarity * 100));
            return (
              <article key={item.chunk_id}>
                <button
                  type="button"
                  onClick={() => setExpandedId(isOpen ? null : item.chunk_id)}
                  aria-expanded={isOpen}
                  className="grid w-full grid-cols-[auto_1fr_auto] items-center gap-4 px-5 py-4 text-left transition-colors hover:bg-[#F3F0EA]/70 sm:gap-6 sm:px-7"
                >
                  <span className="font-mono text-[10px] font-semibold text-brand">
                    {String(idx + 1).padStart(2, "0")}
                  </span>

                  <span className="min-w-0">
                    <span className="block text-[12.5px] font-semibold leading-snug text-ink">
                      {item.document_title || item.document_name}
                      {item.heading ? ` · ${item.heading}` : ""}
                    </span>
                    <span className="mt-1 block font-mono text-[8.5px] uppercase tracking-[0.06em] text-muted">
                      {item.source_attribution}
                    </span>
                  </span>

                  <span className="flex items-center gap-4">
                    <span className="w-24 text-right">
                      <span className="block font-mono text-[10px] font-semibold tabular-nums text-ink">
                        {similarity.toFixed(0)}% match
                      </span>
                      <span className="mt-1.5 block h-[3px] overflow-hidden bg-[#E5E1D7]">
                        <span className="block h-full bg-[#D92B2B]" style={{ width: `${similarity}%` }} />
                      </span>
                    </span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-muted transition-transform ${isOpen ? "rotate-180 text-ink" : ""}`}
                    />
                  </span>
                </button>

                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={reducedMotion ? false : { height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: reducedMotion ? 0 : 0.24, ease: [0.22, 1, 0.36, 1] }}
                      className="overflow-hidden"
                    >
                      <div className="border-t border-[#D4CFC3] bg-[#F3F0EA] px-5 py-4 sm:px-7">
                        <div className="mb-3 flex flex-wrap gap-x-5 gap-y-1 font-mono text-[8.5px] uppercase tracking-[0.08em] text-muted">
                          <span>FILE: {item.document_name}</span>
                          <span>TYPE: {item.document_type}</span>
                          <span className="text-ink">{item.is_mock ? "MOCK POLICY" : "SOURCE-BACKED GUIDANCE"}</span>
                        </div>
                        <p className="whitespace-pre-wrap font-mono text-[10px] leading-5 text-secondary">
                          {item.content}
                        </p>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
