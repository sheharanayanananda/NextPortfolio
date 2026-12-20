"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface AristotleScreen {
  index: string;
  title: string;
  caption: string;
  src: string;
  alt: string;
  width: number;
  height: number;
  isCompact?: boolean;
}

const SLIDE_DURATION_MS = 4200;

const SCREENS: AristotleScreen[] = [
  {
    index: "01",
    title: "Floating Symbol Palette",
    caption:
      "Summoned anywhere with Option + Space. Search 122+ symbols with Fuse-Swift and insert straight into any app without touching your clipboard.",
    src: "/aristotle_mockups/1-palette.webp",
    alt: "Aristotle floating symbol palette showing ranked fuzzy search for Greek symbols",
    width: 760,
    height: 628,
    isCompact: true,
  },
  {
    index: "02",
    title: "Characters & Custom Symbols",
    caption:
      "Browse built-in Greek, Math, Logic, Relations, and Arrow symbols by category, or add your own custom trigger shortcuts.",
    src: "/aristotle_mockups/2-library.webp",
    alt: "Aristotle Characters library window with search, category filter, and custom symbol creation",
    width: 1400,
    height: 1002,
  },
  {
    index: "03",
    title: "Hotkey & Snap Positioning",
    caption:
      "Configure Option + Space activation, drag the palette anywhere with 1:1 magnetic snap guides, and reset saved positions anytime.",
    src: "/aristotle_mockups/3-preferences.webp",
    alt: "Aristotle Preferences window showing activation shortcut and palette position settings",
    width: 1400,
    height: 1002,
  },
  {
    index: "04",
    title: "Permissions & About",
    caption:
      "At-a-glance macOS Accessibility trust check with one-click System Settings navigation and version status.",
    src: "/aristotle_mockups/4-about.webp",
    alt: "Aristotle Status and About view showing Accessibility permission status and v1.0 branding",
    width: 1400,
    height: 1002,
  },
];

function circularOffset(idx: number, active: number, len: number): number {
  let d = idx - active;
  if (d > len / 2) d -= len;
  if (d < -len / 2) d += len;
  return d;
}

