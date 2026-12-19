import React from "react";
import { URLObservation } from "../types/api";

interface InvestigationFindingsProps {
  urls: URLObservation[];
}

const structuralFlags = (url: URLObservation): string[] => {
  const flags: string[] = [url.scheme.toUpperCase()];
  if (url.is_ip_literal) flags.push("IP_LITERAL");
  if (url.scheme.toLowerCase() === "http") flags.push("CLEARTEXT_HTTP");
  if (url.has_punycode) flags.push("PUNYCODE");
  if (url.has_userinfo) flags.push("USERINFO");
  if (url.has_unusual_port) flags.push("UNUSUAL_PORT");
  return flags;
};

const flagTone = (flag: string) =>
  flag === "HTTPS"
    ? "border-threat-low/40 bg-threat-low/[0.08] text-threat-low"
    : "border-threat-high/40 bg-threat-high/[0.08] text-threat-high";

export const InvestigationFindings: React.FC<InvestigationFindingsProps> = ({ urls }) => (
  <section className="flex flex-col bg-[#FAF8F4]" aria-label="URL investigation findings">
    <header className="flex items-center justify-between gap-3 border-b border-[#D4CFC3] px-5 py-4 sm:px-7">
      <div>
        <p className="label">03 · URL Inspection</p>
        <h2 className="mt-1.5 font-serif text-[25px] leading-none tracking-[-0.02em] text-ink">
          Inert URL <span className="italic">observations.</span>
        </h2>
      </div>
      <span className="border border-[#D4CFC3] bg-[#F3F0EA] px-2.5 py-1 font-mono text-[8.5px] uppercase tracking-[0.1em] text-secondary">
        {urls.length} URL{urls.length !== 1 ? "S" : ""}
      </span>
    </header>

    {urls.length === 0 ? (
      <p className="p-5 text-xs text-secondary sm:p-7">No URLs detected in the message body.</p>
    ) : (
      <div className="divide-y divide-[#D4CFC3]">
        {urls.map((url, index) => (
          <article key={`${url.url}-${index}`} className="space-y-3 p-5 sm:px-7">
            <p
              className="select-text break-all border-l-2 border-[#111110] bg-[#F3F0EA] px-3 py-2 font-mono text-[10.5px] leading-5 text-ink"
              aria-label="Extracted URL (non-navigable, inert text display)"
            >
              {url.url}
            </p>

            <div className="flex flex-wrap gap-1.5">
              {structuralFlags(url).map((flag) => (
                <span
                  key={flag}
                  className={`border px-2 py-0.5 font-mono text-[8px] uppercase tracking-[0.08em] ${flagTone(flag)}`}
                >
                  {flag}
                </span>
              ))}
            </div>

            {url.suspicious_indicators.length > 0 && (
              <ul className="space-y-1 border-t border-[#D4CFC3] pt-2.5 text-[11px] leading-4 text-secondary">
                {url.suspicious_indicators.map((indicator, tagIndex) => (
                  <li key={`${indicator}-${tagIndex}`} className="flex items-baseline gap-2">
                    <span className="font-mono text-[8.5px] text-threat-high">·</span>
                    <span>{indicator}</span>
                  </li>
                ))}
              </ul>
            )}

            <div className="flex flex-wrap gap-x-4 gap-y-1 border-t border-[#D4CFC3] pt-2.5 font-mono text-[8.5px] uppercase tracking-[0.08em] text-muted">
              {url.hostname && <span>HOST: {url.hostname}</span>}
              {url.port && <span>PORT: {url.port}</span>}
              <span>DEPTH: {url.subdomain_depth}</span>
              <span>FLAGS: {url.indicator_count}</span>
            </div>
          </article>
        ))}
      </div>
    )}
  </section>
);
