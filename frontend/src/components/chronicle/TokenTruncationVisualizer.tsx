import React, { useState } from "react";

type ExampleKey = "short" | "borderline" | "long";

const LIMIT = 512;
const SCALE_MAX = 1500;
const PERCENTILES = [
  { label: "p50", tokens: "215" },
  { label: "p75", tokens: "508" },
  { label: "p90", tokens: "1,117" },
  { label: "p95", tokens: "1,462" },
  { label: "p99", tokens: "3,793" },
];

const EXAMPLES: Record<ExampleKey, { label: string; tokens: number; percentile: string; snippet: string; body?: string; urlPosition?: number }> = {
  short: {
    label: "Short email",
    tokens: 215,
    percentile: "p50 length",
    snippet: "A short account notice. No tail is cut at 512 tokens.",
  },
  borderline: {
    label: "Borderline email",
    tokens: 508,
    percentile: "p75 length",
    snippet: "A longer message close to the cap. The last four token positions still fit.",
    body: "Subject: Review your sign-in. The message continues with several paragraphs. http://192.168.1.5/verify?case=508&source=mail",
    urlPosition: 472,
  },
  long: {
    label: "Long email",
    tokens: 1117,
    percentile: "p90 length",
    snippet: "The first 512 tokens go to DistilBERT. A URL near the end lands outside its input window.",
    body: "Subject: Review your sign-in. [Illustrative body continues beyond the model window.] http://192.168.1.5/verify?case=tail&source=mail",
    urlPosition: 1040,
  },
};