export default function AristotleMockupsSection() {
  const [activeIdx, setActiveIdx] = useState(0);

  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLSpanElement | null>(null);

  const posRef = useRef<number>(0); // continuous circular index
  const targetRef = useRef<number>(0);
  const velRef = useRef<number>(0);
  const rafRef = useRef<number>(0);
  const lastFrameRef = useRef<number>(0);

  const activeIdxRef = useRef<number>(0);
  const pausedRef = useRef<boolean>(false);
  const hiddenRef = useRef<boolean>(false);
  const elapsedRef = useRef<number>(0);

  const applyDeckTransforms = useCallback(() => {
    const cur = posRef.current;
    const len = SCREENS.length;
    const stageWidth = stageRef.current?.clientWidth ?? 960;
    // Responsive horizontal spread in px so transforms stay subpixel-smooth
    const spread = Math.max(220, Math.min(stageWidth * 0.56, 540));

    for (let i = 0; i < len; i++) {
      const el = cardRefs.current[i];
      if (!el) continue;

      let d = (i - cur) % len;
      if (d > len / 2) d -= len;
      if (d < -len / 2) d += len;

      const absD = Math.abs(d);
      const sign = d >= 0 ? 1 : -1;

      if (absD <= 1.75) {
        // Strictly monotonic X & scale/depth so cards never cross or pop z-index
        const x = d * spread;
        const y = 10 * Math.min(absD, 1.4);
        const rotY = -12 * Math.max(-1.25, Math.min(1.25, d));
        const scale = Math.max(0.64, 1.0 - 0.22 * absD);
        // Smooth opacity: 1 at center, 0.52 at ±1, fading cleanly to 0 by ±1.65
        const opacity =
          absD <= 1.0
            ? 1.0 - 0.48 * absD
            : Math.max(0, 0.52 * (1 - (absD - 1.0) / 0.65));
        const zIndex = Math.round(30 - absD * 10);

        el.style.transform = `perspective(1400px) translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0px) rotateY(${rotY.toFixed(2)}deg) scale(${scale.toFixed(4)})`;
        el.style.zIndex = String(zIndex);
        el.style.opacity = opacity.toFixed(3);
        el.style.visibility = opacity > 0.005 ? "visible" : "hidden";
      } else {
        el.style.transform = `perspective(1400px) translate3d(${(sign * spread * 1.75).toFixed(2)}px, 14px, 0px) scale(0.64)`;
        el.style.zIndex = "10";
        el.style.opacity = "0";
        el.style.visibility = "hidden";
      }
    }
  }, []);

  const stepTo = useCallback((nextIdx: number, dirHint?: 1 | -1) => {
    const len = SCREENS.length;
    const normalizedNext = ((nextIdx % len) + len) % len;
    const curMod = ((Math.round(targetRef.current) % len) + len) % len;
    const delta = dirHint ?? circularOffset(normalizedNext, curMod, len);
    if (dirHint === undefined && delta === 0) {
      elapsedRef.current = 0;
      return;
    }

    targetRef.current += delta;
    activeIdxRef.current = normalizedNext;
    elapsedRef.current = 0;
    if (progressBarRef.current) {
      progressBarRef.current.style.transform = "scaleX(0)";
    }
    setActiveIdx(normalizedNext);
  }, []);

  useEffect(() => {
    applyDeckTransforms();
    if (typeof window === "undefined") return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    hiddenRef.current = document.hidden;
    lastFrameRef.current = performance.now();

    const stiffness = 115;
    const damping = 21.5; // Critically damped smooth glide

    const tick = (now: number) => {
      const rawDt = (now - lastFrameRef.current) / 1000;
      lastFrameRef.current = now;

      // Guard against huge dt jumps after Cmd+Tab / app switch / tab sleep
      const dt = rawDt > 0.1 ? 0.016 : Math.max(0.001, rawDt);

      // 1. Auto-advance timer & progress bar synced on the exact same rAF clock
      if (!reducedMotion && !pausedRef.current && !hiddenRef.current) {
        elapsedRef.current += dt * 1000;
        const progress = Math.min(1, elapsedRef.current / SLIDE_DURATION_MS);
        if (progressBarRef.current) {
          progressBarRef.current.style.transform = `scaleX(${progress.toFixed(4)})`;
        }
        if (elapsedRef.current >= SLIDE_DURATION_MS) {
          stepTo((activeIdxRef.current + 1) % SCREENS.length, 1);
        }
      }

      // 2. Spring physics for deck transforms
      if (reducedMotion || hiddenRef.current) {
        if (posRef.current !== targetRef.current) {
          posRef.current = targetRef.current;
          velRef.current = 0;
          applyDeckTransforms();
        }
      } else {
        const diff = targetRef.current - posRef.current;
        if (Math.abs(diff) > 0.0003 || Math.abs(velRef.current) > 0.0003) {
          const force = diff * stiffness;
          const accel = force - velRef.current * damping;
          velRef.current += accel * dt;
          posRef.current += velRef.current * dt;
          applyDeckTransforms();
        } else if (posRef.current !== targetRef.current) {
          posRef.current = targetRef.current;
          velRef.current = 0;
          applyDeckTransforms();
        }
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);

    const onResize = () => applyDeckTransforms();
    const onVisibilityChange = () => {
      hiddenRef.current = document.hidden;
      lastFrameRef.current = performance.now();
      if (document.hidden) {
        pausedRef.current = false;
        posRef.current = targetRef.current;
        velRef.current = 0;
        applyDeckTransforms();
      }
    };
    const onWindowBlur = () => {
      pausedRef.current = false;
      lastFrameRef.current = performance.now();
    };
    const onWindowFocus = () => {
      hiddenRef.current = document.hidden;
      pausedRef.current = false;
      lastFrameRef.current = performance.now();
    };

    window.addEventListener("resize", onResize);
    document.addEventListener("visibilitychange", onVisibilityChange);
    window.addEventListener("blur", onWindowBlur);
    window.addEventListener("focus", onWindowFocus);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      window.removeEventListener("blur", onWindowBlur);
      window.removeEventListener("focus", onWindowFocus);
    };
  }, [applyDeckTransforms, stepTo]);

  const current = SCREENS[activeIdx];

  return (
    <section className="px-4 sm:px-6 md:px-10 lg:px-16 xl:px-24 2xl:px-32 pt-16 pb-14 sm:pt-24 sm:pb-20 lg:pt-28 lg:pb-24 bg-[#faf9f5] border-t border-[#d97757]/15 overflow-x-clip">
      <div className="max-w-5xl mx-auto space-y-8 sm:space-y-10">
        {/* Editorial Header */}
        <div className="text-center sm:text-left">
          <h2 className="font-serif-anthropic text-3xl lg:text-4xl font-normal text-[var(--text-charcoal)] leading-[1.15]">
            Designed for macOS.
          </h2>
        </div>

        {/* Fluid 3D Stage */}
        <div
          onPointerEnter={(e) => {
            if (e.pointerType === "mouse") pausedRef.current = true;
          }}
          onPointerLeave={(e) => {
            if (e.pointerType === "mouse") pausedRef.current = false;
          }}
          className="relative py-8 sm:py-12 flex flex-col items-center justify-center overflow-visible"
        >
          {/* Soft warm parchment backdrop matching Slate */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-6 sm:inset-x-10 inset-y-2 rounded-[40px] bg-[radial-gradient(ellipse_at_center,rgba(245,230,206,0.48)_0%,rgba(250,249,245,0)_72%)]"
          />

          <div
            ref={stageRef}
            className="relative w-full h-[320px] sm:h-[460px] lg:h-[530px] flex items-center justify-center overflow-visible"
          >
            {/* Left & Right Interactive Navigation Areas */}
            <button
              type="button"
              onClick={() => stepTo((activeIdxRef.current - 1 + SCREENS.length) % SCREENS.length, -1)}
              aria-label="Previous screenshot"
              className="group absolute inset-y-0 left-0 w-[22%] sm:w-[26%] z-40 flex items-center justify-start pl-2 sm:pl-4 cursor-pointer focus:outline-none"
            >
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#faf9f5]/90 text-[#141413]/75 group-hover:text-[#d97757] border border-[#d97757]/20 group-hover:border-[#d97757]/40 backdrop-blur-sm shadow-sm opacity-0 group-hover:opacity-100 transition-all duration-300 -translate-x-1 group-hover:translate-x-0">
                <ChevronLeft className="w-4 h-4" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => stepTo((activeIdxRef.current + 1) % SCREENS.length, 1)}
              aria-label="Next screenshot"
              className="group absolute inset-y-0 right-0 w-[22%] sm:w-[26%] z-40 flex items-center justify-end pr-2 sm:pr-4 cursor-pointer focus:outline-none"
            >
              <span className="inline-flex items-center justify-center w-9 h-9 rounded-full bg-[#faf9f5]/90 text-[#141413]/75 group-hover:text-[#d97757] border border-[#d97757]/20 group-hover:border-[#d97757]/40 backdrop-blur-sm shadow-sm opacity-0 group-hover:opacity-100 transition-all duration-300 translate-x-1 group-hover:translate-x-0">
                <ChevronRight className="w-4 h-4" />
              </span>
            </button>

            {/* Monotonic 3D Cards (GPU-composited, zero shadow-filter jank) */}
            {SCREENS.map((screen, idx) => (
              <div
                key={screen.index}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                aria-hidden={idx !== activeIdx}
                className="pointer-events-none absolute inset-0 flex items-center justify-center will-change-[transform,opacity]"
              >
                <img
                  src={screen.src}
                  alt={screen.alt}
                  width={screen.width}
                  height={screen.height}
                  className={`max-h-full w-auto h-auto object-contain select-none ${
                    screen.isCompact
                      ? "max-w-[380px] sm:max-w-[470px]"
                      : "max-w-[94%] sm:max-w-[790px]"
                  }`}
                  draggable={false}
                />
              </div>
            ))}
          </div>

          {/* Countdown Progress Indicators */}
          <div className="mt-10 flex items-center justify-center gap-2 z-10">
            {SCREENS.map((screen, idx) => {
              const isActive = idx === activeIdx;
              return (
                <button
                  key={screen.index}
                  type="button"
                  onClick={() => stepTo(idx)}
                  aria-label={`Show ${screen.title}`}
                  className={`relative h-1.5 rounded-full overflow-hidden transition-[width,background-color] duration-300 cursor-pointer focus:outline-none ${
                    isActive
                      ? "w-10 bg-[#d97757]/20"
                      : "w-1.5 bg-[#d97757]/25 hover:bg-[#d97757]/55"
                  }`}
                >
                  {isActive && (
                    <span
                      ref={(el) => {
                        progressBarRef.current = el;
                        if (el) {
                          const p = Math.min(1, elapsedRef.current / SLIDE_DURATION_MS);
                          el.style.transform = `scaleX(${p.toFixed(4)})`;
                        }
                      }}
                      className="absolute inset-0 rounded-full bg-[#d97757] origin-left will-change-transform"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Minimal Caption (GPU opacity/transform only, no blur) */}
        <div
          key={current.index}
          className="text-center max-w-xl mx-auto space-y-1.5 animate-hero-rise"
        >
          <div className="font-serif-anthropic text-xl text-[var(--text-charcoal)]">
            {current.title}
          </div>
          <p className="font-serif-anthropic text-sm sm:text-base text-[var(--text-charcoal)]/70 leading-relaxed">
            {current.caption}
          </p>
        </div>
      </div>
    </section>
  );
}
