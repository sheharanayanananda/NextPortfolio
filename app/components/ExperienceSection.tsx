"use client";

import { useState } from "react";
import { Plus, ArrowUpRight } from "lucide-react";

interface Engagement {
  name: string;
  badge?: string;
  bullets: string[];
  stack: string;
}

interface ExperienceEntry {
  id: string;
  period: string;
  isCurrent?: boolean;
  organization: string;
  role: string;
  location: string;
  summary: string;
  engagements?: Engagement[];
  bullets?: string[];
  stack?: string;
  quote?: {
    text: string;
    author: string;
  };
  verifiedUrl?: string;
  verifiedLabel?: string;
}

const EXPERIENCE_ENTRIES: ExperienceEntry[] = [
  {
    id: "unify",
    period: "01/2026 \u2014 Present",
    isCurrent: true,
    organization: "Freelance & Contract Based",
    role: "Software Engineer",
    location: "Remote",
    summary:
      "Full-stack mobile, web, and real-time backend engineering for international contract clients.",
    engagements: [
      {
        name: "UNiFY",
        badge: "Completed Contract \u00b7 USA",
        bullets: [
          "Stabilized cross-platform sports fan platform (Flutter & Python/Flask) for NBA, WNBA, NFL, and NCAA communities to production reliability.",
          "Architected low-latency WebSocket scoreboards and chatrooms for thousands of concurrent fans, plus live media streaming and Stripe NFC Baller Band payments on AWS, Redis, and PostgreSQL.",
        ],
        stack:
          "Flutter \u00b7 Dart \u00b7 Python / Flask \u00b7 WebSockets \u00b7 PostgreSQL \u00b7 Redis \u00b7 AWS \u00b7 Stripe \u00b7 NFC",
      },
    ],
  },
  {
    id: "dayz",
    period: "05/2025 \u2014 06/2026",
    organization: "DayZ Solutions (Pvt.) Ltd.",
    role: "Associate Software Engineer",
    location: "Nittambuwa, Sri Lanka",
    summary:
      "Led enterprise ERP inventory sync across 50,000+ SKUs, Flutter field-service mobile architecture, and Next.js B2B commerce.",
    engagements: [
      {
        name: "Deurbeslag Gigant",
        badge: "Primary Responsibility",
        bullets: [
          "Architected centralized Laravel ERP inventory and order management with service/repository layers, syncing 50,000+ products in real time across 6+ WooCommerce stores and Bol.com without overselling.",
          "Integrated sub-50ms Meilisearch indexing and automated GLS/DHL warehouse label and Dropbox print fulfillment pipelines.",
        ],
        stack:
          "Laravel \u00b7 PHP \u00b7 Livewire \u00b7 MySQL \u00b7 Meilisearch \u00b7 Bol.com API \u00b7 WooCommerce REST \u00b7 GLS / DHL",
      },
      {
        name: "ECore",
        badge: "Lead Mobile Engineer",
        bullets: [
          "Spearheaded Flutter/Dart Field Service Management (FSM) mobile architecture from scratch alongside the Laravel web ERP team, powering real-time REST/WebSocket vehicle tracking and pump dispatching for BetonStorten.nl.",
          "Contributed order processing optimizations, database query tuning, and Livewire 3 UI modernization to the core web ERP.",
        ],
        stack:
          "Flutter \u00b7 Dart \u00b7 Laravel \u00b7 Livewire 3 \u00b7 MySQL \u00b7 WebSockets \u00b7 REST APIs",
      },
      {
        name: "BusinessLabels.nl",
        badge: "Full-Stack Rebuild",
        bullets: [
          "Rebuilt B2B e-commerce frontend in Next.js, React, and Tailwind CSS for 50,000+ catalog variations integrated with Laravel REST APIs, and executed Linux/PM2 production server migration.",
        ],
        stack:
          "Next.js \u00b7 React \u00b7 Tailwind CSS \u00b7 Radix UI \u00b7 Laravel REST API \u00b7 Node.js \u00b7 PM2",
      },
    ],
    quote: {
      text: "What stood out to me was how much ownership he took of the problems he ran into; he didn\u2019t just patch things, he understood why they were breaking and fixed them properly.",
      author: "Harshana Nishshanka \u00b7 Director, DayZ Solutions (Pvt.) Ltd.",
    },
    verifiedUrl:
      "https://drive.google.com/drive/folders/1_R_Bae1sv5ZdoUmhsp2VRwUX7XDQ-EXd?usp=sharing",
    verifiedLabel: "View Verified Employment Documents",
  },
  {
    id: "freelance-early",
    period: "08/2022 \u2014 06/2025",
    organization: "Freelance & Client Projects",
    role: "Software Developer (Freelance)",
    location: "Remote / Sri Lanka",
    summary:
      "Full-stack Laravel commercial web portals and C#/.NET retail & pharmacy systems with live SQL sync.",
    bullets: [
      "Delivered custom PHP/Laravel and MySQL web applications with administrative portals and order workflows for commercial clients.",
      "Engineered C# / .NET desktop systems for pharmacy management and dual-terminal supermarket retail with live SQL Server synchronization.",
    ],
    stack:
      "PHP \u00b7 Laravel \u00b7 MySQL \u00b7 JavaScript \u00b7 Tailwind CSS \u00b7 C# \u00b7 .NET Framework \u00b7 SQL Server",
  },
];

