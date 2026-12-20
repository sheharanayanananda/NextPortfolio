"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface MockupItem {
  index: string;
  title: string;
  subtitle: string;
  src: string;
  alt: string;
}

const GENESIS_MOCKUPS: MockupItem[] = [
  {
    index: "01",
    title: "Ollama & Demo Mode",
    subtitle: "BYO API key validation and sample workspace toggle",
    src: "/slate_mockups/genesis-1-settings.webp",
    alt: "Slate Genesis Settings screen showing Ollama API key and Demo Mode",
  },
  {
    index: "02",
    title: "Hybrid Block Canvas",
    subtitle: "Native markdown editing with isolated GitHub-style alerts",
    src: "/slate_mockups/genesis-2-editor.webp",
    alt: "Slate Genesis Product check-in note editor with Important callout",
  },
  {
    index: "03",
    title: "Slate Flash AI Chat",
    subtitle: "Token-streamed answers ready to extract into permanent notes",
    src: "/slate_mockups/genesis-3-chat.webp",
    alt: "Slate Genesis Flash AI conversation explaining Boolean Algebra",
  },
];

const ORIGIN_MOCKUPS: MockupItem[] = [
  {
    index: "01",
    title: "Bidirectional Editor",
    subtitle: "Interactive SF Symbol checklists with UITextView hit-testing",
    src: "/slate_mockups/origin-1-editor.webp",
    alt: "Slate Origin New Note editor with interactive checklist items",
  },
  {
    index: "02",
    title: "Local-First Home",
    subtitle: "SwiftData note list with inline checklist toggles and quick tools",
    src: "/slate_mockups/origin-2-home.webp",
    alt: "Slate Origin home screen listing local-first notes",
  },
  {
    index: "03",
    title: "AI Tools Suite",
    subtitle: "Smart Lens OCR, Scribe, Web Clipper, and Auto-Organizer",
    src: "/slate_mockups/origin-3-tools.webp",
    alt: "Slate Origin Tools screen featuring Smart Lens, Scribe, and Auto-Organizer",
  },
];

function cubicBezier1D(
  p0: number,
  p1: number,
  p2: number,
  p3: number,
  t: number
): number {
  const u = 1 - t;
  return (
    u * u * u * p0 +
    3 * u * u * t * p1 +
    3 * u * t * t * p2 +
    t * t * t * p3
  );
}

interface SlateMockupsSectionProps {
  activeVersion: "origin" | "genesis";
  mounted: boolean;
  animDir: "right" | "left";
}

