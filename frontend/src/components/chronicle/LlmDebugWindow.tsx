import React from "react";
import { ChronicleArtifact } from "../../data/chronicleData";

type LlmArtifactData = Extract<ChronicleArtifact, { type: "llm" }>;

interface LlmDebugWindowProps {
  artifact: LlmArtifactData;
}

export const LlmDebugWindow: React.FC<LlmDebugWindowProps> = ({ artifact }) => {
  const tone = artifact.tone === "green" ? "border-[#1B6B46] text-[#1B6B46]" : "border-[#B86B11] text-[#B86B11]";

  return (
    <section className="overflow-hidden border border-[#D4CFC3] bg-[#FAF8F4] text-[#111110]" aria-label="Gemini architecture debug window">
      <header className="flex items-center gap-2 border-b border-[#D4CFC3] bg-[#F3F0EA]/70 px-4 py-3">
        <span className="flex gap-1.5" aria-hidden="true">
          <i className="h-2 w-2 bg-[#D92B2B]" />
          <i className="h-2 w-2 bg-[#A66008]" />
          <i className="h-2 w-2 bg-[#176A47]" />
        </span>
        <div className="ml-2 min-w-0">
          <p className="truncate text-[10px] font-semibold">Gemini · Architecture Debug</p>
          <p className="font-mono text-[7px] text-[#76726A]">DECISION REPLAY · SUMMARY, NOT RAW TRANSCRIPT</p>
        </div>
      </header>

      <div className="space-y-3 p-4">
        <div className="ml-5 border border-[#D4CFC3] bg-[#F3F0EA] px-3 py-2.5">
          <p className="mb-1 font-mono text-[7px] tracking-[0.08em] text-[#76726A]">MY QUESTION</p>
          <p className="text-[10px] leading-4 text-[#111110]">{artifact.prompt}</p>
        </div>
        <div className="mr-5 border border-[#D4CFC3] bg-[#FFFFFF] px-3 py-2.5">
          <p className="mb-1 font-mono text-[7px] tracking-[0.08em] text-[#76726A]">GEMINI · SHORT VERSION</p>
          <ul className="space-y-1.5">
            {artifact.reply.map((line) => (
              <li key={line} className="flex gap-2 text-[10px] leading-4 text-[#43413B]">
                <span className="mt-1.5 h-1 w-1 shrink-0 bg-[#D92B2B]" />{line}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <footer className="border-t border-[#D4CFC3] bg-[#F3F0EA] px-4 py-3">
        <div className="mb-1.5 flex items-center justify-between gap-3">
          <p className="font-mono text-[8px] font-semibold tracking-[0.08em] text-[#77757D]">ENGINEER’S DECISION</p>
          <span className={`border px-1.5 py-0.5 font-mono text-[7px] font-semibold tracking-[0.08em] ${tone}`}>{artifact.verdict}</span>
        </div>
        <p className="text-[10px] font-medium leading-4 text-[#1B1B1D]">{artifact.call}</p>
      </footer>
    </section>
  );
};
