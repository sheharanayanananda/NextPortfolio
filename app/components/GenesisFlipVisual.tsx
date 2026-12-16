"use client";

import { useState, useEffect } from "react";
import GenesisSapling from "./GenesisSapling";

export default function GenesisFlipVisual() {
  const [flipped, setFlipped] = useState(true);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const timer = setInterval(() => {
      setFlipped((prev) => !prev);
    }, 4500);
    return () => clearInterval(timer);
  }, [paused]);

  return (
    <div
      className="relative w-full h-full flex items-center justify-center select-none cursor-pointer"
      style={{ perspective: "1200px" }}
      onClick={() => setFlipped((prev) => !prev)}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      role="button"
      tabIndex={0}
      aria-label="Toggle between Slate Genesis sapling and app icon"
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          setFlipped((prev) => !prev);
        }
      }}
    >
      <div
        className="relative flex items-center justify-center w-[220px] h-[258px] sm:w-[260px] sm:h-[304px] lg:w-[295px] lg:h-[345px]"
        style={{
          transformStyle: "preserve-3d",
          transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)",
          transition: "transform 0.9s cubic-bezier(0.22, 1, 0.36, 1)",
        }}
      >
        {/* Front Face: Animated Sapling */}
        <div
          className="absolute inset-0 flex items-center justify-center"
          style={{ backfaceVisibility: "hidden" }}
        >
          <GenesisSapling className="w-full" />
        </div>

        {/* Back Face: Slate Genesis App Icon */}
        <div
          className="absolute inset-0 flex items-center justify-center"
          style={{
            backfaceVisibility: "hidden",
            transform: "rotateY(180deg)",
          }}
        >
          <img
            src="/slate_genesis_logo.png"
            alt="Slate Genesis App Logo"
            className="w-[240px] h-[240px] sm:w-[290px] sm:h-[290px] lg:w-[330px] lg:h-[330px] rounded-[22.5%] object-contain drop-shadow-[0_14px_32px_rgba(20,20,19,0.14)]"
            draggable={false}
          />
        </div>
      </div>
    </div>
  );
}
