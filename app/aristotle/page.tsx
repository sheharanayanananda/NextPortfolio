"use client";

import { ArrowUpRight, Download, Github } from "lucide-react";
import Header from "../components/Header";
import Footer from "../components/Footer";
import AristotleConstellation from "../components/AristotleConstellation";
import AristotleMockupsSection from "../components/AristotleMockupsSection";

const FEATURES = [
  {
    index: "01",
    title: "Global Hotkey (Option + Space)",
    description:
      "Intercepts Option + Space anywhere on macOS via CGEventTap with automatic wake and session-change recovery, toggling the palette without stealing focus from your active app.",
  },
  {
    index: "02",
    title: "Ranked Fuzzy Search",
    description:
      "Typo-tolerant search powered by Fuse-Swift across 122 built-in Greek, Math, Relations, Logic, and Arrow symbols plus your own custom shortcuts, with case-aware priority scoring.",
  },
  {
    index: "03",
    title: "Zero-Clipboard Unicode Insertion",
    description:
      "Inserts symbols straight at your cursor via CGEventKeyboardSetUnicodeString so NSPasteboard stays untouched—plus an explicit one-click Copy button on every row.",
  },
  {
    index: "04",
    title: "Draggable & Snapping Panel",
    description:
      "Non-activating AppKit NSPanel with 1:1 screen-space dragging, magnetic snap guides to screen edges and centers, persistent window positioning, and Light/Dark/Tinted macOS support.",
  },
];

const STATS = [
  { value: "macOS", label: "Platform" },
  { value: "Swift", label: "Language" },
  { value: "AGPLv3", label: "License" },
];

