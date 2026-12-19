import React, { useMemo, useState } from "react";

type ViewMode = "raw" | "clean";

const RAW_EMAIL = "Subject: Your accountâ€™s access needs review\n\nWe found a sign-in attempt. <a href=\"http://192.168.1.5/verify?case=481&amp;source=mail\">Review it here</a> &amp; contact support.";

const cleanEmailSnippet = (raw: string) => {
  const repaired = raw.replace(/â€™/g, "’");
  const anchorsKept = repaired.replace(
    /<a\b[^>]*\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))[^>]*>([\s\S]*?)<\/a>/gi,
    (_match, doubleQuoted: string | undefined, singleQuoted: string | undefined, unquoted: string | undefined, label: string) => `${doubleQuoted ?? singleQuoted ?? unquoted ?? ""} ${label}`,
  );
  const stripped = anchorsKept.replace(/<!--[\s\S]*?-->|<\/?(?:html|head|body|p|div|span|br|a|b|strong|i|em)\b[^>]*>/gi, " ");
  return stripped
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/[\t ]+/g, " ")
    .replace(/ *\n */g, "\n")
    .trim();
};

export const SanitizerPlayground: React.FC = () => {
  const [mode, setMode] = useState<ViewMode>("raw");
  const cleaned = useMemo(() => cleanEmailSnippet(RAW_EMAIL), []);
  const showingClean = mode === "clean";

  return (
    <section className="overflow-hidden border border-[#D4CFC3] bg-[#FAF8F4]" aria-label="Email sanitizer playground">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b border-[#D4CFC3] px-4 py-3 sm:px-5">
        <div>
          <p className="font-mono text-[8px] tracking-[0.1em] text-[#76726A]">PHASE 01 · LOCAL TRANSFORM</p>
          <h3 className="mt-1 font-sans text-base font-semibold leading-tight tracking-[-0.04em] text-[#111110]">See what cleaning keeps</h3>
        </div>
        <div className="flex border border-[#D4CFC3]" role="group" aria-label="Choose email view">
          {(["raw", "clean"] as const).map((view) => (
            <button
              key={view}
              type="button"
              aria-pressed={mode === view}
              onClick={() => setMode(view)}
              className={`px-3 py-2 font-mono text-[8px] transition-colors ${mode === view ? "bg-[#111110] text-white" : "bg-[#FAF8F4] text-[#76726A] hover:bg-[#F3F0EA]"}`}
            >
              {view === "raw" ? "RAW BROKEN EMAIL" : "CLEANED OUTPUT"}
            </button>
          ))}
        </div>
      </header>

      <div className="grid gap-0 md:grid-cols-[1fr_auto_1fr] md:items-stretch">
        <div className="p-4 sm:p-5">
          <p className="mb-2 font-mono text-[8px] uppercase tracking-[0.08em] text-[#76726A]">{showingClean ? "CLEANED OUTPUT" : "RAW BROKEN EMAIL"}</p>
          <pre aria-live="polite" className={`min-h-[118px] whitespace-pre-wrap break-words border p-3 font-mono text-[10px] leading-5 ${showingClean ? "border-[#176A47]/40 bg-[#176A47]/5 text-[#111110]" : "border-[#D92B2B]/30 bg-[#F3F0EA] text-[#43413B]"}`}>
            {showingClean ? cleaned : RAW_EMAIL}
          </pre>
        </div>
        <div className="hidden items-center px-2 text-[#D92B2B] md:flex" aria-hidden="true">→</div>
        <div className="border-t border-hairline bg-[#FFFFFF] p-4 md:border-l md:border-t-0 sm:p-5">
          <p className="mb-2 font-mono text-[8px] uppercase tracking-[0.08em] text-[#77757D]">WHAT THE TRANSFORM DOES</p>
          <ol className="space-y-2 font-mono text-[9px] leading-4 text-[#4B4A51]">
            <li><span className="mr-2 text-[#1B6B46]">01</span>Repair the cp1252 mojibake in the subject.</li>
            <li><span className="mr-2 text-[#1B6B46]">02</span>Replace the anchor with its href and visible text.</li>
            <li><span className="mr-2 text-[#1B6B46]">03</span>Decode `&amp;` → `&`; keep both query parameters.</li>
          </ol>
          <p className="mt-4 border-t border-hairline pt-3 text-[9px] leading-4 text-[#77757D]">This is a tiny browser-side illustration of the Python cleaning order—not a second backend or an API call.</p>
        </div>
      </div>
    </section>
  );
};
