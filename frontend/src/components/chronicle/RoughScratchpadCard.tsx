import React from "react";
import { ChronicleArtifact } from "../../data/chronicleData";

type ScratchArtifactData = Extract<ChronicleArtifact, { type: "scratch" }>;

interface RoughScratchpadCardProps {
  artifact: ScratchArtifactData;
}

export const RoughScratchpadCard: React.FC<RoughScratchpadCardProps> = ({ artifact }) => (
  <section className="border border-[#D4CFC3] bg-[#FAF8F4] p-4 sm:p-5" aria-label="Engineering scratchpad">
    <header className="mb-4 flex items-center justify-between gap-3 border-b border-[#D4CFC3] pb-3">
      <div>
        <p className="font-mono text-[8px] tracking-[0.1em] text-[#76726A]">SCRATCHPAD · FIRST PASS</p>
        <h3 className="mt-1 font-sans text-base font-semibold leading-tight tracking-[-0.04em] text-[#111110]">Quick sketch, then the fix</h3>
      </div>
      <span className="font-mono text-[7px] text-[#76726A]">EDITED</span>
    </header>

    <div className="space-y-3 border border-[#D4CFC3] bg-[#F3F0EA] p-3 font-mono text-[9px] leading-5" style={{ backgroundImage: "radial-gradient(#D4CFC3 0.65px, transparent 0.65px)", backgroundSize: "16px 16px" }}>
      <p className="text-[#66645E]"><span className="mr-2 text-[#D92B2B]">×</span><del className="decoration-[#D92B2B] decoration-2">{artifact.initial.replace(/~/g, "")}</del></p>
      <p className="flex gap-2 text-[#1B6B46]"><span className="shrink-0">↳</span><span className="whitespace-pre-wrap">{artifact.refined}</span></p>
    </div>
    <p className="mt-3 border-l-2 border-[#1B6B46] pl-3 text-[9px] leading-4 text-[#4B4A51]">{artifact.note}</p>
  </section>
);
