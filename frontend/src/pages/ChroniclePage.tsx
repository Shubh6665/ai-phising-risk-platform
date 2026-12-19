import React, { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { CHRONICLE_CHAPTERS, ChronicleArtifact } from "../data/chronicleData";
import { LiveArchitectureCanvas } from "../components/chronicle/LiveArchitectureCanvas";
import { LlmDebugWindow } from "../components/chronicle/LlmDebugWindow";
import { TerminalWindow } from "../components/chronicle/TerminalWindow";
import { VisualTradeoffCard } from "../components/chronicle/VisualTradeoffCard";
import { RoughScratchpadCard } from "../components/chronicle/RoughScratchpadCard";
import { CalculatedDeltaStrip } from "../components/chronicle/CalculatedDeltaStrip";
import { SanitizerPlayground } from "../components/chronicle/SanitizerPlayground";
import { TokenTruncationVisualizer } from "../components/chronicle/TokenTruncationVisualizer";
import { LiveEnsembleSimulator } from "../components/chronicle/LiveEnsembleSimulator";
import { CodeDiffWindow } from "../components/chronicle/CodeDiffWindow";

const pad = (value: number) => String(value).padStart(2, "0");

const InlineStoryText: React.FC<{ text: string }> = ({ text }) => (
  <>
    {text.split(/(`[^`]+`)/g).map((part, index) => {
      if (part.startsWith("`") && part.endsWith("`")) {
        return (
          <code key={index} className="rounded bg-[#EBE8DF] px-1 font-mono text-[0.92em] text-ink">
            {part.slice(1, -1)}
          </code>
        );
      }
      return part;
    })}
  </>
);

const artifactSpan = (artifact: ChronicleArtifact) => artifact.layout === "wide" ? "md:col-span-2" : "";

const dossierTheme = {
  "--canvas": "#F4F2EC",
  "--surface": "#FFFFFF",
  "--surface-hover": "#EBE8DF",
  "--inset": "#EBE8DF",
  "--text": "#111110",
  "--secondary": "#393833",
  "--muted": "#66645E",
  "--hairline": "#D6D3C9",
  "--brand": "#D92B2B",
  "--low": "#1B6B46",
  "--medium": "#B86B11",
  "--high": "#B86B11",
  "--critical": "#D92B2B",
  fontFamily: '"Inter", sans-serif',
} as React.CSSProperties;

const ArtifactView: React.FC<{ artifact: ChronicleArtifact; phase: number }> = ({ artifact, phase }) => {
  switch (artifact.type) {
    case "architecture":
      return <LiveArchitectureCanvas phase={phase} />;
    case "llm":
      return <LlmDebugWindow artifact={artifact} />;
    case "terminal":
      return <TerminalWindow artifact={artifact} />;
    case "tradeoff":
      return <VisualTradeoffCard artifact={artifact} />;
    case "scratch":
      return <RoughScratchpadCard artifact={artifact} />;
    case "delta":
      return <CalculatedDeltaStrip artifact={artifact} />;
    case "sanitizer":
      return <SanitizerPlayground />;
    case "token":
      return <TokenTruncationVisualizer />;
    case "simulator":
      return <LiveEnsembleSimulator />;
    case "codeDiff":
      return <CodeDiffWindow artifact={artifact} />;
  }
};

export const ChroniclePage: React.FC = () => {
  const [activePhase, setActivePhase] = useState(0);
  const phaseRefs = useRef<Map<number, HTMLElement>>(new Map());
  const reducedMotion = useReducedMotion();
  const progress = ((activePhase + 1) / CHRONICLE_CHAPTERS.length) * 100;

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        const phase = Number((visible[0]?.target as HTMLElement | undefined)?.dataset.chroniclePhase);
        if (Number.isFinite(phase)) setActivePhase(phase);
      },
      { rootMargin: "-18% 0px -62% 0px", threshold: 0 },
    );

    phaseRefs.current.forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  const jumpToPhase = (phase: number) => {
    setActivePhase(phase);
    phaseRefs.current.get(phase)?.scrollIntoView?.({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
  };

  return (
    <div id="chronicle-top" className="mx-auto max-w-[1440px] px-4 py-4 text-[#111110] sm:px-6 sm:py-6 lg:px-8" style={dossierTheme}>
      <div className="border border-[#111110] bg-[#FAF8F4]">
        <header className="border-b border-[#111110] px-5 pb-6 pt-7 sm:px-8 sm:pb-7 sm:pt-9">
          <p className="label">BACKEND BUILD LOG · 00 → 08</p>
          <h1 className="mt-3 font-serif text-[44px] font-normal leading-[0.95] tracking-[-0.025em] text-ink sm:text-[58px]">
            How I Built the Backend
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-6 text-secondary">
            From an empty folder to 82,249 cleaned emails, DistilBERT + RAG + LangGraph, and 235 offline tests.
          </p>
          <div className="mt-6 grid grid-cols-2 divide-x divide-y divide-[#D4CFC3] border-y border-[#111110] sm:grid-cols-4 sm:divide-y-0" aria-label="Verified project metrics">
            {[
              ["82,249", "ROWS"],
              ["0.9949", "VAL F1"],
              ["94", "RAG CHUNKS"],
              ["235/235", "TESTS"],
            ].map(([value, label]) => (
              <div key={label} className="px-4 py-3.5">
                <span className="block font-serif text-[28px] leading-none tabular-nums text-ink">{value}</span>
                <span className="mt-1.5 block font-mono text-[8px] uppercase tracking-[0.12em] text-muted">{label}</span>
              </div>
            ))}
          </div>
        </header>

        <div className="sticky top-[63px] z-40 border-b border-[#111110] bg-[#F3F0EA]">
          <nav aria-label="Backend build phases" className="flex overflow-x-auto px-3 sm:px-5">
            {CHRONICLE_CHAPTERS.map((chapter, index) => (
              <React.Fragment key={chapter.id}>
                <button
                  type="button"
                  aria-label={`Jump to Phase ${pad(chapter.id)} ${chapter.short}`}
                  aria-current={activePhase === chapter.id ? "step" : undefined}
                  onClick={() => jumpToPhase(chapter.id)}
                  className={`relative flex min-h-10 shrink-0 items-center gap-1.5 px-3 font-mono text-[8.5px] uppercase tracking-[0.08em] transition-colors sm:px-3.5 ${
                    activePhase === chapter.id ? "bg-[#111110] text-[#FAF8F4]" : "text-muted hover:bg-[#FAF8F4] hover:text-ink"
                  }`}
                >
                  <span className="tabular-nums">{pad(chapter.id)}</span>
                  <span>{chapter.short}</span>
                </button>
                {index < CHRONICLE_CHAPTERS.length - 1 && (
                  <span className="self-center px-0.5 font-mono text-[8px] text-muted" aria-hidden="true">→</span>
                )}
              </React.Fragment>
            ))}
          </nav>
          <div className="h-[2px] bg-[#D4CFC3]" aria-hidden="true">
            <motion.div className="h-full bg-brand" animate={{ width: `${progress}%` }} transition={{ duration: reducedMotion ? 0 : 0.35, ease: [0.22, 1, 0.36, 1] }} />
          </div>
        </div>

        <main className="divide-y divide-[#111110]">
          {CHRONICLE_CHAPTERS.map((chapter) => (
            <article
              key={chapter.id}
              id={`chronicle-phase-${pad(chapter.id)}`}
              data-chronicle-phase={chapter.id}
              ref={(element) => {
                if (element) phaseRefs.current.set(chapter.id, element);
                else phaseRefs.current.delete(chapter.id);
              }}
              className="grid scroll-mt-28 grid-cols-1 gap-5 px-5 py-8 sm:px-8 sm:py-10 lg:grid-cols-12 lg:gap-7"
              aria-labelledby={`phase-heading-${chapter.id}`}
            >
              <aside className="self-start border border-[#D4CFC3] bg-[#F3F0EA]/65 p-5 sm:p-6 lg:sticky lg:top-[124px] lg:col-span-4">
                <p className="label text-brand">{pad(chapter.id)} <span className="px-1">·</span> {chapter.tag}</p>
                <h2 id={`phase-heading-${chapter.id}`} className="mt-3 max-w-md font-serif text-3xl font-normal leading-[1.02] tracking-normal text-ink sm:text-4xl">
                  {chapter.headline}
                </h2>

                <div className="mt-5 space-y-3">
                  {chapter.story.map((paragraph, index) => (
                    <p key={`${chapter.id}-story-${index}`} className="max-w-md text-[11.5px] leading-[1.75] text-secondary sm:text-xs">
                      <InlineStoryText text={paragraph} />
                    </p>
                  ))}
                </div>

                <details className="group mt-5 overflow-hidden border border-[#D4CFC3] bg-[#FAF8F4]">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-3.5 py-3 text-[10px] font-semibold text-ink marker:hidden">
                    <span>What I Actually Learned (Under the Hood)</span>
                    <span aria-hidden="true" className="font-mono text-brand transition-transform group-open:rotate-45">+</span>
                  </summary>
                  <div className="border-t border-[#D4CFC3] px-3.5 py-3">
                    <p className="text-[10.5px] leading-[1.7] text-secondary sm:text-[11px]">
                      <InlineStoryText text={chapter.learning} />
                    </p>
                  </div>
                </details>

                <div className="mt-5 border-t border-[#D4CFC3] pt-4">
                  <h3 className="label mb-2.5">Files / references checked</h3>
                  <div className="flex flex-wrap gap-1.5">
                    {chapter.resources.map((resource) => (
                      <span key={resource} className="border border-[#D4CFC3] bg-[#FAF8F4] px-2 py-1 font-mono text-[8px] leading-4 text-muted">
                        {resource}
                      </span>
                    ))}
                  </div>
                </div>
              </aside>

              <section className="grid auto-rows-min grid-cols-1 gap-4 md:grid-cols-2 lg:col-span-8" aria-label={`Phase ${pad(chapter.id)} visual artifacts`}>
                {chapter.artifacts.map((artifact, index) => (
                  <motion.div
                    key={`${chapter.id}-${artifact.type}-${index}`}
                    initial={reducedMotion ? false : { opacity: 0, y: 9 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: 0.15 }}
                    transition={{ duration: reducedMotion ? 0 : 0.42, delay: reducedMotion ? 0 : index * 0.05, ease: [0.22, 1, 0.36, 1] }}
                    className={artifactSpan(artifact)}
                  >
                    <ArtifactView artifact={artifact} phase={chapter.id} />
                  </motion.div>
                ))}
              </section>
            </article>
          ))}
        </main>

        <footer className="flex flex-col justify-between gap-2 border-t border-[#111110] bg-[#F3F0EA] px-5 py-4 font-mono text-[8.5px] uppercase tracking-[0.12em] text-muted sm:flex-row sm:px-8">
          <span>BACKEND BUILD LOG · PHASES 00—08</span>
          <span>.venv/bin/pytest tests/ -q → 235 PASSED · 0 FAILED · 0 SKIPPED</span>
        </footer>
      </div>
    </div>
  );
};

export default ChroniclePage;
