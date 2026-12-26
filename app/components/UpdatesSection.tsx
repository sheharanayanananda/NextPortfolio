import { ArrowUpRight } from "lucide-react";
import { HIRE_MAILTO_URL } from "../lib/email";

export default function UpdatesSection() {
  return (
    <section
      id="updates"
      className="pt-16 pb-8 md:pt-24 md:pb-12 space-y-12 scroll-mt-[69px] content-visibility-auto"
    >
      {/* Header */}
      <div className="flex flex-col items-center text-center max-w-3xl mx-auto">
        <h2 className="font-serif-anthropic text-3xl md:text-4xl font-normal text-[var(--text-charcoal)] leading-[1.1]">
          UPDATES
        </h2>
      </div>

      <div className="max-w-5xl mx-auto">
        {/* 3-Column Hairline Editorial Strip */}
        <div className="grid grid-cols-1 md:grid-cols-3 border-t border-b border-[var(--border-light)] divide-y md:divide-y-0 md:divide-x divide-[var(--border-light)]">
          {/* Item 1: Aristotle */}
          <div className="py-7 md:py-9 md:px-8 first:md:pl-0 last:md:pr-0 flex flex-col justify-between gap-6">
            <div className="space-y-2.5">
              <h3 className="font-serif-anthropic text-2xl font-normal text-[var(--text-charcoal)]">
                Aristotle
              </h3>
              <p className="font-serif-anthropic text-[15px] md:text-base text-[var(--text-charcoal)]/85 leading-relaxed">
                Released v1.0 for macOS, a native menu-bar symbol picker triggered with Option + Space, featuring Fuse-Swift fuzzy search across 122+ symbols and zero-clipboard Unicode insertion.
              </p>
            </div>
            <div className="font-mono-anthropic text-[11px] text-[var(--text-secondary)]/70">
              macOS &middot; SwiftUI &middot; v1.0 Released
            </div>
          </div>

          {/* Item 2: TAMK B.Eng */}
          <div className="py-7 md:py-9 md:px-8 first:md:pl-0 last:md:pr-0 flex flex-col justify-between gap-6">
            <div className="space-y-2.5">
              <h3 className="font-serif-anthropic text-2xl font-normal text-[var(--text-charcoal)]">
                TAMK B.Eng
              </h3>
              <p className="font-serif-anthropic text-[15px] md:text-base text-[var(--text-charcoal)]/85 leading-relaxed">
                Studying Software Engineering at TAMK in Tampere. Active member of{" "}
                <strong className="font-semibold text-[var(--text-charcoal)]">Source</strong> (TAMK SE Club) and{" "}
                <strong className="font-semibold text-[var(--text-charcoal)]">TIRO ry</strong> (Tampere Engineering Students Association).
              </p>
            </div>
            <div className="font-mono-anthropic text-[11px] text-[var(--text-secondary)]/70">
              Tampere, Finland &middot; 240 ECTS
            </div>
          </div>

          {/* Item 3: Finnish Fluency */}
          <div className="py-7 md:py-9 md:px-8 first:md:pl-0 last:md:pr-0 flex flex-col justify-between gap-6">
            <div className="space-y-2.5">
              <h3 className="font-serif-anthropic text-2xl font-normal text-[var(--text-charcoal)]">
                Finnish Fluency
              </h3>
              <p className="font-serif-anthropic text-[15px] md:text-base text-[var(--text-charcoal)]/85 leading-relaxed">
                Finished the Suomen kieli 1 course at TAMK and now preparing to take the YKI test in April, keeping up daily practice through Finnish YouTube and Duolingo.
              </p>
            </div>
            <div className="font-mono-anthropic text-[11px] text-[var(--text-secondary)]/70">
              Suomen kieli &middot; YKI Test in April
            </div>
          </div>
        </div>

        {/* Full-Width Warm Academia Availability Banner */}
        <div className="mt-8 md:mt-10 bg-[#f5e6ce]/40 border border-[var(--accent-rust)]/25 rounded-2xl px-6 py-7 md:px-10 md:py-8 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <h3 className="font-serif-anthropic text-2xl font-normal text-[var(--text-charcoal)] flex items-center gap-3">
              <span className="relative flex h-2 w-2 shrink-0">
                <span className="animate-blinker-glow absolute inline-flex h-full w-full rounded-full bg-[var(--accent-rust)] opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-[var(--accent-rust)]" />
              </span>
              <span>Available for Roles</span>
            </h3>
            <p className="font-serif-anthropic text-[15px] md:text-base text-[var(--text-charcoal)]/85 leading-relaxed">
              Actively seeking software engineering positions, internships, and contracts across full-stack web and mobile engineering (Flutter / Swift).
            </p>
          </div>

          <a
            href={HIRE_MAILTO_URL}
            data-contact-trigger="true"
            className="inline-flex items-center justify-center gap-2.5 bg-[var(--text-charcoal)] text-[var(--bg-warm)] hover:bg-[#141413]/90 px-6 py-3.5 rounded-xl font-sans-anthropic font-semibold text-xs uppercase tracking-[0.06em] whitespace-nowrap transition-all hover:scale-[1.02] active:scale-[0.98] shrink-0"
          >
            <span>Get in Touch</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </a>
        </div>
      </div>
    </section>
  );
}
