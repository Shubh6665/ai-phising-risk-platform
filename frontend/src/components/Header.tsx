import React, { useState } from "react";
import { NavLink } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Menu, X } from "lucide-react";

const NAV = [
  { to: "/", num: "01", label: "Triage Workspace", legacy: "[01] TRIAGE WORKSPACE", end: true },
  { to: "/pipeline", num: "02", label: "Pipeline", legacy: "[02] PIPELINE ARCHITECTURE", end: false },
  { to: "/chronicle", num: "03", label: "Build Chronicle", legacy: "[03] ENGINEERING CHRONICLE", end: false },
] as const;

export const Header: React.FC = () => {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 border-b border-[#111110] bg-[#F3F0EA]/95 backdrop-blur-md">
      <div className="mx-auto flex h-[62px] max-w-[1440px] items-stretch justify-between px-4 sm:px-6 lg:px-8">
        <NavLink
          to="/"
          aria-label="PhishGuard — Triage Workspace"
          className="flex min-w-0 items-center gap-3.5 text-ink no-underline"
        >
          <span className="grid h-8 w-8 shrink-0 place-items-center border border-[#111110] bg-[#FAF8F4]">
            <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" aria-hidden="true">
              <path d="M10 2.2 17 5v4.6c0 4-2.7 7-7 8.4-4.3-1.4-7-4.4-7-8.4V5l7-2.8Z" stroke="#111110" strokeWidth="1.4" />
              <circle cx="10" cy="9.6" r="2.1" fill="#D92B2B" />
            </svg>
          </span>
          <span className="flex min-w-0 items-baseline gap-2.5">
            <span className="font-serif text-[23px] leading-none tracking-[-0.02em] text-ink">PhishGuard</span>
            <span className="hidden font-mono text-[9px] uppercase tracking-[0.16em] text-muted sm:inline">
              · Forensic Instrument
            </span>
          </span>
        </NavLink>

        <nav className="hidden items-stretch gap-8 lg:flex" aria-label="Main Navigation">
          {NAV.map(({ to, num, label, legacy, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              aria-label={legacy}
              className="relative flex items-center gap-2 px-1 text-[11px] font-semibold uppercase tracking-[0.12em] text-muted transition-colors hover:text-ink"
            >
              {({ isActive }) => (
                <>
                  <span className={`font-mono text-[9px] ${isActive ? "text-brand" : "text-muted/70"}`}>{num}</span>
                  <span className={isActive ? "text-ink" : ""}>{label}</span>
                  {isActive && (
                    <motion.span
                      layoutId="active-route-rule"
                      className="absolute bottom-[-1px] left-0 right-0 h-[2px] bg-[#D92B2B]"
                      transition={{ type: "spring", stiffness: 460, damping: 38 }}
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="hidden items-center border-l border-[#D4CFC3] pl-5 font-mono text-[9px] uppercase tracking-[0.12em] text-muted lg:flex">
          <span className="mr-2.5 inline-flex items-center gap-1.5 text-[#176A47]">
            <span className="h-1.5 w-1.5 bg-[#176A47]" />
            ONLINE
          </span>
          <span className="text-[#D4CFC3]">|</span>
          <span className="ml-2.5 text-ink">RF + DistilBERT · 94 Chunks</span>
        </div>

        <button
          className="my-auto grid h-9 w-9 place-items-center border border-[#111110] bg-[#FAF8F4] text-ink lg:hidden"
          onClick={() => setOpen((value) => !value)}
          aria-label="Toggle menu"
          aria-expanded={open}
        >
          {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16 }}
            className="border-t border-[#111110] bg-[#FAF8F4] px-4 py-3 lg:hidden"
            aria-label="Mobile navigation"
          >
            {NAV.map(({ to, num, label, legacy, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                aria-label={legacy}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  `flex items-center justify-between border-b border-[#D4CFC3] py-3 text-xs font-semibold uppercase tracking-[0.12em] last:border-b-0 ${
                    isActive ? "text-brand" : "text-secondary hover:text-ink"
                  }`
                }
              >
                <span>{label}</span>
                <span className="font-mono text-[10px]">{num}</span>
              </NavLink>
            ))}
            <div className="pt-3 font-mono text-[9px] uppercase tracking-[0.12em] text-muted">
              ENGINE ONLINE · RF + DISTILBERT · 94 RAG CHUNKS
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
};