export default function AristotlePage() {
  const scrollToIdentity = () => {
    const el = document.getElementById("aristotle-identity");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  return (
    <div className="min-h-screen overflow-x-clip flex flex-col font-sans-anthropic bg-[#faf9f5] text-[#141413] selection:bg-[#d97757]/25 selection:text-[#141413]">
      <Header />

      <main className="flex-1">
        {/* ─── HERO ─── */}
        <section className="relative min-h-[calc(100svh-69px)] flex flex-col justify-between px-4 sm:px-6 md:px-10 lg:px-16 xl:px-24 2xl:px-32 pt-5 pb-7 sm:pt-7 sm:pb-9 overflow-hidden">
          <AristotleConstellation />

          {/* Soft localized left-side readability backdrop (keeps center & right wide open for 3-body orbits) */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_75%_50%_at_50%_48%,rgba(250,249,245,0.88)_0%,rgba(250,249,245,0)_75%)] md:bg-[radial-gradient(ellipse_42%_60%_at_18%_50%,rgba(250,249,245,0.92)_0%,rgba(250,249,245,0.65)_48%,rgba(250,249,245,0)_80%)] z-[1]"
          />

          <div aria-hidden="true" className="h-2 sm:h-4" />

          {/* Left-Aligned Editorial Wordmark & CTAs on md+ (leaves center open for 3-Body Problem) */}
          <div className="relative z-10 flex-1 flex flex-col items-center md:items-start justify-center text-center md:text-left py-8 sm:py-12 gap-6 sm:gap-7 md:max-w-md">
            <div className="space-y-4 sm:space-y-5">
              <h1
                className="animate-hero-rise font-serif-anthropic font-normal leading-[0.9] tracking-[-0.035em] text-[var(--text-charcoal)] select-none"
                style={{ fontSize: "clamp(3.25rem, 7vw, 5.75rem)" }}
              >
                Aristotle
              </h1>

              <div className="animate-hero-rise-delay-1 flex flex-col items-center md:items-start gap-3">
                <div className="w-8 h-px bg-[#d97757]/50" />
                <p
                  className="font-serif-anthropic font-normal text-[var(--text-charcoal)]/70 leading-[1.45] max-w-sm mx-auto md:mx-0"
                  style={{ fontSize: "clamp(1.0625rem, 1.65vw, 1.35rem)" }}
                >
                  Write beyond the ordinary.
                </p>
              </div>
            </div>

            {/* CTAs */}
            <div className="animate-hero-rise-delay-2 w-full max-w-xs sm:max-w-none sm:w-auto flex flex-col sm:flex-row items-stretch sm:items-center justify-center md:justify-start gap-3 pt-1">
              <a
                href="https://github.com/sheharanayanananda/Aristotle/releases/tag/v1.0"
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center justify-center gap-2 min-w-[168px] px-5 py-2.5 font-sans-anthropic font-semibold text-xs tracking-[0.05em] uppercase transition-all duration-300 rounded-xl border hover:-translate-y-0.5 bg-[#d97757] text-[#faf9f5] border-transparent hover:bg-[#c6613f] shadow-[0_6px_20px_rgba(217,119,87,0.22)]"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Download v1.0</span>
                <ArrowUpRight className="w-3.5 h-3.5 opacity-70 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
              <a
                href="https://github.com/sheharanayanananda/Aristotle"
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center justify-center gap-2 min-w-[168px] px-5 py-2.5 font-sans-anthropic font-semibold text-xs tracking-[0.05em] uppercase transition-all duration-300 rounded-xl border hover:-translate-y-0.5 bg-[#faf9f5]/85 text-[#141413] border-[#141413]/25 hover:border-[#141413] hover:bg-[#141413] hover:text-[#faf9f5]"
              >
                <Github className="w-3.5 h-3.5" />
                <span>View on GitHub</span>
                <ArrowUpRight className="w-3.5 h-3.5 opacity-70 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            </div>
          </div>

          {/* Functional Scroll Cue */}
          <div className="relative z-10 flex justify-center pt-2">
            <button
              type="button"
              onClick={scrollToIdentity}
              aria-label="Scroll to Aristotle details"
              className="group inline-flex flex-col items-center gap-2 text-[var(--text-charcoal)]/50 hover:text-[var(--text-charcoal)] transition-colors duration-300 cursor-pointer focus:outline-none"
            >
              <div className="relative w-px h-7 sm:h-9 bg-[var(--text-charcoal)]/20 overflow-hidden">
                <div className="animate-scroll-line w-full h-1/2 bg-[#d97757]" />
              </div>
              <span className="font-mono-anthropic text-[9px] tracking-[0.22em] uppercase">
                Explore
              </span>
            </button>
          </div>
        </section>

        {/* ─── PRODUCT IDENTITY ─── */}
        <section
          id="aristotle-identity"
          className="scroll-mt-[69px] px-4 sm:px-6 md:px-10 lg:px-16 xl:px-24 2xl:px-32 py-14 sm:py-20 lg:py-28 bg-[#f5e6ce]/40"
        >
          <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10 sm:gap-16 lg:gap-24 items-center">
            {/* Left Visual: Brand Emblem */}
            <div className="relative w-full max-w-[340px] mx-auto lg:mx-0 aspect-square flex items-center justify-center">
              <img
                src="/aristotle_logo_light.webp"
                alt="Aristotle Brand Logo"
                width={350}
                height={350}
                className="w-[240px] h-[240px] sm:w-[290px] sm:h-[290px] lg:w-[320px] lg:h-[320px] object-contain drop-shadow-[0_18px_40px_rgba(20,20,19,0.14)] select-none"
                draggable={false}
              />
            </div>

            {/* Right: Identity & Stats */}
            <div className="space-y-10">
              <div className="space-y-4">
                <h2 className="font-serif-anthropic text-4xl lg:text-5xl font-normal text-[var(--text-charcoal)] leading-[1.1]">
                  Aristotle v1.0
                </h2>
                <p className="font-serif-anthropic text-lg font-normal text-[var(--text-charcoal)] opacity-75 leading-[1.7]">
                  A fast, native macOS menu-bar symbol picker built for mathematicians, engineers, and technical writers. Hit Option + Space in any app to fuzzy-search 122+ Greek, math, and logic symbols with Fuse-Swift and insert Unicode directly at your cursor without touching your clipboard.
                </p>
              </div>

              <div className="border-t border-[#d97757]/25" />

              <div className="grid grid-cols-3 gap-3 sm:gap-6">
                {STATS.map((stat) => (
                  <div key={stat.label} className="space-y-1.5 min-w-0">
                    <div className="font-serif-anthropic text-base sm:text-xl lg:text-2xl font-normal text-[var(--text-charcoal)] whitespace-nowrap leading-tight">
                      {stat.value}
                    </div>
                    <div className="font-mono-anthropic text-[9px] sm:text-[10px] tracking-[0.12em] sm:tracking-[0.16em] uppercase text-[var(--text-charcoal)] opacity-70">
                      {stat.label}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ─── MACOS INTERFACE SHOWCASE ─── */}
        <AristotleMockupsSection />

        {/* ─── FEATURES ─── */}
        <section className="px-4 sm:px-6 md:px-10 lg:px-16 xl:px-24 2xl:px-32 py-14 sm:py-20 lg:py-28 bg-[#faf9f5]">
          <div className="max-w-5xl mx-auto space-y-10 sm:space-y-16">
            <div>
              <h2 className="font-serif-anthropic text-3xl lg:text-4xl font-normal text-[var(--text-charcoal)] leading-[1.15]">
                Built for speed.
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-0">
              {FEATURES.map((feature, i) => (
                <div
                  key={feature.index}
                  className={`py-6 sm:py-8 pr-0 md:pr-12 border-t border-[#d97757]/20 ${
                    i % 2 === 1 ? "md:border-l md:border-[#d97757]/20 md:pl-12" : ""
                  }`}
                >
                  <div className="space-y-3">
                    <h3 className="font-serif-anthropic text-xl font-normal text-[var(--text-charcoal)]">
                      {feature.title}
                    </h3>
                    <p className="font-serif-anthropic text-base text-[var(--text-charcoal)] opacity-75 leading-[1.7]">
                      {feature.description}
                    </p>
                  </div>
                </div>
              ))}
              <div className="col-span-1 md:col-span-2 border-t border-[#d97757]/20" />
            </div>
          </div>
        </section>

        {/* ─── PULL QUOTE / ARCHITECTURE STRIP ─── */}
        <section className="px-4 sm:px-6 md:px-10 lg:px-16 xl:px-24 2xl:px-32 py-14 sm:py-20 lg:py-28 border-y bg-[#f5e6ce]/60 border-[#d97757]/25">
          <div className="max-w-3xl mx-auto space-y-8">
            <blockquote
              className="font-serif-anthropic font-normal text-[var(--text-charcoal)] leading-[1.2]"
              style={{ fontSize: "clamp(1.5rem, 3.5vw, 2.5rem)" }}
            >
              &ldquo;Summon Greek letters, calculus operators, and logic symbols anywhere on macOS with Option + Space—without losing focus or overwriting your clipboard.&rdquo;
            </blockquote>
            <div className="border-t pt-6 border-[#d97757]/25">
              <div className="font-mono-anthropic text-[10px] tracking-[0.18em] uppercase text-[var(--text-charcoal)] leading-relaxed break-words">
                Swift · SwiftUI · AppKit (NSPanel) · CGEventTap · Fuse-Swift · Accessibility API
              </div>
            </div>
          </div>
        </section>

        {/* ─── DARK CTA STRIP ─── */}
        <section
          className="px-4 sm:px-6 md:px-10 lg:px-16 xl:px-24 2xl:px-32 py-14 sm:py-20 lg:py-28"
          style={{ backgroundColor: "#141413" }}
        >
          <div className="max-w-6xl mx-auto flex flex-col lg:flex-row items-start lg:items-center justify-between gap-10">
            <div className="space-y-3 max-w-lg">
              <h2 className="font-serif-anthropic text-3xl lg:text-4xl font-normal leading-[1.15] text-[#faf9f5]">
                Built for macOS.
              </h2>
              <p className="font-serif-anthropic text-base leading-[1.7] text-[#faf9f5]/75">
                Aristotle v1.0 is free, open-source software under AGPLv3. Download the universal .dmg release or inspect the Swift source on GitHub. (Unnotarized build: right-click Aristotle.app → Open on first launch.)
              </p>
            </div>

            <div className="w-full lg:w-auto flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 sm:gap-4 lg:justify-end">
              <a
                href="https://github.com/sheharanayanananda/Aristotle/releases/tag/v1.0"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center whitespace-nowrap gap-2 px-8 py-3 font-sans-anthropic font-semibold text-xs tracking-[0.05em] uppercase transition-colors rounded-xl bg-[#d97757] hover:bg-[#c6613f] text-[#faf9f5]"
              >
                <Download className="w-3.5 h-3.5" />
                Download v1.0
              </a>
              <a
                href="https://github.com/sheharanayanananda/Aristotle"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center whitespace-nowrap gap-2 px-8 py-3 font-sans-anthropic font-semibold text-xs tracking-[0.05em] uppercase transition-colors rounded-xl border border-white/20 hover:border-white/40 text-[#faf9f5]"
              >
                <Github className="w-3.5 h-3.5" />
                View Source
              </a>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