export default function ExperienceSection() {
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  const toggleRow = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section
      id="experience"
      className="py-16 md:py-0 md:pt-24 space-y-12 scroll-mt-[69px] content-visibility-auto"
    >
      {/* Header */}
      <div className="flex flex-col items-center text-center max-w-3xl mx-auto">
        <h2 className="font-serif-anthropic text-3xl md:text-4xl font-normal text-[var(--text-charcoal)] leading-[1.1]">
          EXPERIENCE
        </h2>
      </div>

      {/* Editorial Hairline Ledger */}
      <div className="max-w-5xl mx-auto border-b border-[var(--border-light)]">
        {EXPERIENCE_ENTRIES.map((entry) => {
          const isOpen = !!expandedIds[entry.id];

          return (
            <div key={entry.id} className="border-t border-[var(--border-light)]">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => toggleRow(entry.id)}
                className="w-full text-left py-6 md:py-7 grid grid-cols-1 md:grid-cols-[170px_1fr_auto] gap-3 md:gap-8 items-start group cursor-pointer"
              >
                {/* Left: Period */}
                <div className="font-mono-anthropic text-xs text-[var(--text-secondary)] font-medium pt-1.5 flex items-center gap-2.5 whitespace-nowrap">
                  {entry.isCurrent && (
                    <span className="relative flex h-2 w-2 shrink-0">
                      <span className="animate-blinker-glow absolute inline-flex h-full w-full rounded-full bg-[var(--accent-rust)] opacity-75" />
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-[var(--accent-rust)]" />
                    </span>
                  )}
                  <span>{entry.period}</span>
                </div>

                {/* Center: Organization, Role & 1-line summary */}
                <div className="min-w-0">
                  <div
                    className={`font-mono-anthropic text-[11px] uppercase tracking-[0.14em] font-semibold ${
                      entry.isCurrent
                        ? "text-[var(--accent-rust)]"
                        : "text-[var(--text-secondary)]"
                    }`}
                  >
                    {entry.organization}
                  </div>
                  <h3 className="font-serif-anthropic text-xl md:text-2xl font-normal text-[var(--text-charcoal)] group-hover:text-[var(--accent-rust)] transition-colors mt-0.5">
                    {entry.role}
                  </h3>
                  <p className="font-serif-anthropic text-[15px] md:text-base text-[var(--text-secondary)] leading-relaxed mt-1.5">
                    {entry.summary}
                  </p>
                </div>

                {/* Right: Location & Toggle */}
                <div className="flex items-center justify-between md:justify-end gap-4 pt-1">
                  <span className="font-mono-anthropic text-[11px] uppercase tracking-[0.12em] text-[var(--text-secondary)]/75 whitespace-nowrap">
                    {entry.location}
                  </span>
                  <Plus
                    className={`w-4 h-4 shrink-0 transition-transform duration-300 ${
                      isOpen
                        ? "rotate-45 text-[var(--accent-rust)]"
                        : "text-[var(--text-secondary)] group-hover:text-[var(--text-charcoal)]"
                    }`}
                  />
                </div>
              </button>

              {/* Sibling Expanded Drawer */}
              <div
                className={`grid transition-[grid-template-rows,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  isOpen
                    ? "grid-rows-[1fr] opacity-100"
                    : "grid-rows-[0fr] opacity-0 pointer-events-none"
                }`}
              >
                <div className="overflow-hidden">
                  <div className="pb-8 md:pl-[202px] md:pr-8 space-y-6">
                    {entry.engagements &&
                      entry.engagements.map((eng, idx) => (
                        <div
                          key={eng.name}
                          className={
                            idx > 0
                              ? "border-t border-[var(--border-light)]/50 pt-4 space-y-2.5"
                              : "space-y-2.5"
                          }
                        >
                          <div className="flex items-center gap-2.5 flex-wrap">
                            <span className="font-sans-anthropic text-xs uppercase tracking-wider text-[var(--text-charcoal)] font-bold">
                              {eng.name}
                            </span>
                            {eng.badge && (
                              <span className="font-mono-anthropic text-[10px] px-2 py-0.5 rounded bg-[var(--accent-rust)]/10 text-[var(--accent-rust)] font-semibold uppercase tracking-wide">
                                {eng.badge}
                              </span>
                            )}
                          </div>
                          <ul className="space-y-2 text-sm md:text-[15px] font-serif-anthropic text-[var(--text-charcoal)]/90 leading-relaxed list-none">
                            {eng.bullets.map((bullet, bIdx) => (
                              <li key={bIdx} className="flex gap-2.5 items-start">
                                <span className="text-[var(--accent-rust)] mt-1 font-bold select-none text-[10px]">
                                  &middot;
                                </span>
                                <span>{bullet}</span>
                              </li>
                            ))}
                          </ul>
                          <div className="font-mono-anthropic text-[11px] text-[var(--text-secondary)]/70 pt-0.5">
                            {eng.stack}
                          </div>
                        </div>
                      ))}

                    {entry.bullets && (
                      <div className="space-y-2.5">
                        <ul className="space-y-2 text-sm md:text-[15px] font-serif-anthropic text-[var(--text-charcoal)]/90 leading-relaxed list-none">
                          {entry.bullets.map((bullet, bIdx) => (
                            <li key={bIdx} className="flex gap-2.5 items-start">
                              <span className="text-[var(--accent-rust)] mt-1 font-bold select-none text-[10px]">
                                &middot;
                              </span>
                              <span>{bullet}</span>
                            </li>
                          ))}
                        </ul>
                        {entry.stack && (
                          <div className="font-mono-anthropic text-[11px] text-[var(--text-secondary)]/70 pt-0.5">
                            {entry.stack}
                          </div>
                        )}
                      </div>
                    )}

                    {entry.quote && (
                      <div className="pt-4 border-t border-[var(--border-light)]/60">
                        <blockquote className="font-serif-anthropic text-sm italic text-[var(--text-charcoal)]/85 border-l-2 border-[var(--accent-rust)] pl-4 py-0.5 leading-relaxed">
                          &ldquo;{entry.quote.text}&rdquo;
                        </blockquote>
                        <p className="font-mono-anthropic text-[11px] text-[var(--text-secondary)]/80 mt-1.5 pl-4">
                          {entry.quote.author}
                        </p>
                      </div>
                    )}

                    {entry.verifiedUrl && entry.verifiedLabel && (
                      <div className="pt-1">
                        <a
                          href={entry.verifiedUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 font-mono-anthropic text-xs text-[var(--accent-rust)] hover:underline"
                        >
                          <span>{entry.verifiedLabel}</span>
                          <ArrowUpRight className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
