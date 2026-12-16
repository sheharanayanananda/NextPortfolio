"use client";

import { useEffect, useRef } from "react";

interface Ripple {
  x: number;
  y: number;
  startTime: number;
  strength?: number;
  speed?: number;
  band?: number;
  durationMs?: number;
}

const GRID_SPACING = 24;
const CURSOR_RADIUS = 185;
const RIPPLE_SPEED = 320; // px per second
const RIPPLE_BAND = 95;
const RIPPLE_DURATION_MS = 2000;
const MAX_RIPPLES = 6;

export default function SlateHeroCanvas({
  showAmbientGlow = true,
}: {
  showAmbientGlow?: boolean;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    const heroSection = container?.parentElement;
    if (!container || !canvas || !heroSection) return;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = 0;
    let height = 0;
    let dpr = 1;

    let targetX = -9999;
    let targetY = -9999;
    let targetStrength = 0;
    let curX = -9999;
    let curY = -9999;
    let curStrength = 0;
    let hasCursorInit = false;

    const ripples: Ripple[] = [];
    let rafId = 0;
    let isRunning = false;

    const resize = () => {
      const rect = heroSection.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      draw(performance.now());
    };

    const draw = (now: number) => {
      if (width === 0 || height === 0) return;

      // Smoothly interpolate cursor position & strength
      if (hasCursorInit) {
        curX += (targetX - curX) * 0.16;
        curY += (targetY - curY) * 0.16;
      }
      curStrength += (targetStrength - curStrength) * 0.14;

      // Prune expired ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const dur = ripples[i].durationMs ?? RIPPLE_DURATION_MS;
        if (now - ripples[i].startTime >= dur) {
          ripples.splice(i, 1);
        }
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);

      const offsetX = ((width % GRID_SPACING) * 0.5);
      const offsetY = ((height % GRID_SPACING) * 0.5);

      for (let gy = offsetY; gy <= height; gy += GRID_SPACING) {
        for (let gx = offsetX; gx <= width; gx += GRID_SPACING) {
          let drawX = gx;
          let drawY = gy;
          let alpha = 0.12;
          let radius = 1.0;

          // Cursor proximity: darken, slightly enlarge, and subtly pull toward cursor
          if (!reducedMotion && curStrength > 0.005 && hasCursorInit) {
            const dx = curX - gx;
            const dy = curY - gy;
            const distSq = dx * dx + dy * dy;
            if (distSq < CURSOR_RADIUS * CURSOR_RADIUS) {
              const dist = Math.sqrt(distSq);
              const raw = 1 - dist / CURSOR_RADIUS;
              const smooth = raw * raw * (3 - 2 * raw) * curStrength;

              alpha += 0.48 * smooth;
              radius += 0.75 * smooth;

              if (dist > 0.5) {
                const pull = 2.6 * smooth;
                drawX += (dx / dist) * pull;
                drawY += (dy / dist) * pull;
              }
            }
          }

          // Click wave ripples: subtle radial displacement & darkness pulse
          if (!reducedMotion && ripples.length > 0) {
            for (let r = 0; r < ripples.length; r++) {
              const rp = ripples[r];
              const speed = rp.speed ?? RIPPLE_SPEED;
              const band = rp.band ?? RIPPLE_BAND;
              const dur = rp.durationMs ?? RIPPLE_DURATION_MS;
              const ageSec = (now - rp.startTime) / 1000;
              const waveRadius = ageSec * speed;
              const dx = gx - rp.x;
              const dy = gy - rp.y;
              const dist = Math.sqrt(dx * dx + dy * dy);
              const diff = dist - waveRadius;

              if (Math.abs(diff) < band) {
                const bandT = 1 - Math.abs(diff) / band;
                const envelope = bandT * bandT * (3 - 2 * bandT);
                const lifeDecay = Math.max(0, 1 - (now - rp.startTime) / dur);
                const wave = Math.cos((diff / band) * Math.PI * 0.5) * envelope * lifeDecay;

                const boost = rp.strength ?? 1;
                const crest = Math.max(0, wave);
                alpha += 0.28 * boost * crest;
                radius += 0.45 * boost * crest;

                if (dist > 0.5) {
                  const push = 3.5 * boost * Math.sin((diff / band) * Math.PI) * envelope * lifeDecay;
                  drawX += (dx / dist) * push;
                  drawY += (dy / dist) * push;
                }
              }
            }
          }

          ctx.fillStyle = `rgba(20, 20, 19, ${Math.min(0.85, alpha).toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(drawX, drawY, radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    };

    const tick = (now: number) => {
      draw(now);

      const cursorSettled =
        !hasCursorInit ||
        (Math.abs(targetX - curX) < 0.05 &&
          Math.abs(targetY - curY) < 0.05 &&
          Math.abs(targetStrength - curStrength) < 0.004);

      if (cursorSettled && ripples.length === 0) {
        isRunning = false;
        rafId = 0;
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (reducedMotion || isRunning) return;
      isRunning = true;
      rafId = requestAnimationFrame(tick);
    };

    const onPointerMove = (e: PointerEvent) => {
      if (reducedMotion || e.pointerType === "touch") return;
      const rect = heroSection.getBoundingClientRect();
      targetX = e.clientX - rect.left;
      targetY = e.clientY - rect.top;
      if (!hasCursorInit) {
        curX = targetX;
        curY = targetY;
        hasCursorInit = true;
      }
      targetStrength = 1;
      startLoop();
    };

    const onPointerLeave = () => {
      targetStrength = 0;
      startLoop();
    };

    const onPointerDown = (e: PointerEvent) => {
      if (reducedMotion) return;
      const rect = heroSection.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (ripples.length >= MAX_RIPPLES) {
        ripples.shift();
      }
      ripples.push({
        x,
        y,
        startTime: performance.now(),
        strength: 1.25,
        speed: 260,
        band: 135,
        durationMs: 3600,
      });
      startLoop();
    };

    const onTampereWave = (e: Event) => {
      if (reducedMotion) return;
      const custom = e as CustomEvent<{ clientX: number; clientY: number }>;
      if (!custom.detail) return;
      const rect = heroSection.getBoundingClientRect();
      const x = custom.detail.clientX - rect.left;
      const y = custom.detail.clientY - rect.top;
      if (ripples.length >= MAX_RIPPLES) {
        ripples.shift();
      }
      ripples.push({
        x,
        y,
        startTime: performance.now(),
        strength: 1.25,
        speed: 260,
        band: 135,
        durationMs: 3600,
      });
      startLoop();
    };

    const ro = new ResizeObserver(resize);
    ro.observe(heroSection);
    resize();

    heroSection.addEventListener("pointermove", onPointerMove, { passive: true });
    heroSection.addEventListener("pointerleave", onPointerLeave);
    heroSection.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("tampere-pulse-wave", onTampereWave);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      ro.disconnect();
      heroSection.removeEventListener("pointermove", onPointerMove);
      heroSection.removeEventListener("pointerleave", onPointerLeave);
      heroSection.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("tampere-pulse-wave", onTampereWave);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 overflow-hidden"
    >
      {/* Subtle warm ambient paper glow */}
      {showAmbientGlow && (
        <div
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 60% 50% at 50% 48%, rgba(245, 230, 206, 0.42) 0%, rgba(250, 249, 245, 0) 75%)",
          }}
        />
      )}

      {/* Interactive HiDPI dot-grid canvas */}
      <canvas
        ref={canvasRef}
        className="absolute inset-0 w-full h-full"
      />
    </div>
  );
}
