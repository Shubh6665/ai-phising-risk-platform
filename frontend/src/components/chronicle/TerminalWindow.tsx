import React from "react";
import { ChronicleArtifact } from "../../data/chronicleData";

type TerminalArtifactData = Extract<ChronicleArtifact, { type: "terminal" }>;

interface TerminalWindowProps {
  artifact: TerminalArtifactData;
}

const colorFor = (tone: TerminalArtifactData["lines"][number]["tone"]) => {
  if (tone === "pass") return "text-[#A8CDB8]";
  if (tone === "warn") return "text-[#D9B56F]";
  if (tone === "error") return "text-[#E18B8B]";
  return "text-[#E4E4E7]";
};

export const TerminalWindow: React.FC<TerminalWindowProps> = ({ artifact }) => (
  <section className="overflow-hidden border border-[#111110] bg-[#141416] text-[#F4F2EC]" aria-label="Verified terminal output">
    <header className="flex items-center gap-2 border-b border-white/10 px-4 py-3">
      <span className="flex gap-1.5" aria-hidden="true">
        <i className="h-2 w-2 bg-[#D92B2B]" />
        <i className="h-2 w-2 bg-[#A66008]" />
        <i className="h-2 w-2 bg-[#176A47]" />
      </span>
      <p className="ml-2 truncate font-mono text-[8px] text-[#A4A3A0]">{artifact.command ? `$ ${artifact.command}` : artifact.source}</p>
    </header>
    <div className="space-y-1 px-4 py-4">
      <p className="mb-2 border-b border-white/10 pb-2 font-mono text-[7px] uppercase tracking-[0.08em] text-[#A4A3A0]">Recorded result summary · {artifact.source}</p>
      {artifact.lines.map((line, index) => (
        <p key={`${line.text}-${index}`} className={`break-words font-mono text-[9px] leading-5 tabular-nums sm:text-[10px] ${colorFor(line.tone)}`}>
          <span className="mr-2 text-[#77777E]">{line.tone === "pass" ? "✓" : line.tone === "warn" ? "!" : line.tone === "error" ? "×" : "·"}</span>{line.text}
        </p>
      ))}
    </div>
  </section>
);
