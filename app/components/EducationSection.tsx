"use client";

import { useState } from "react";
import { Plus, ArrowUpRight } from "lucide-react";

interface DegreeEntry {
  id: string;
  period: string;
  isCurrent?: boolean;
  institution: string;
  degree: string;
  location: string;
  summary: string;
  meta: string;
  description: string;
  focus: string;
  verifiedUrl?: string;
}

interface CertificationEntry {
  title: string;
  subtitle: string;
  meta: string;
  period: string;
  verifiedUrl?: string;
}

const PRIMARY_DEGREES: DegreeEntry[] = [
  {
    id: "tamk",
    period: "08/2026 \u2013 Present",
    isCurrent: true,
    institution: "Tampere University of Applied Sciences (TAMK)",
    degree: "Bachelor of Engineering in Software Engineering",
    location: "Tampere, Finland",
    summary:
      "240-ECTS engineering degree covering software architecture, cloud systems, and applied ML; active in Source & TIRO ry.",
    meta: "240 ECTS \u00b7 EQF Level 6 \u00b7 Undergraduate Degree",
    description:
      "Professional engineering degree programme in Tampere spanning full-stack software architecture, core systems languages (C++, Java, TypeScript), cloud infrastructure, cybersecurity, data analytics, and applied machine learning. Active member of Source (TAMK Software Engineering Student Club) and TIRO ry (Tampere Engineering Students Association).",
    focus:
      "Software Architecture \u00b7 C++ \u00b7 Java \u00b7 TypeScript \u00b7 Cloud Systems \u00b7 Cybersecurity \u00b7 Machine Learning",
  },
  {
    id: "hnd",
    period: "02/2023 \u2013 02/2025",
    institution: "ESOFT Metro Campus",
    degree: "Pearson BTEC Level 5 HND in Software Engineering",
    location: "Gampaha, Sri Lanka",
    summary:
      "240-credit UK Higher National Diploma (Merit) with Distinctions in UX/UI Design and Web Development.",
    meta: "Grade: Merit \u00b7 240 Credits \u00b7 UK RQF Level 5 \u00b7 QN: 603/7596/6 \u00b7 Reg: RG 10904",
    description:
      "Accredited by Pearson Education Ltd. Earned top Distinctions in User Experience & Interface Design and Website Design & Development, alongside Merits in Software Development Lifecycles, Discrete Mathematics, Security, and Applied Programming Principles.",
    focus:
      "UX/UI Design (Distinction) \u00b7 Web Design & Dev (Distinction) \u00b7 Data Structures & Algorithms \u00b7 Systems Analysis \u00b7 Database Design",
    verifiedUrl:
      "https://drive.google.com/file/d/1ZAwjdSv9AWJQyzqDpoZVj3GTZ6dKqwZH/view?usp=drive_link",
  },
];

const CERTIFICATIONS: CertificationEntry[] = [
  {
    title: "IELTS Academic Test",
    subtitle: "IDP IELTS \u00b7 Overall Band 6.5 (CEFR B2)",
    meta: "L 7.5 \u00b7 R 7.0 \u00b7 W 6.0 \u00b7 S 5.5",
    period: "01/2026",
    verifiedUrl:
      "https://drive.google.com/file/d/1XM_8RdzOWwmVWNchACXFMif_yIwyoNrp/view?usp=sharing",
  },
  {
    title: "Pearson Assured Diploma in IT",
    subtitle: "ESOFT Metro Campus \u00b7 Merit (1,200 Guided Hours)",
    meta: "Python \u00b7 SQL \u00b7 C# \u00b7 Networks & Hardware (Distinction)",
    period: "2022 \u2013 2024",
    verifiedUrl:
      "https://drive.google.com/file/d/14Mx1xfqCYiUH9z-i7SSDEb7MTd1bbPKd/view?usp=drive_link",
  },
  {
    title: "Diploma in English",
    subtitle: "ESOFT Metro Campus",
    meta: "Business & Technical Communication \u00b7 15 Units",
    period: "2022 \u2013 2023",
    verifiedUrl:
      "https://drive.google.com/file/d/1cZVGt-vtf_1HPxMUTHoK-ZtRUtLXxY5J/view?usp=sharing",
  },
  {
    title: "G.C.E. Ordinary Level",
    subtitle: "Henegama Central College",
    meta: "Distinctions (A) in ICT & English",
    period: "05/2022",
  },
];

