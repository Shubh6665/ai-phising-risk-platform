import React from "react";
import { ChronicleArtifact } from "../../data/chronicleData";

type CodeDiffArtifactData = Extract<ChronicleArtifact, { type: "codeDiff" }>;

interface CodeDiffWindowProps {
  artifact: CodeDiffArtifactData;
}

const lineTone = {
  remove: "bg-[#D92B2B]/15 text-[#F0B0B0]",
  add: "bg-[#1B6B46]/20 text-[#B8D4C1]",
  context: "text-[#A4A3A0]",
};

export const CodeDiffWindow: React.FC<CodeDiffWindowProps> = ({ artifact }) => (
  <section className="overflow-hidden border border-[#111110] bg-[#141416] text-[#F4F2EC]" aria-label={`Code diff: ${artifact.title}`}>
    <header className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 px-4 py-3 sm:px-5">
      <div className="flex items-center gap-2">
        <span className="flex gap-1.5" aria-hidden="true">
          <i className="h-2 w-2 bg-[#D92B2B]" />
          <i className="h-2 w-2 bg-[#A66008]" />
          <i className="h-2 w-2 bg-[#176A47]" />
        </span>
        <div className="ml-2">
          <p className="font-mono text-[8px] tracking-[0.08em] text-[#A4A3A0]">DIFF / SOURCE TRACE</p>
          <h3 className="mt-1 font-sans text-base font-semibold leading-tight tracking-[-0.04em] text-white">{artifact.title}</h3>
        </div>
      </div>
      <p className="break-all font-mono text-[7px] text-[#A4A3A0]">{artifact.source}</p>
    </header>

    <div className="overflow-x-auto py-3">
      <div className="min-w-[520px] font-mono text-[9px] leading-5">
        {artifact.lines.map((line, index) => {
          const isRemove = line.kind === "remove";
          const isAdd = line.kind === "add";
          const sign = isRemove ? "−" : isAdd ? "+" : "·";
          return (
            <div key={`${line.kind}-${index}`} className={`grid grid-cols-[32px_52px_1fr] px-3 ${lineTone[line.kind]}`}>
              <span className="select-none text-center opacity-75" aria-hidden="true">{sign}</span>
              <span className="select-none text-[7px] uppercase opacity-60">{line.prefix ?? line.kind}</span>
              <code className="whitespace-pre">{line.text}</code>
            </div>
          );
        })}
      </div>
    </div>

    <footer className="border-t border-white/10 bg-[#1B1B1F] px-4 py-3 sm:px-5">
      <p className="border-l-2 border-[#D92B2B] pl-3 text-[9px] leading-4 text-[#D6D3C9]">{artifact.note}</p>
    </footer>
  </section>
);
