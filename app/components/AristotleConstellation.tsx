"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Choreography,
  EraStatus,
  FollowTarget,
  SunBody,
  ThreeBodyState,
  createThreeBodyState,
  getViewportTransform,
  interactAt,
  stepThreeBody,
} from "../lib/constellationPhysics";

const CORONA_GLYPHS = ["+", "×", "·", "✦", "+", "·"];
const SHOCK_GLYPHS = ["·", "°", "◌", "·", "°", "◌", "·", "°"];

const CHOREOGRAPHY_ORDER: Choreography[] = ["figure8", "lagrange", "binary"];
const CHOREOGRAPHY_LABELS: Record<Choreography, string> = {
  figure8: "Figure-8",
  lagrange: "Lagrange",
  binary: "Binary+1",
};

const FOLLOW_ORDER: FollowTarget[] = [
  "off",
  "system",
  "sun0",
  "sun1",
  "sun2",
  "planet",
];
const FOLLOW_LABELS: Record<FollowTarget, string> = {
  off: "Off",
  system: "System",
  sun0: "Sun I",
  sun1: "Sun II",
  sun2: "Sun III",
  planet: "Trisolaris",
};

interface AristotleConstellationProps {
  compact?: boolean;
}

export default function AristotleConstellation({
  compact = false,
}: AristotleConstellationProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const simRef = useRef<ThreeBodyState | null>(null);
  const showVectorsRef = useRef<boolean>(!compact);
  const followRef = useRef<FollowTarget>("off");
  const autoZoomRef = useRef<boolean>(false);
  const scaleRef = useRef<number>(0);
  const eraRef = useRef<EraStatus>("STABLE ERA");

  const [showVectors, setShowVectors] = useState<boolean>(!compact);
  const [choreography, setChoreography] = useState<Choreography>("binary");
  const [followTarget, setFollowTarget] = useState<FollowTarget>("off");
  const [autoZoom, setAutoZoom] = useState<boolean>(false);
  const [era, setEra] = useState<EraStatus>("STABLE ERA");

  const handleToggleVectors = useCallback(() => {
    setShowVectors((prev) => {
      const next = !prev;
      showVectorsRef.current = next;
      return next;
    });
  }, []);

  const handleToggleAutoZoom = useCallback(() => {
    setAutoZoom((prev) => {
      const next = !prev;
      autoZoomRef.current = next;
      return next;
    });
  }, []);

  const handleCycleFollow = useCallback(() => {
    setFollowTarget((prev) => {
      const next =
        FOLLOW_ORDER[(FOLLOW_ORDER.indexOf(prev) + 1) % FOLLOW_ORDER.length];
      followRef.current = next;
      return next;
    });
  }, []);

  const handleCycleOrbit = useCallback(() => {
    setChoreography((prev) => {
      const next =
        CHOREOGRAPHY_ORDER[
          (CHOREOGRAPHY_ORDER.indexOf(prev) + 1) % CHOREOGRAPHY_ORDER.length
        ];
      simRef.current = createThreeBodyState(next);
      eraRef.current = simRef.current.era;
      setEra(simRef.current.era);
      return next;
    });
  }, []);

  const handleReset = useCallback(() => {
    simRef.current = createThreeBodyState(choreography);
    eraRef.current = simRef.current.era;
    setEra(simRef.current.era);
  }, [choreography]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    let width = 0;
    let height = 0;
    let dpr = 1;
    let rafId = 0;
    let lastTime = performance.now();

    const mouse = { x: -9999, y: -9999, active: false };

    if (!simRef.current) {
      simRef.current = createThreeBodyState("binary");
    }

    const resize = () => {
      const parent = canvas.parentElement;
      width = parent ? parent.clientWidth : window.innerWidth;
      height = parent ? parent.clientHeight : window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const drawArrow = (
      x1: number,
      y1: number,
      fx: number,
      fy: number,
      color: string,
      maxLen = 54
    ) => {
      const mag = Math.hypot(fx, fy);
      if (mag < 0.02) return;
      const len = Math.min(maxLen, 14 + 14 * Math.log1p(mag * 0.85));
      const ux = fx / mag;
      const uy = fy / mag;
      const x2 = x1 + ux * len;
      const y2 = y1 + uy * len;

      ctx.save();
      ctx.strokeStyle = color;
      ctx.fillStyle = color;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      const headLen = 5.5;
      const angle = Math.atan2(uy, ux);
      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.lineTo(
        x2 - headLen * Math.cos(angle - Math.PI / 6),
        y2 - headLen * Math.sin(angle - Math.PI / 6)
      );
      ctx.lineTo(
        x2 - headLen * Math.cos(angle + Math.PI / 6),
        y2 - headLen * Math.sin(angle + Math.PI / 6)
      );
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    const drawTargetBrackets = (x: number, y: number, r: number) => {
      const br = r + 8;
      ctx.save();
      ctx.strokeStyle = "#d97757";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x - br + 4, y - br);
      ctx.lineTo(x - br, y - br);
      ctx.lineTo(x - br, y + br);
      ctx.lineTo(x - br + 4, y + br);
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(x + br - 4, y - br);
      ctx.lineTo(x + br, y - br);
      ctx.lineTo(x + br, y + br);
      ctx.lineTo(x + br - 4, y + br);
      ctx.stroke();
      ctx.restore();
    };

    const drawSun = (s: SunBody, sx: number, sy: number, isHovered: boolean) => {
      ctx.save();

      // Subtle warm parchment disc behind glyph so sweeping trails remain clean
      ctx.fillStyle = "#faf9f5";
      ctx.beginPath();
      ctx.arc(sx, sy, s.radius - 2, 0, Math.PI * 2);
      ctx.fill();

      // Rotating ASCII corona rays
      ctx.font = '500 10px "JetBrains Mono", monospace';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = s.color;
      for (let k = 0; k < CORONA_GLYPHS.length; k++) {
        const a = s.phase + (k / CORONA_GLYPHS.length) * Math.PI * 2;
        const rx = sx + Math.cos(a) * (s.radius + 3);
        const ry = sy + Math.sin(a) * (s.radius + 3);
        ctx.fillText(CORONA_GLYPHS[k], rx, ry);
      }

      // Core glyph at 100% opacity
      ctx.font = '600 20px "Georgia", "Times New Roman", serif';
      ctx.fillStyle = isHovered ? "#d97757" : s.color;
      ctx.fillText(s.glyph, sx, sy);

      if (isHovered) drawTargetBrackets(sx, sy, s.radius);
      ctx.restore();
    };

    const drawHoverCard = (
      sx: number,
      sy: number,
      r: number,
      title: string,
      mass: number,
      vx: number,
      vy: number,
      fx: number,
      fy: number
    ) => {
      const speed = Math.hypot(vx, vy);
      const forceMag = Math.hypot(fx, fy);
      const line1 = title;
      const line2 = `m=${mass.toFixed(2)} M☉   |v|=${speed.toFixed(2)}`;
      const line3 = `|F|=${forceMag.toFixed(2)}   F=Gm₁m₂/r²`;

      const boxW = 204;
      const boxH = 58;
      let tx = sx + r + 16;
      let ty = sy - boxH / 2;
      if (tx + boxW > width - 12) tx = sx - r - boxW - 16;
      if (ty < 12) ty = 12;
      if (ty + boxH > height - 12) ty = height - boxH - 12;

      ctx.save();
      ctx.fillStyle = "#faf9f5";
      ctx.strokeStyle = "#141413";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(tx, ty, boxW, boxH, 8);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = "left";
      ctx.textBaseline = "top";
      ctx.font = '600 10px "JetBrains Mono", monospace';
      ctx.fillStyle = "#d97757";
      ctx.fillText(line1, tx + 10, ty + 8);

      ctx.font = '400 10px "JetBrains Mono", monospace';
      ctx.fillStyle = "#141413";
      ctx.fillText(line2, tx + 10, ty + 24);
      ctx.fillText(line3, tx + 10, ty + 39);
      ctx.restore();
    };

    const render = (now: number) => {
      const rawDt = (now - lastTime) / 1000;
      lastTime = now;
      const dt = rawDt > 0.1 ? 0.016 : Math.max(0.001, rawDt);

      const sim = simRef.current;
      if (!sim) return;

      if (!reducedMotion && !document.hidden) {
        stepThreeBody(sim, dt, width, height, compact, followRef.current);
        if (sim.era !== eraRef.current) {
          eraRef.current = sim.era;
          setEra(sim.era);
        }
      }

      ctx.clearRect(0, 0, width, height);

      const { cx, cy, scale: baseScale } = getViewportTransform(width, height, compact);
      if (scaleRef.current === 0) scaleRef.current = baseScale;

      let targetScale = baseScale;
      if (autoZoomRef.current) {
        let maxDx = 0.85;
        let maxDy = 0.85;
        for (const s of sim.suns) {
          maxDx = Math.max(maxDx, Math.abs(s.x - sim.camX) + 0.18);
          maxDy = Math.max(maxDy, Math.abs(s.y - sim.camY) + 0.18);
        }
        maxDx = Math.max(maxDx, Math.abs(sim.planet.x - sim.camX) + 0.15);
        maxDy = Math.max(maxDy, Math.abs(sim.planet.y - sim.camY) + 0.15);

        const fitX = (width * 0.40) / maxDx;
        const fitY = (height * 0.40) / maxDy;
        targetScale = Math.max(24, Math.min(baseScale, fitX, fitY));
      }
      const zoomLerp = 1 - Math.exp(-3.5 * dt);
      scaleRef.current += (targetScale - scaleRef.current) * zoomLerp;
      const scale = scaleRef.current;

      const toScreenX = (wx: number) => cx + (wx - sim.camX) * scale;
      const toScreenY = (wy: number) => cy + (wy - sim.camY) * scale;

      const sunScreen = sim.suns.map((s) => ({
        x: toScreenX(s.x),
        y: toScreenY(s.y),
      }));
      const planetScreen = {
        x: toScreenX(sim.planet.x),
        y: toScreenY(sim.planet.y),
      };

      // 0. World-space Spacetime Fabric dot grid with gravitational curvature
      const gridSpacing = compact ? 32 : 28;
      const worldOriginX = (sim.camX + sim.driftX) * scale;
      const worldOriginY = (sim.camY + sim.driftY) * scale;
      const startX =
        (((cx - worldOriginX) % gridSpacing) + gridSpacing) % gridSpacing;
      const startY =
        (((cy - worldOriginY) % gridSpacing) + gridSpacing) % gridSpacing;

      ctx.save();
      for (let gx = startX; gx < width; gx += gridSpacing) {
        for (let gy = startY; gy < height; gy += gridSpacing) {
          let dispX = 0;
          let dispY = 0;
          let well = 0;
          for (let i = 0; i < 3; i++) {
            const dx = sunScreen[i].x - gx;
            const dy = sunScreen[i].y - gy;
            const d2 = dx * dx + dy * dy + 1800;
            const d = Math.sqrt(d2);
            const pull = (sim.suns[i].mass * 2400) / d2;
            const frac = Math.min(0.26, pull / d);
            dispX += dx * frac;
            dispY += dy * frac;
            well += pull;
          }

          const wellNorm = Math.min(1, well * 0.45);
          const dotR = 1.05 + wellNorm * 1.1;
          if (wellNorm > 0.25) {
            ctx.fillStyle = `rgba(217, 119, 87, ${(0.18 + wellNorm * 0.32).toFixed(3)})`;
          } else {
            ctx.fillStyle = "rgba(20, 20, 19, 0.16)";
          }
          ctx.beginPath();
          ctx.arc(gx + dispX, gy + dispY, dotR, 0, Math.PI * 2);
          ctx.fill();
        }
      }

      // Faint world-space barycenter marker (0,0)
      const baryX = toScreenX(0);
      const baryY = toScreenY(0);
      if (baryX > -20 && baryX < width + 20 && baryY > -20 && baryY < height + 20) {
        ctx.strokeStyle = "rgba(20, 20, 19, 0.24)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(baryX - 5, baryY);
        ctx.lineTo(baryX + 5, baryY);
        ctx.moveTo(baryX, baryY - 5);
        ctx.lineTo(baryX, baryY + 5);
        ctx.stroke();

        ctx.font = '500 8px "JetBrains Mono", monospace';
        ctx.fillStyle = "rgba(20, 20, 19, 0.32)";
        ctx.textAlign = "left";
        ctx.textBaseline = "top";
        ctx.fillText("0,0", baryX + 6, baryY + 4);
      }
      ctx.restore();

      // Hover hit test
      let hoveredSunIdx: number | null = null;
      let hoveredPlanet = false;
      if (mouse.active) {
        let bestDist = Infinity;
        sim.suns.forEach((s, i) => {
          const d = Math.hypot(sunScreen[i].x - mouse.x, sunScreen[i].y - mouse.y);
          if (d <= s.radius + 18 && d < bestDist) {
            hoveredSunIdx = i;
            bestDist = d;
          }
        });
        const pd = Math.hypot(planetScreen.x - mouse.x, planetScreen.y - mouse.y);
        if (pd <= sim.planet.radius + 18 && pd < bestDist) {
          hoveredSunIdx = null;
          hoveredPlanet = true;
        }
      }

      // 1. Long tapered orbital ribbons for the 3 Suns
      sim.suns.forEach((s, i) => {
        const pts = s.trail;
        if (pts.length < 2) return;
        const isHov = hoveredSunIdx === i;
        ctx.save();
        for (let k = 1; k < pts.length; k++) {
          const frac = k / pts.length;
          ctx.beginPath();
          ctx.moveTo(toScreenX(pts[k - 1].x), toScreenY(pts[k - 1].y));
          ctx.lineTo(toScreenX(pts[k].x), toScreenY(pts[k].y));
          ctx.strokeStyle = s.color;
          ctx.globalAlpha = isHov ? 0.25 + frac * 0.75 : 0.06 + frac * 0.74;
          ctx.lineWidth = isHov ? 0.8 + frac * 2.0 : 0.5 + frac * 1.7;
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.moveTo(
          toScreenX(pts[pts.length - 1].x),
          toScreenY(pts[pts.length - 1].y)
        );
        ctx.lineTo(sunScreen[i].x, sunScreen[i].y);
        ctx.strokeStyle = s.color;
        ctx.globalAlpha = 0.85;
        ctx.lineWidth = 2.2;
        ctx.stroke();
        ctx.restore();
      });

      // Trisolaris delicate hairline trail
      if (sim.planet.trail.length >= 2) {
        ctx.save();
        ctx.setLineDash([2, 4]);
        ctx.beginPath();
        ctx.moveTo(
          toScreenX(sim.planet.trail[0].x),
          toScreenY(sim.planet.trail[0].y)
        );
        for (let k = 1; k < sim.planet.trail.length; k++) {
          ctx.lineTo(
            toScreenX(sim.planet.trail[k].x),
            toScreenY(sim.planet.trail[k].y)
          );
        }
        ctx.lineTo(planetScreen.x, planetScreen.y);
        ctx.strokeStyle = hoveredPlanet
          ? "#d97757"
          : "rgba(20, 20, 19, 0.35)";
        ctx.lineWidth = hoveredPlanet ? 1.3 : 1;
        ctx.stroke();
        ctx.restore();
      }

      // 2. Gravitational triangle & net force vectors
      const renderVectors = showVectorsRef.current || hoveredSunIdx !== null || hoveredPlanet;
      if (renderVectors) {
        const pairs: Array<[number, number, string]> = [
          [0, 1, "F₁₂"],
          [1, 2, "F₂₃"],
          [2, 0, "F₃₁"],
        ];

        ctx.save();
        ctx.setLineDash([3, 5]);
        ctx.strokeStyle = "rgba(20, 20, 19, 0.24)";
        ctx.lineWidth = 1;
        pairs.forEach(([a, b, label], pIdx) => {
          ctx.beginPath();
          ctx.moveTo(sunScreen[a].x, sunScreen[a].y);
          ctx.lineTo(sunScreen[b].x, sunScreen[b].y);
          ctx.stroke();

          if (!compact) {
            const mx = (sunScreen[a].x + sunScreen[b].x) / 2;
            const my = (sunScreen[a].y + sunScreen[b].y) / 2;
            ctx.save();
            ctx.setLineDash([]);
            ctx.font = '500 9px "JetBrains Mono", monospace';
            ctx.fillStyle = "rgba(20, 20, 19, 0.55)";
            ctx.textAlign = "center";
            ctx.textBaseline = "middle";
            ctx.fillText(`${label}=${sim.pairwiseForces[pIdx].toFixed(2)}`, mx, my - 6);
            ctx.restore();
          }
        });
        ctx.restore();

        // 3-way gravitational pull tethers on Trisolaris
        ctx.save();
        ctx.setLineDash([2, 4]);
        ctx.strokeStyle = hoveredPlanet
          ? "rgba(217, 119, 87, 0.72)"
          : "rgba(217, 119, 87, 0.34)";
        ctx.lineWidth = 1;
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.moveTo(planetScreen.x, planetScreen.y);
          ctx.lineTo(sunScreen[i].x, sunScreen[i].y);
          ctx.stroke();
        }
        ctx.restore();

        // Net force arrows on each Sun & Trisolaris
        sim.suns.forEach((s, i) => {
          drawArrow(
            sunScreen[i].x,
            sunScreen[i].y,
            s.fx,
            s.fy,
            "#d97757",
            hoveredSunIdx === i ? 60 : 44
          );
        });
        drawArrow(
          planetScreen.x,
          planetScreen.y,
          sim.planet.fx,
          sim.planet.fy,
          "#d97757",
          34
        );
      }

      // 3. Transient probes & sparks
      for (const pr of sim.probes) {
        const lifeFrac = Math.max(0, 1 - pr.ageMs / pr.maxAgeMs);
        const alpha = lifeFrac < 0.2 ? lifeFrac / 0.2 : 1;
        const px = toScreenX(pr.x);
        const py = toScreenY(pr.y);

        if (pr.trail.length >= 2) {
          ctx.save();
          ctx.globalAlpha = alpha * 0.45;
          ctx.strokeStyle = "#141413";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(toScreenX(pr.trail[0].x), toScreenY(pr.trail[0].y));
          for (let k = 1; k < pr.trail.length; k++) {
            ctx.lineTo(toScreenX(pr.trail[k].x), toScreenY(pr.trail[k].y));
          }
          ctx.lineTo(px, py);
          ctx.stroke();
          ctx.restore();
        }

        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.font =
          pr.kind === "probe"
            ? '400 14px "Georgia", "Times New Roman", serif'
            : '500 11px "JetBrains Mono", monospace';
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = pr.kind === "spark" ? "#d97757" : "#141413";
        ctx.fillText(pr.glyph, px, py);
        ctx.restore();
      }

      // 4. Draw the 3 Suns (100% opacity ASCII/Unicode art)
      sim.suns.forEach((s, i) => {
        drawSun(s, sunScreen[i].x, sunScreen[i].y, hoveredSunIdx === i);
      });

      // Draw Trisolaris
      ctx.save();
      ctx.strokeStyle = "#d97757";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(planetScreen.x, planetScreen.y, sim.planet.radius + 2, 0, Math.PI * 2);
      ctx.stroke();

      ctx.font = '600 14px "Georgia", "Times New Roman", serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = hoveredPlanet ? "#d97757" : "#141413";
      ctx.fillText(sim.planet.glyph, planetScreen.x, planetScreen.y);
      if (hoveredPlanet) {
        drawTargetBrackets(planetScreen.x, planetScreen.y, sim.planet.radius);
      }
      ctx.restore();

      // 5. Shockwaves
      for (const sw of sim.shockwaves) {
        const t = Math.min(1, sw.ageMs / sw.maxAgeMs);
        const alpha = Math.max(0, 1 - t);
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = sw.color;
        ctx.lineWidth = 1.2;
        ctx.setLineDash([3, 5]);
        ctx.beginPath();
        ctx.arc(sw.x, sw.y, sw.radius, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);

        ctx.font = '500 10px "JetBrains Mono", monospace';
        ctx.fillStyle = sw.color;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        for (let k = 0; k < SHOCK_GLYPHS.length; k++) {
          const a = t * 1.4 + (k / SHOCK_GLYPHS.length) * Math.PI * 2;
          ctx.fillText(
            SHOCK_GLYPHS[k],
            sw.x + Math.cos(a) * sw.radius,
            sw.y + Math.sin(a) * sw.radius
          );
        }

        if (sw.label) {
          ctx.font = '600 10px "JetBrains Mono", monospace';
          ctx.fillText(sw.label, sw.x, sw.y - sw.radius - 10);
        }
        ctx.restore();
      }

      // 6. Hover telemetry card
      if (hoveredSunIdx !== null) {
        const s = sim.suns[hoveredSunIdx];
        drawHoverCard(
          sunScreen[hoveredSunIdx].x,
          sunScreen[hoveredSunIdx].y,
          s.radius,
          `${s.label} · ${s.glyph}`,
          s.mass,
          s.vx,
          s.vy,
          s.fx,
          s.fy
        );
      } else if (hoveredPlanet) {
        drawHoverCard(
          planetScreen.x,
          planetScreen.y,
          sim.planet.radius,
          `${sim.planet.label} · ${sim.planet.glyph}`,
          0.01,
          sim.planet.vx,
          sim.planet.vy,
          sim.planet.fx,
          sim.planet.fy
        );
      }

      if (!reducedMotion) {
        rafId = requestAnimationFrame(render);
      }
    };

    const onMouseMove = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left;
      mouse.y = e.clientY - rect.top;
      mouse.active =
        mouse.x >= 0 &&
        mouse.x <= rect.width &&
        mouse.y >= 0 &&
        mouse.y <= rect.height;
    };

    const onMouseLeave = () => {
      mouse.active = false;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("a, button, input, [data-no-shatter]")) return;

      const rect = canvas.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      if (px < 0 || px > rect.width || py < 0 || py > rect.height) return;

      if (simRef.current) {
        interactAt(simRef.current, px, py, width, height, compact);
      }
    };

    const onVisibility = () => {
      lastTime = performance.now();
    };

    resize();
    rafId = requestAnimationFrame(render);

    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("mouseleave", onMouseLeave);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("mouseleave", onMouseLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [compact]);

  return (
    <>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0"
      />

      {!compact && (
        <div
          data-no-shatter="true"
          className="absolute bottom-4 left-4 sm:bottom-6 sm:left-8 z-20 flex flex-wrap items-center gap-2"
        >
          <span
            className={`px-2.5 py-1 rounded-md border font-mono-anthropic text-[10px] tracking-[0.12em] uppercase ${
              era === "STABLE ERA"
                ? "bg-[#faf9f5]/90 border-[#141413]/20 text-[#141413]/80"
                : "bg-[#faf9f5]/90 border-[#d97757]/50 text-[#d97757]"
            }`}
          >
            {era}
          </span>
          <button
            type="button"
            onClick={handleCycleOrbit}
            className="px-2.5 py-1 rounded-md border border-[#141413]/20 bg-[#faf9f5]/90 font-mono-anthropic text-[10px] tracking-[0.12em] uppercase text-[#141413]/75 hover:text-[#d97757] hover:border-[#d97757]/40 transition-colors cursor-pointer"
          >
            Orbit: {CHOREOGRAPHY_LABELS[choreography]}
          </button>
          <button
            type="button"
            onClick={handleCycleFollow}
            className={`px-2.5 py-1 rounded-md border font-mono-anthropic text-[10px] tracking-[0.12em] uppercase transition-colors cursor-pointer ${
              followTarget !== "off"
                ? "bg-[#faf9f5]/90 border-[#d97757]/50 text-[#d97757]"
                : "bg-[#faf9f5]/85 border-[#141413]/20 text-[#141413]/65 hover:text-[#141413]"
            }`}
          >
            Follow: {FOLLOW_LABELS[followTarget]}
          </button>
          <button
            type="button"
            onClick={handleToggleAutoZoom}
            className={`px-2.5 py-1 rounded-md border font-mono-anthropic text-[10px] tracking-[0.12em] uppercase transition-colors cursor-pointer ${
              autoZoom
                ? "bg-[#faf9f5]/90 border-[#d97757]/50 text-[#d97757]"
                : "bg-[#faf9f5]/85 border-[#141413]/20 text-[#141413]/65 hover:text-[#141413]"
            }`}
          >
            Zoom: {autoZoom ? "Auto" : "1x"}
          </button>
          <button
            type="button"
            onClick={handleToggleVectors}
            className={`px-2.5 py-1 rounded-md border font-mono-anthropic text-[10px] tracking-[0.12em] uppercase transition-colors cursor-pointer ${
              showVectors
                ? "bg-[#faf9f5]/90 border-[#d97757]/50 text-[#d97757]"
                : "bg-[#faf9f5]/85 border-[#141413]/20 text-[#141413]/65 hover:text-[#141413]"
            }`}
          >
            Forces: {showVectors ? "On" : "Off"}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="px-2.5 py-1 rounded-md border border-[#141413]/20 bg-[#faf9f5]/85 font-mono-anthropic text-[10px] tracking-[0.12em] uppercase text-[#141413]/65 hover:text-[#d97757] hover:border-[#d97757]/40 transition-colors cursor-pointer"
          >
            Reset
          </button>
        </div>
      )}
    </>
  );
}
