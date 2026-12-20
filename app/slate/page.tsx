"use client";

import { useEffect, useState, useRef } from "react";
import { Github, ArrowUpRight } from "lucide-react";
import Footer from "../components/Footer";
import Header from "../components/Header";
import SlateHeroCanvas from "../components/SlateHeroCanvas";
import SlateMockupsSection from "../components/SlateMockupsSection";

export default function SlatePage() {
  const [mounted, setMounted] = useState(false);
  const [activeVersion, setActiveVersion] = useState<"origin" | "genesis">("genesis");
  const [prevVersion, setPrevVersion] = useState<"origin" | "genesis">("genesis");
  const [animDir, setAnimDir] = useState<"right" | "left">("right");
  const featureRef = useRef<HTMLDivElement>(null);
  const switcherContainerRef = useRef<HTMLDivElement>(null);
  const [activeRect, setActiveRect] = useState({ left: 0, width: 0 });

  useEffect(() => {
    setMounted(true);
    const params = new URLSearchParams(window.location.search);
    const v = params.get("v");
    if (v === "origin") {
      setActiveVersion("origin");
      setPrevVersion("origin");
    } else if (v === "genesis" || v === "agentic") {
      setActiveVersion("genesis");
      setPrevVersion("genesis");
    }
  }, []);

  useEffect(() => {
    const updatePill = () => {
      if (mounted && switcherContainerRef.current) {
        const activeEl = switcherContainerRef.current.querySelector('[data-active="true"]') as HTMLElement;
        if (activeEl) {
          setActiveRect({
            left: activeEl.offsetLeft,
            width: activeEl.offsetWidth,
          });
        }
      }
    };

    updatePill();
    window.addEventListener("resize", updatePill);
    return () => window.removeEventListener("resize", updatePill);
  }, [activeVersion, mounted]);

  const switchVersion = (v: "origin" | "genesis") => {
    if (v === activeVersion) return;
    setAnimDir(v === "origin" ? "right" : "left");
    setPrevVersion(activeVersion);
    setActiveVersion(v);
  };

  const scrollToIdentity = () => {
    const el = document.getElementById("slate-identity");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const genesisFeatures = [
    {
      index: "01",
      title: "Hybrid Block Canvas & Special Blocks",
      description:
        "Clean separation between natural writing in NativeTextView and isolated visual cards for code blocks with syntax highlighting & diffs, multi-column tables, offline KaTeX equations, and GitHub-style alerts with proxy backspace deletion.",
    },
    {
      index: "02",
      title: "Three Tuned Model Tiers",
      description:
        "Token-by-token async streaming powered by cloud models from Ollama. Three specialized tiers: Slate Flash (8K context, 0.25 temp) for quick tasks, Slate Creative (16K context, 0.85 temp) for brainstorming, and Slate Pro (32K context, 0.15 temp) for deep reasoning.",
    },
    {
      index: "03",
      title: "One-Tap \"Turn Chat into Notes\"",
      description:
        "Converts any AI assistant response into a clean, permanent note with one tap. Strips conversational noise, enforces emoji-free titles (max 3 words), links persistent slateNoteId tracking, and pulses the Home tab with an unread badge.",
    },
    {
      index: "04",
      title: "Zero-Dependency Ingestion & Offline KaTeX",
      description:
        "Built strictly with native Apple frameworks and zero external packages. Hand-rolled pure-Swift binary ZIP decompression (COMPRESSION_ZLIB) and SAX XML parsing for PDF, DOCX, and XLSX files, paired with bundled offline KaTeX math rendering.",
    },
  ];

  const originFeatures = [
    {
      index: "01",
      title: "Bidirectional Editor & Checkboxes",
      description:
        "Custom UITextView wrapper with a bidirectional NSAttributedString serializer. Interactive SF Symbol checkboxes with surgical hit-testing to check and uncheck items directly in the text view.",
    },
    {
      index: "02",
      title: "Smart Lens Visual AI",
      description:
        "Point your camera at paper notes, whiteboards, or receipts. VisionKit document scanning with automatic perspective correction, on-device OCR, and scene classification to create structured notes.",
    },
    {
      index: "03",
      title: "AI Note Organizer & Typewriter Streaming",
      description:
        "One-tap AI restructuring that analyzes raw drafts, cleans up syntax, removes duplicates, and organizes thoughts into structured outlines with a live typewriter effect and soft haptic feedback.",
    },
    {
      index: "04",
      title: "Local-First SwiftData & Native Export",
      description:
        "Complete offline note persistence using SwiftData with zero cloud lock-in. Native multi-format export generating A4 PDFs via PDFKit, formatted Rich Text (RTF), or plain text with swift swipe actions.",
    },
  ];

  const currentFeatures = activeVersion === "genesis" ? genesisFeatures : originFeatures;

  const genesisStats = [
    { value: "iOS 26+", label: "Platform" },
    { value: "Swift", label: "Language" },
    { value: "Apache 2.0", label: "License" },
  ];

  const originStats = [
    { value: "iOS 26+", label: "Platform" },
    { value: "Swift", label: "Language" },
    { value: "Apache 2.0", label: "License" },
  ];

  const currentStats = activeVersion === "genesis" ? genesisStats : originStats;

  const genesisPullQuote =
    "Notes shouldn't require manual formatting or complex syntax. Brainstorm with cloud AI, extract structured notes with a tap, and write on a distraction-free canvas.";
  const originPullQuote =
    "A local-first, distraction-free native writing environment where your thoughts are encrypted, private, and entirely yours.";

  const genesisTechStack = "Swift · SwiftUI · SwiftData · UIKit · WebKit (KaTeX) · VisionKit · Compression · PDFKit · Security";
  const originTechStack = "Swift · SwiftUI · SwiftData · VisionKit · PDFKit · Apple Security";

  const isGenesis = activeVersion === "genesis";

  return (
    <div
      className="min-h-screen overflow-x-clip flex flex-col font-sans-anthropic bg-[#faf9f5] text-[#141413] selection:bg-[#d97757]/25 selection:text-[#141413]"
    >
      <Header />

      <main className="flex-1">

        {/* ─── HERO ─── */}
        <section className="relative min-h-[calc(100svh-69px)] flex flex-col justify-between px-4 sm:px-6 md:px-10 lg:px-16 xl:px-24 2xl:px-32 pt-5 pb-7 sm:pt-7 sm:pb-9 overflow-hidden">
          <SlateHeroCanvas />

          {/* Top spacer for balanced vertical centering */}
          <div aria-hidden="true" className="h-2 sm:h-4" />

          {/* Center Monumental Wordmark & CTAs */}
          <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center py-10 sm:py-14 gap-7 sm:gap-9">
            <div className="space-y-4 sm:space-y-6">
              <h1
                className="animate-hero-rise font-serif-anthropic font-normal leading-[0.88] tracking-[-0.035em] text-[var(--text-charcoal)] select-none"
                style={{ fontSize: "clamp(4.25rem, 15vw, 12.5rem)" }}
              >
                Slate
              </h1>

              <div className="animate-hero-rise-delay-1 flex flex-col items-center gap-3.5">
                <div className="w-8 h-px bg-[#d97757]/50" />
                <p
                  className="font-serif-anthropic font-normal text-[var(--text-charcoal)]/65 leading-[1.45] max-w-md mx-auto"
                  style={{ fontSize: "clamp(1.125rem, 2vw, 1.5rem)" }}
                >
                  Notes, but intelligent.
                </p>
              </div>
            </div>

            {/* CTAs */}
            <div className="animate-hero-rise-delay-2 w-full max-w-xs sm:max-w-none sm:w-auto flex flex-col sm:flex-row items-stretch sm:items-center justify-center gap-3 sm:gap-4 pt-1">
              <a
                href="https://github.com/sheharanayanananda/Slate/tree/v2"
                target="_blank"
                rel="noopener noreferrer"
                className={`group inline-flex items-center justify-center gap-2 min-w-[184px] px-7 py-3 font-sans-anthropic font-semibold text-xs tracking-[0.05em] uppercase transition-all duration-300 rounded-xl border hover:-translate-y-0.5 ${
                  isGenesis
                    ? "bg-[#d97757] text-[#faf9f5] border-transparent hover:bg-[#c6613f] shadow-[0_6px_20px_rgba(217,119,87,0.22)]"
                    : "bg-[#faf9f5]/80 text-[#141413] border-[#141413]/25 hover:border-[#141413] hover:bg-[#141413] hover:text-[#faf9f5]"
                }`}
              >
                <Github className="w-3.5 h-3.5" />
                <span>View Genesis</span>
                <ArrowUpRight className="w-3.5 h-3.5 opacity-70 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
              <a
                href="https://github.com/sheharanayanananda/Slate"
                target="_blank"
                rel="noopener noreferrer"
                className={`group inline-flex items-center justify-center gap-2 min-w-[184px] px-7 py-3 font-sans-anthropic font-semibold text-xs tracking-[0.05em] uppercase transition-all duration-300 rounded-xl border hover:-translate-y-0.5 ${
                  !isGenesis
                    ? "bg-[#d97757] text-[#faf9f5] border-transparent hover:bg-[#c6613f] shadow-[0_6px_20px_rgba(217,119,87,0.22)]"
                    : "bg-[#faf9f5]/80 text-[#141413] border-[#141413]/25 hover:border-[#141413] hover:bg-[#141413] hover:text-[#faf9f5]"
                }`}
              >
                <Github className="w-3.5 h-3.5" />
                <span>View Origin</span>
                <ArrowUpRight className="w-3.5 h-3.5 opacity-70 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </a>
            </div>
          </div>

          {/* Functional Scroll Cue */}
          <div className="relative z-10 flex justify-center pt-2">
            <button
              type="button"
              onClick={scrollToIdentity}
              aria-label="Scroll to Slate details"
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

        {/* ─── VERSION SWITCHER (sticky) ─── */}
        <div className="sticky top-[69px] z-40 flex justify-center py-4 pointer-events-none">
          <div
            ref={switcherContainerRef}
            className="relative inline-flex items-center gap-1 border border-[#d97757]/30 bg-[#faf9f5]/85 p-1 shadow-[0_4px_20px_rgba(0,0,0,0.04)] pointer-events-auto rounded-full backdrop-blur-md"
          >
            {/* Sliding background pill */}
            <div
              className="absolute top-1 bottom-1 rounded-full bg-[#d97757] transition-all duration-500 ease-[cubic-bezier(0.25,1,0.5,1)]"
              style={{
                left: `${activeRect.left}px`,
                width: `${activeRect.width}px`,
              }}
            />
            <button
              onClick={() => switchVersion("genesis")}
              data-active={activeVersion === "genesis"}
              className={`relative z-10 px-5 py-2 font-sans-anthropic font-semibold text-[11px] tracking-[0.04em] uppercase transition-colors duration-300 rounded-full ${
                activeVersion === "genesis"
                  ? "text-[#faf9f5]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-charcoal)]"
              }`}
            >
              Genesis
            </button>
            <button
              onClick={() => switchVersion("origin")}
              data-active={activeVersion === "origin"}
              className={`relative z-10 px-5 py-2 font-sans-anthropic font-semibold text-[11px] tracking-[0.04em] uppercase transition-colors duration-300 rounded-full ${
                activeVersion === "origin"
                  ? "text-[#faf9f5]"
                  : "text-[var(--text-secondary)] hover:text-[var(--text-charcoal)]"
              }`}
            >
              Origin
            </button>
          </div>
        </div>

        {/* ─── PRODUCT IDENTITY ─── */}
        <section
          id="slate-identity"
          className="scroll-mt-[132px] px-4 sm:px-6 md:px-10 lg:px-16 xl:px-24 2xl:px-32 py-14 sm:py-20 lg:py-28 transition-colors duration-700 ease-out bg-[#f5e6ce]/40"
        >
          <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-10 sm:gap-16 lg:gap-24 items-center">

            {/* Left Visual: Official iOS App Icon */}
            <div
              key={activeVersion + "-visual"}
              className={`relative w-full max-w-[340px] mx-auto lg:mx-0 aspect-square flex items-center justify-center ${
                mounted
                  ? animDir === "right"
                    ? "animate-slide-blur-right"
                    : "animate-slide-blur-left"
                  : ""
              }`}
            >
              <img
                src={isGenesis ? "/slate_genesis_logo.png" : "/slate_origin_logo.png"}
                alt={isGenesis ? "Slate Genesis App Icon" : "Slate Origin App Icon"}
                className="w-[240px] h-[240px] sm:w-[290px] sm:h-[290px] lg:w-[330px] lg:h-[330px] rounded-[22.5%] object-contain drop-shadow-[0_18px_40px_rgba(20,20,19,0.14)] select-none"
                draggable={false}
              />
            </div>

            {/* Right: version identity */}
            <div className="space-y-10">
              {/* Version name + meta */}
              <div
                key={activeVersion + "-identity"}
                className={`space-y-4 ${
                  mounted
                    ? animDir === "right"
                      ? "animate-slide-blur-right"
                      : "animate-slide-blur-left"
                    : ""
                }`}
              >
                <h2 className="font-serif-anthropic text-4xl lg:text-5xl font-normal text-[var(--text-charcoal)] leading-[1.1]">
                  Slate {activeVersion === "origin" ? "Origin" : "Genesis"}
                </h2>
                <p className="font-serif-anthropic text-lg font-normal text-[var(--text-charcoal)] opacity-75 leading-[1.7]">
                  {activeVersion === "origin"
                    ? "The foundational Slate experience. A local-first, distraction-free native iOS notebook built on SwiftData with Apple VisionKit camera scanning, a custom bidirectional Markdown editor with interactive checklist hit-testing, and an AI note organizer with typewriter streaming."
                    : "Rebuilt from the ground up for modern AI knowledge workflows. Slate Genesis pairs a distraction-free hybrid block editor with cloud models from Ollama, one-tap note generation from conversation, offline KaTeX equations, and pure-Swift document ingestion."}
                </p>
              </div>

              {/* Hairline divider */}
              <div className="border-t border-[#d97757]/25" />

              {/* Stats row */}
              <div
                key={activeVersion + "-identity-stats"}
                className={`grid grid-cols-3 gap-3 sm:gap-6 ${
                  mounted
                    ? animDir === "right"
                      ? "animate-slide-blur-right"
                      : "animate-slide-blur-left"
                    : ""
                }`}
              >
                {currentStats.map((stat) => (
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

        {/* ─── APP MOCKUPS ─── */}
        <SlateMockupsSection
          activeVersion={activeVersion}
          mounted={mounted}
          animDir={animDir}
        />

        {/* ─── FEATURES ─── */}
        <section className="px-4 sm:px-6 md:px-10 lg:px-16 xl:px-24 2xl:px-32 py-14 sm:py-20 lg:py-28 bg-[#faf9f5]">
          <div className="max-w-5xl mx-auto space-y-10 sm:space-y-16">

            {/* Section header */}
            <div
              key={activeVersion + "-features-header"}
              className={`${
                mounted
                  ? animDir === "right"
                    ? "animate-slide-blur-right"
                    : "animate-slide-blur-left"
                  : ""
              }`}
            >
              <h2 className="font-serif-anthropic text-3xl lg:text-4xl font-normal text-[var(--text-charcoal)] leading-[1.15]">
                {activeVersion === "origin"
                  ? "Built for clarity."
                  : "Rebuilt for AI."}
              </h2>
            </div>

            {/* Feature list */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-0">
              {currentFeatures.map((feature, i) => (
                <div
                  key={feature.index}
                  className={`py-6 sm:py-8 pr-0 md:pr-12 border-t border-[#d97757]/20 ${
                    i % 2 === 1 ? "md:border-l md:border-[#d97757]/20 md:pl-12" : ""
                  }`}
                >
                  <div
                    key={activeVersion + "-" + feature.index}
                    className={`space-y-3 ${
                      mounted
                        ? animDir === "right"
                          ? "animate-slide-blur-right"
                          : "animate-slide-blur-left"
                        : ""
                    }`}
                  >
                    <h3 className="font-serif-anthropic text-xl font-normal text-[var(--text-charcoal)]">
                      {feature.title}
                    </h3>
                    <p className="font-serif-anthropic text-base text-[var(--text-charcoal)] opacity-75 leading-[1.7]">
                      {feature.description}
                    </p>
                  </div>
                </div>
              ))}
              {/* Bottom border line under all features */}
              <div className="col-span-1 md:col-span-2 border-t border-[#d97757]/20" />
            </div>

          </div>
        </section>

        {/* ─── PULL QUOTE / ARCHITECTURE STRIP ─── */}
        <section className="px-4 sm:px-6 md:px-10 lg:px-16 xl:px-24 2xl:px-32 py-14 sm:py-20 lg:py-28 border-y bg-[#f5e6ce]/60 border-[#d97757]/25">
          <div className="max-w-3xl mx-auto space-y-8">
            <blockquote
              key={activeVersion + "-quote"}
              className={`font-serif-anthropic font-normal text-[var(--text-charcoal)] leading-[1.2] ${
                mounted
                  ? animDir === "right"
                    ? "animate-slide-blur-right"
                    : "animate-slide-blur-left"
                  : ""
              }`}
              style={{ fontSize: "clamp(1.5rem, 3.5vw, 2.5rem)" }}
            >
              "{activeVersion === "origin" ? originPullQuote : genesisPullQuote}"
            </blockquote>
            <div className="border-t pt-6 border-[#d97757]/25">
              <div className="font-mono-anthropic text-[10px] tracking-[0.18em] uppercase text-[var(--text-charcoal)] leading-relaxed break-words">
                {activeVersion === "origin" ? originTechStack : genesisTechStack}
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

            {/* Left: statement */}
            <div className="space-y-3 max-w-lg">
              <h2 className="font-serif-anthropic text-3xl lg:text-4xl font-normal leading-[1.15] text-[#faf9f5]">
                Built for iOS.
              </h2>
              <p className="font-serif-anthropic text-base leading-[1.7] text-[#faf9f5]/75">
                Both Slate Origin and Slate Genesis are open-source under the Apache License 2.0. Explore the full native Swift implementations on GitHub.
              </p>
            </div>

            {/* Right: actions */}
            <div className="w-full lg:w-auto flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 sm:gap-4 lg:justify-end">
              <a
                href="https://github.com/sheharanayanananda/Slate/tree/v2"
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center justify-center whitespace-nowrap gap-2 px-8 py-3 font-sans-anthropic font-semibold text-xs tracking-[0.05em] uppercase transition-colors rounded-xl ${
                  isGenesis
                    ? "bg-[#d97757] hover:bg-[#c6613f] text-[#faf9f5]"
                    : "border border-white/20 hover:border-white/40 text-[#faf9f5]"
                }`}
              >
                <Github className="w-3.5 h-3.5" />
                Slate Genesis
              </a>
              <a
                href="https://github.com/sheharanayanananda/Slate"
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center justify-center whitespace-nowrap gap-2 px-8 py-3 font-sans-anthropic font-semibold text-xs tracking-[0.05em] uppercase transition-colors rounded-xl ${
                  !isGenesis
                    ? "bg-[#d97757] hover:bg-[#c6613f] text-[#faf9f5]"
                    : "border border-white/20 hover:border-white/40 text-[#faf9f5]"
                }`}
              >
                <Github className="w-3.5 h-3.5" />
                Slate Origin
              </a>
            </div>

          </div>
        </section>

      </main>

      <Footer />
    </div>
  );
}
