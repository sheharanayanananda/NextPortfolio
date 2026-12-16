"use client";

import { useEffect, useRef, useState } from "react";

export default function NordicGlobe() {
  const dotRef = useRef<HTMLButtonElement>(null);
  const [pulses, setPulses] = useState<number[]>([]);
  const nextIdRef = useRef(1);

  const emitWaveFromDot = () => {
    const id = nextIdRef.current++;
    setPulses((prev) => [...prev.slice(-4), id]);
    window.setTimeout(() => {
      setPulses((prev) => prev.filter((p) => p !== id));
    }, 3200);

    const dot = dotRef.current;
    if (!dot) return;
    const rect = dot.getBoundingClientRect();
    window.dispatchEvent(
      new CustomEvent("tampere-pulse-wave", {
        detail: {
          clientX: rect.left + rect.width * 0.5,
          clientY: rect.top + rect.height * 0.5,
        },
      })
    );
  };

  useEffect(() => {
    const onTamperePulse = () => {
      emitWaveFromDot();
    };
    window.addEventListener("tampere-pulse", onTamperePulse);
    return () => window.removeEventListener("tampere-pulse", onTamperePulse);
  }, []);

  return (
    <>
      {/* Warm atmospheric bloom behind the Nordic Globe (unclipped by globe mask) */}
      <div
        aria-hidden="true"
        className="hidden sm:block absolute -right-24 -bottom-24 sm:w-[85vw] lg:w-[68vw] xl:w-[60vw] aspect-[3/2] pointer-events-none select-none z-[1] blur-3xl"
        style={{
          background:
            "radial-gradient(circle at 55% 52%, rgba(245, 230, 206, 0.72) 0%, rgba(217, 119, 87, 0.16) 40%, rgba(250, 249, 245, 0) 72%)",
        }}
      />

      {/* Right-bottom aligned Nordic Globe with locked Tampere ping */}
      <div
        className="hidden sm:block absolute right-0 bottom-0 sm:w-[72vw] lg:w-auto lg:h-[80%] aspect-[3/2] pointer-events-none select-none z-[1]"
        style={{
          maskImage:
            "linear-gradient(to bottom, rgba(0,0,0,1) 60%, rgba(0,0,0,0.55) 82%, rgba(0,0,0,0) 100%)",
          WebkitMaskImage:
            "linear-gradient(to bottom, rgba(0,0,0,1) 60%, rgba(0,0,0,0.55) 82%, rgba(0,0,0,0) 100%)",
        }}
      >
        <img
          src="/nordic_globe_hero.svg"
          alt=""
          width={2496}
          height={1664}
          decoding="async"
          className="relative w-full h-full object-contain opacity-100 drop-shadow-[0_0_24px_rgba(140,108,74,0.14)]"
          draggable={false}
        />
      </div>

      {/* Elevated interactive Tampere hit & wave layer (above hero whitespace, below header) */}
      <div className="hidden sm:block absolute right-0 bottom-0 sm:w-[72vw] lg:w-auto lg:h-[80%] aspect-[3/2] pointer-events-none select-none z-[15]">
        <button
          ref={dotRef}
          type="button"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={emitWaveFromDot}
          aria-label="Tampere, Finland on the globe"
          className="group pointer-events-auto cursor-pointer absolute -translate-x-1/2 -translate-y-1/2 flex items-center justify-center w-24 h-24 md:w-28 md:h-28 rounded-full focus:outline-none"
          style={{ left: "49.5%", top: "62.5%" }}
        >
          <span className="relative flex h-3 w-3 items-center justify-center">
            <span className="animate-blinker-glow absolute inline-flex h-full w-full rounded-full bg-[var(--accent-rust)] opacity-75" />
            {pulses.map((id) => (
              <span
                key={id}
                aria-hidden="true"
                className="pointer-events-none absolute flex items-center justify-center"
              >
                <span
                  className="animate-tampere-wave absolute rounded-full w-[440px] h-[440px] sm:w-[560px] sm:h-[560px]"
                  style={{
                    background:
                      "radial-gradient(circle, rgba(217,119,87,0) 54%, rgba(217,119,87,0.12) 64%, rgba(217,119,87,0.28) 69%, rgba(217,119,87,0.10) 74%, rgba(217,119,87,0) 82%)",
                  }}
                />
                <span
                  className="animate-tampere-wave-echo opacity-0 absolute rounded-full w-[400px] h-[400px] sm:w-[510px] sm:h-[510px]"
                  style={{
                    background:
                      "radial-gradient(circle, rgba(217,119,87,0) 56%, rgba(217,119,87,0.08) 65%, rgba(217,119,87,0.18) 70%, rgba(217,119,87,0.06) 75%, rgba(217,119,87,0) 82%)",
                  }}
                />
              </span>
            ))}
            <span className="relative inline-flex rounded-full h-3 w-3 bg-[var(--accent-rust)] ring-2 ring-[#faf9f5]/80 transition-transform duration-300 group-hover:scale-125" />
          </span>
        </button>
      </div>
    </>
  );
}