export default function SlateMockupsSection({
  activeVersion,
  mounted,
  animDir,
}: SlateMockupsSectionProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  const phoneRefs = useRef<(HTMLDivElement | null)[]>([null, null, null]);
  const imgRefs = useRef<(HTMLImageElement | null)[]>([null, null, null]);
  const targetRef = useRef<[number, number, number]>([0, 0, 0]);
  const progressRef = useRef<[number, number, number]>([0, 0, 0]);
  const velocityRef = useRef<[number, number, number]>([0, 0, 0]);
  const rafRef = useRef<number>(0);
  const lastTimeRef = useRef<number>(0);
  const leaveTimerRef = useRef<number | null>(null);

  const items = activeVersion === "genesis" ? GENESIS_MOCKUPS : ORIGIN_MOCKUPS;
  const animClass = mounted
    ? animDir === "right"
      ? "animate-slide-blur-right"
      : "animate-slide-blur-left"
    : "";

  const applyTransforms = useCallback(() => {
    const [p0, p1, p2] = progressRef.current;

    // Left phone (idx 0): swings outward past center (-78% -> -112% -> 0%), 100% opaque
    const leftEl = phoneRefs.current[0];
    if (leftEl) {
      const x = cubicBezier1D(-78, -148, -96, 0, p0) - 14 * p2 - 8 * p1;
      const y = 20 * (1 - p0) - 14 * p0 + 6 * p2;
      const rot = -7.5 * (1 - p0) - 2.5 * p2;
      const scale = 0.83 + 0.23 * p0 - 0.05 * p2 - 0.04 * p1;
      leftEl.style.transform = `translate3d(${x.toFixed(2)}%, ${y.toFixed(2)}px, 0) rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
      leftEl.style.zIndex = p0 >= 0.42 ? "40" : "10";
      if (imgRefs.current[0]) {
        const dim = 1 - 0.10 * Math.max(p1, p2) - 0.04 * (1 - p0);
        imgRefs.current[0].style.filter = `brightness(${dim.toFixed(3)})`;
      }
    }

    // Center phone (idx 1): sidesteps cleanly away from incoming side phone, 100% opaque
    const centerEl = phoneRefs.current[1];
    if (centerEl) {
      const sideShift = p0 - p2;
      const sideMag = Math.max(p0, p2);
      const x = 32 * sideShift;
      const y = -8 - 8 * p1 + 22 * sideMag;
      const rot = 4.5 * sideShift;
      const scale = 1.0 + 0.08 * p1 - 0.14 * sideMag;
      centerEl.style.transform = `translate3d(${x.toFixed(2)}%, ${y.toFixed(2)}px, 0) rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
      centerEl.style.zIndex = "20";
      if (imgRefs.current[1]) {
        const dim = 1 - 0.12 * sideMag;
        imgRefs.current[1].style.filter = `brightness(${dim.toFixed(3)})`;
      }
    }

    // Right phone (idx 2): mirror arc of Left phone, 100% opaque
    const rightEl = phoneRefs.current[2];
    if (rightEl) {
      const x = cubicBezier1D(78, 148, 96, 0, p2) + 14 * p0 + 8 * p1;
      const y = 20 * (1 - p2) - 14 * p2 + 6 * p0;
      const rot = 7.5 * (1 - p2) + 2.5 * p0;
      const scale = 0.83 + 0.23 * p2 - 0.05 * p0 - 0.04 * p1;
      rightEl.style.transform = `translate3d(${x.toFixed(2)}%, ${y.toFixed(2)}px, 0) rotate(${rot.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
      rightEl.style.zIndex = p2 >= 0.42 ? "40" : "10";
      if (imgRefs.current[2]) {
        const dim = 1 - 0.10 * Math.max(p0, p1) - 0.04 * (1 - p2);
        imgRefs.current[2].style.filter = `brightness(${dim.toFixed(3)})`;
      }
    }
  }, []);

  const wakeLoop = useCallback(() => {
    if (typeof window === "undefined") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      progressRef.current = [...targetRef.current] as [number, number, number];
      velocityRef.current = [0, 0, 0];
      applyTransforms();
      return;
    }

    if (rafRef.current) return;
    lastTimeRef.current = performance.now();

    const stiffness = 140;
    const damping = 24;

    const step = (now: number) => {
      const dt = Math.min(0.032, Math.max(0.001, (now - lastTimeRef.current) / 1000));
      lastTimeRef.current = now;

      const p = progressRef.current;
      const v = velocityRef.current;
      const t = targetRef.current;
      let active = false;

      for (let i = 0; i < 3; i++) {
        const force = (t[i] - p[i]) * stiffness;
        const accel = force - v[i] * damping;
        v[i] += accel * dt;
        p[i] += v[i] * dt;

        if (Math.abs(t[i] - p[i]) < 0.0004 && Math.abs(v[i]) < 0.0004) {
          p[i] = t[i];
          v[i] = 0;
        } else {
          active = true;
        }
      }

      applyTransforms();

      if (active) {
        rafRef.current = requestAnimationFrame(step);
      } else {
        rafRef.current = 0;
      }
    };

    rafRef.current = requestAnimationFrame(step);
  }, [applyTransforms]);

  const enterSlot = useCallback(
    (idx: number) => {
      if (leaveTimerRef.current !== null) {
        window.clearTimeout(leaveTimerRef.current);
        leaveTimerRef.current = null;
      }
      setHoveredIdx(idx);
      targetRef.current = [idx === 0 ? 1 : 0, idx === 1 ? 1 : 0, idx === 2 ? 1 : 0];
      wakeLoop();
    },
    [wakeLoop]
  );

  const scheduleLeave = useCallback(() => {
    if (leaveTimerRef.current !== null) {
      window.clearTimeout(leaveTimerRef.current);
    }
    leaveTimerRef.current = window.setTimeout(() => {
      leaveTimerRef.current = null;
      setHoveredIdx(null);
      targetRef.current = [0, 0, 0];
      wakeLoop();
    }, 85);
  }, [wakeLoop]);

  // Apply initial resting transforms on mount and when switching versions
  useEffect(() => {
    if (leaveTimerRef.current !== null) {
      window.clearTimeout(leaveTimerRef.current);
      leaveTimerRef.current = null;
    }
    setHoveredIdx(null);
    targetRef.current = [0, 0, 0];
    progressRef.current = [0, 0, 0];
    velocityRef.current = [0, 0, 0];
    applyTransforms();
  }, [activeVersion, applyTransforms]);

  useEffect(() => {
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      if (leaveTimerRef.current !== null) window.clearTimeout(leaveTimerRef.current);
    };
  }, []);

  return (
    <section className="px-4 sm:px-6 md:px-10 lg:px-16 xl:px-24 2xl:px-32 pt-20 pb-14 sm:pt-28 sm:pb-20 lg:pt-32 lg:pb-24 bg-[#faf9f5] border-t border-[#d97757]/15">
      <div className="max-w-5xl mx-auto space-y-2 sm:space-y-3">
        {/* Desktop & Tablet (md+): Shared-Center 3-Phone Stage with Collision-Free Arc Choreography */}
        <div
          key={`${activeVersion}-mockups-triptych`}
          className={`hidden md:flex items-center justify-center relative ${animClass}`}
        >
          {/* Soft warm parchment backdrop behind the triptych */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-10 inset-y-4 rounded-[40px] bg-[radial-gradient(ellipse_at_center,rgba(245,230,206,0.45)_0%,rgba(250,249,245,0)_72%)]"
          />

          <div className="relative w-full max-w-4xl h-[430px] lg:h-[510px] xl:h-[565px] flex items-center justify-center">
            {/* 3 Phones anchored to dead center, animated smoothly via rAF cubic-Bezier arc */}
            {items.map((item, idx) => (
              <div
                key={item.src}
                ref={(el) => {
                  phoneRefs.current[idx] = el;
                }}
                className="pointer-events-none absolute w-[235px] lg:w-[275px] xl:w-[300px] will-change-transform drop-shadow-[0_20px_36px_rgba(20,20,19,0.16)]"
              >
                <img
                  ref={(el) => {
                    imgRefs.current[idx] = el;
                  }}
                  src={item.src}
                  alt={item.alt}
                  width={1000}
                  height={1887}
                  loading="lazy"
                  className="w-full h-auto select-none"
                  draggable={false}
                />
              </div>
            ))}

            {/* 3 Generous, Stationary Hover Columns (forgiving hit area, zero flicker) */}
            <div className="absolute inset-0 z-50 grid grid-cols-3">
              {items.map((item, idx) => (
                <div
                  key={`zone-${item.index}`}
                  onMouseEnter={() => enterSlot(idx)}
                  onMouseLeave={scheduleLeave}
                  aria-label={item.title}
                  className="w-full h-full"
                />
              ))}
            </div>
          </div>
        </div>

        {/* Mobile (< md): Clean Horizontal Snap-Scroll Carousel */}
        <div
          key={`${activeVersion}-mockups-mobile`}
          className={`md:hidden -mx-4 px-4 flex gap-5 overflow-x-auto snap-x snap-mandatory pb-2 scrollbar-none ${animClass}`}
        >
          {items.map((item) => (
            <div
              key={item.src}
              className="snap-center shrink-0 w-[68vw] max-w-[260px] flex flex-col items-center gap-4 text-left"
            >
              <img
                src={item.src}
                alt={item.alt}
                width={1000}
                height={1887}
                loading="lazy"
                className="w-full h-auto drop-shadow-[0_16px_28px_rgba(20,20,19,0.14)]"
                draggable={false}
              />
              <div className="w-full border-t border-[#d97757]/20 pt-3 space-y-1 text-center">
                <span className="font-mono-anthropic text-[10px] tracking-[0.16em] uppercase text-[#d97757]">
                  {item.index}
                </span>
                <div className="font-serif-anthropic text-base text-[var(--text-charcoal)]">
                  {item.title}
                </div>
                <p className="font-serif-anthropic text-xs text-[var(--text-charcoal)]/65 leading-relaxed">
                  {item.subtitle}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Centered Editorial Caption */}
        <p
          key={`${activeVersion}-mockups-caption`}
          className={`text-center font-serif-anthropic text-sm sm:text-base text-[var(--text-charcoal)]/65 ${animClass}`}
        >
          Designed for iPhone.
        </p>
      </div>
    </section>
  );
}