export const TokenTruncationVisualizer: React.FC = () => {
  const [selected, setSelected] = useState<ExampleKey>("long");
  const example = EXAMPLES[selected];
  const visibleTokens = Math.min(example.tokens, LIMIT);
  const omittedTokens = Math.max(example.tokens - LIMIT, 0);
  const cutPosition = (LIMIT / SCALE_MAX) * 100;
  const bodyPosition = Math.min((example.tokens / SCALE_MAX) * 100, 100);
  const extractedUrls = example.body?.match(/https?:\/\/[^\s<>\"']+/gi)?.map((url) => url.replace(/[.,;:!?)}\]]+$/, "")) ?? [];
  const urlInModelWindow = example.urlPosition !== undefined && example.urlPosition < LIMIT;

  return (
    <section className="border border-[#D4CFC3] bg-[#FAF8F4] p-4 sm:p-5" aria-label="DistilBERT token truncation playground">
      <header className="flex flex-wrap items-end justify-between gap-3 border-b border-[#D4CFC3] pb-3">
        <div>
          <p className="font-mono text-[8px] tracking-[0.1em] text-[#76726A]">PHASE 04 · TOKEN AUDIT</p>
          <h3 className="mt-1 font-sans text-base font-semibold leading-tight tracking-[-0.04em] text-[#111110]">The 512-token cliff</h3>
        </div>
        <span className="border-l-2 border-[#D92B2B] bg-[#D92B2B]/5 px-2.5 py-1 font-mono text-[8px] font-semibold text-[#D92B2B]">24.77% RIGHT-TRUNCATED</span>
      </header>

      <div className="mt-4">
        <div className="mb-2 flex items-center justify-between gap-3 font-mono text-[8px] text-[#76726A]">
          <span>TRAINING EMAIL TOKEN LENGTH · CUMULATIVE SHARE</span>
          <span className="tabular-nums">512 tokens covers 75.23%</span>
        </div>
        <div role="img" aria-label="The 512-token limit covers 75.23 percent of training documents; 24.77 percent are right-truncated" className="relative h-7 border border-[#D4CFC3] bg-[#F3F0EA]">
          <div className="absolute inset-y-0 left-0 bg-[#176A47]/20" style={{ width: "75.23%" }} />
          <div className="absolute inset-y-0 right-0 bg-[#D92B2B]/10" style={{ left: "75.23%" }} />
          <div className="absolute -top-1 bottom-0 z-10 border-l-2 border-[#D92B2B]" style={{ left: "75.23%" }}>
            <span className="absolute -top-5 left-1 whitespace-nowrap font-mono text-[8px] font-semibold text-[#D92B2B]">512 · CUT</span>
          </div>
          {[50, 75, 90, 95, 99].map((percentile) => (
            <span key={percentile} className="absolute top-0 h-full border-l border-[#96939A]/70" style={{ left: `${percentile}%` }} aria-hidden="true" />
          ))}
        </div>
        <div className="mt-2 grid grid-cols-5 gap-1.5">
          {PERCENTILES.map((item) => (
            <div key={item.label} className="border border-[#D4CFC3] bg-[#F3F0EA]/70 px-2 py-1.5">
              <span className="block font-mono text-[7px] uppercase text-[#76726A]">{item.label}</span>
              <strong className="font-mono text-[9px] tabular-nums text-[#111110]">{item.tokens}</strong>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Choose an illustrative email length">
        {(Object.keys(EXAMPLES) as ExampleKey[]).map((key) => (
          <button key={key} type="button" aria-pressed={selected === key} onClick={() => setSelected(key)} className={`border px-3 py-2 font-mono text-[8px] transition-colors ${selected === key ? "border-[#111110] bg-[#111110] text-white" : "border-[#D4CFC3] bg-[#FAF8F4] text-[#43413B] hover:border-[#111110] hover:bg-[#F3F0EA]"}`} >
            {EXAMPLES[key].label}
          </button>
        ))}
      </div>

      <div className="mt-4 grid gap-4 md:grid-cols-[1.1fr_0.9fr]">
        <div className="border border-[#D4CFC3] bg-[#F3F0EA] p-3">
          <div className="flex flex-wrap justify-between gap-2 font-mono text-[8px] text-[#76726A]">
            <span>{example.label.toUpperCase()} · {example.percentile}</span>
            <span className="tabular-nums">{example.tokens.toLocaleString("en-US")} tokens</span>
          </div>
          <div className="relative mt-4 h-5 overflow-hidden border border-[#D4CFC3] bg-[#FFFFFF]">
            <div className="absolute inset-y-0 left-0 bg-[#E5E1D7]" style={{ width: `${(visibleTokens / SCALE_MAX) * 100}%` }} />
            {omittedTokens > 0 && <div className="absolute inset-y-0 bg-[#D92B2B]" style={{ left: `${cutPosition}%`, width: `${(omittedTokens / SCALE_MAX) * 100}%` }} />}
            <div className="absolute -top-1 bottom-0 border-l-2 border-[#D92B2B]" style={{ left: `${cutPosition}%` }} />
            <div className="absolute inset-y-0 border-r border-[#FFFFFF]" style={{ left: `${bodyPosition}%` }} aria-hidden="true" />
          </div>
          <div className="mt-2 flex flex-wrap justify-between gap-2 font-mono text-[8px]">
            <span className="text-[#111110]">BERT sees {visibleTokens.toLocaleString("en-US")}</span>
            <span className={omittedTokens ? "text-[#D92B2B]" : "text-[#176A47]"}>{omittedTokens ? `${omittedTokens.toLocaleString("en-US")} tokens cut from the right` : "nothing cut"}</span>
          </div>
          <p className="mt-3 text-[10px] leading-4 text-[#43413B]">{example.snippet}</p>
        </div>

        <div className="border border-[#D4CFC3] bg-[#F3F0EA]/60 p-3">
          <p className="font-mono text-[8px] uppercase tracking-[0.08em] text-[#76726A]">LAYER 1 · FULL-BODY URL SCAN</p>
          {extractedUrls.length > 0 ? (
            <>
              {extractedUrls.map((url) => <p key={url} className="mt-2 break-all font-mono text-[9px] leading-4 text-[#1B1B1D]">{url}</p>)}
              <p className={`mt-3 border-l-2 pl-2 text-[9px] leading-4 ${urlInModelWindow ? "border-[#1B6B46] text-[#1B6B46]" : "border-[#D92B2B] text-[#D92B2B]"}`}>
                URL position: {example.urlPosition} · {urlInModelWindow ? "inside DistilBERT input" : "past the 512-token cut; still found by the full-body URL scan"}
              </p>
            </>
          ) : (
            <p className="mt-2 text-[9px] leading-4 text-[#77757D]">No URL in this illustrative message. The feature code scans the full input either way.</p>
          )}
        </div>
      </div>
      <p className="mt-3 text-[8px] leading-4 text-[#77757D]">Percentiles and coverage are from the training-token audit. The three selectable messages are illustrative length examples, not quoted dataset emails.</p>
    </section>
  );
};