export default function EducationSection() {
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

  const toggleRow = (id: string) => {
    setExpandedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <section
      id="education"
      className="py-16 md:py-0 md:pt-24 space-y-12 scroll-mt-[69px] content-visibility-auto"
    >
      {/* Header */}
      <div className="flex flex-col items-center text-center max-w-3xl mx-auto">
        <h2 className="font-serif-anthropic text-3xl md:text-4xl font-normal text-[var(--text-charcoal)] leading-[1.1]">
          EDUCATION
        </h2>
      </div>

      {/* Tier 1: Primary Degrees Ledger */}
      <div className="max-w-5xl mx-auto border-b border-[var(--border-light)]">
        {PRIMARY_DEGREES.map((deg) => {
          const isOpen = !!expandedIds[deg.id];

          return (
            <div key={deg.id} className="border-t border-[var(--border-light)]">
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => toggleRow(deg.id)}
                className="w-full text-left py-6 md:py-7 grid grid-cols-1 md:grid-cols-[170px_1fr_auto] gap-3 md:gap-8 items-start group cursor-pointer"
              >
                {/* Left: Period */}
                <div className="font-mono-anthropic text-xs text-[var(--text-secondary)] font-medium pt-1.5 flex items-center gap-2.5 whitespace-nowrap">
                  {deg.isCurrent && (
                    <span className="relative flex h-2 w-2 shrink-0">
                      <span className="animate-blinker-glow absolute inline-flex h-full w-full rounded-full bg-[var(--accent-rust)] opacity-75" />
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-[var(--accent-rust)]" />
                    </span>
                  )}
                  <span>{deg.period}</span>
                </div>

                {/* Center: Institution, Degree & 1-line summary */}
                <div className="min-w-0">
                  <div
                    className={`font-mono-anthropic text-[11px] uppercase tracking-[0.14em] font-semibold ${
                      deg.isCurrent
                        ? "text-[var(--accent-rust)]"
                        : "text-[var(--text-secondary)]"
                    }`}
                  >
                    {deg.institution}
                  </div>
                  <h3 className="font-serif-anthropic text-xl md:text-2xl font-normal text-[var(--text-charcoal)] group-hover:text-[var(--accent-rust)] transition-colors mt-0.5">
                    {deg.degree}
                  </h3>
                  <p className="font-serif-anthropic text-[15px] md:text-base text-[var(--text-secondary)] leading-relaxed mt-1.5">
                    {deg.summary}
                  </p>
                </div>

                {/* Right: Location & Toggle */}
                <div className="flex items-center justify-between md:justify-end gap-4 pt-1">
                  <span className="font-mono-anthropic text-[11px] uppercase tracking-[0.12em] text-[var(--text-secondary)]/75 whitespace-nowrap">
                    {deg.location}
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
                  <div className="pb-8 md:pl-[202px] md:pr-8 space-y-3">
                    <div className="font-mono-anthropic text-[11px] uppercase tracking-wider text-[var(--accent-rust)] font-semibold">
                      {deg.meta}
                    </div>
                    <p className="font-serif-anthropic text-sm md:text-[15px] text-[var(--text-charcoal)]/90 leading-relaxed">
                      {deg.description}
                    </p>
                    <div className="font-mono-anthropic text-[11px] text-[var(--text-secondary)]/70">
                      {deg.focus}
                    </div>
                    {deg.verifiedUrl && (
                      <div className="pt-1">
                        <a
                          href={deg.verifiedUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 font-mono-anthropic text-xs text-[var(--accent-rust)] hover:underline"
                        >
                          <span>View Verified Certificate</span>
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

      {/* Tier 2: Certifications & Foundations */}
      <div className="max-w-5xl mx-auto pt-6 space-y-4">
        <h3 className="font-mono-anthropic text-[11px] uppercase tracking-[0.16em] text-[var(--text-secondary)] font-semibold">
          Certifications &amp; Foundations
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-x-12 border-b border-[var(--border-light)]/70">
          {CERTIFICATIONS.map((cert) => (
            <div
              key={cert.title}
              className="py-4 border-t border-[var(--border-light)]/70 flex items-start justify-between gap-4"
            >
              <div className="min-w-0">
                <div className="font-serif-anthropic text-lg text-[var(--text-charcoal)] leading-snug">
                  {cert.title}
                </div>
                <div className="font-sans-anthropic text-xs text-[var(--text-secondary)] mt-0.5 leading-relaxed">
                  {cert.subtitle}
                </div>
                <div className="font-mono-anthropic text-[11px] text-[var(--text-secondary)]/70 mt-1">
                  {cert.meta}
                </div>
              </div>

              <div className="flex flex-col items-end shrink-0 text-right pt-0.5">
                <span className="font-mono-anthropic text-[11px] text-[var(--text-secondary)] whitespace-nowrap">
                  {cert.period}
                </span>
                {cert.verifiedUrl && (
                  <a
                    href={cert.verifiedUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-mono-anthropic text-[11px] text-[var(--accent-rust)] hover:underline mt-1.5"
                  >
                    <span>Verified</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
