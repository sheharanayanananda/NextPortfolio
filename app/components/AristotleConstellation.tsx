"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Choreography,
  EraStatus,
  FollowTarget,
  PlanetPhysicsMode,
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
  "system",
  "sun0",
  "sun1",
  "sun2",
  "planet",
];
const FOLLOW_LABELS: Record<FollowTarget, string> = {
  system: "System",
  sun0: "Sun I",
  sun1: "Sun II",
  sun2: "Sun III",
  planet: "Trisolaris",
};

const PHYSICS_ORDER: PlanetPhysicsMode[] = ["stable", "realistic"];
const PHYSICS_LABELS: Record<PlanetPhysicsMode, string> = {
  stable: "Stable",
  realistic: "Realistic",
};
const SPEED_UNIT_KM_S = 29.7847;
const AU_IN_KM = 149_597_870.7;

function computeDynamicRuler(
  pxPerAU: number,
  unit: "AU" | "km"
): { barPx: number; label: string } {
  const targetPx = 76;
  const unitsPerAU = unit === "AU" ? 1 : AU_IN_KM;
  const rawUnits = (targetPx / Math.max(1, pxPerAU)) * unitsPerAU;

  const exp = Math.floor(Math.log10(Math.max(1e-6, rawUnits)));
  const pow10 = Math.pow(10, exp);
  const norm = rawUnits / pow10;
  const niceNorm = norm < 1.5 ? 1 : norm < 3.5 ? 2 : norm < 7.5 ? 5 : 10;
  const niceUnits = niceNorm * pow10;

  const barPx = Math.max(
    36,
    Math.min(130, (niceUnits / unitsPerAU) * pxPerAU)
  );

  let label: string;
  if (unit === "AU") {
    label = `${niceUnits >= 1 ? niceUnits.toFixed(0) : Number(niceUnits.toPrecision(2))} AU`;
  } else {
    if (niceUnits >= 1e9) label = `${(niceUnits / 1e9).toFixed(niceUnits % 1e9 === 0 ? 0 : 1)}B km`;
    else if (niceUnits >= 1e6) label = `${(niceUnits / 1e6).toFixed(niceUnits % 1e6 === 0 ? 0 : 1)}M km`;
    else label = `${(niceUnits / 1e3).toFixed(0)}K km`;
  }

  return { barPx, label };
}

interface AristotleConstellationProps {
  compact?: boolean;
}

export default function AristotleConstellation({
  compact = false,
}: AristotleConstellationProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const simRef = useRef<ThreeBodyState | null>(null);
  const followRef = useRef<FollowTarget>("system");
  const scaleRef = useRef<number>(0);
  const physicsModeRef = useRef<PlanetPhysicsMode>("stable");
  const scaleUnitRef = useRef<"AU" | "km">("km");
  const scaleLabelRef = useRef<HTMLSpanElement | null>(null);
  const scaleBarRef = useRef<HTMLSpanElement | null>(null);
  const eraRef = useRef<EraStatus>("STABLE ERA");

  const [choreography, setChoreography] = useState<Choreography>("figure8");
  const [followTarget, setFollowTarget] = useState<FollowTarget>("system");
  const [physicsMode, setPhysicsMode] = useState<PlanetPhysicsMode>("stable");
  const [scaleUnit, setScaleUnit] = useState<"AU" | "km">("km");
  const [era, setEra] = useState<EraStatus>("STABLE ERA");

  const handleCyclePhysics = useCallback(() => {
    setPhysicsMode((prev) => {
      const next =
        PHYSICS_ORDER[(PHYSICS_ORDER.indexOf(prev) + 1) % PHYSICS_ORDER.length];
      physicsModeRef.current = next;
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
    simRef.current = createThreeBodyState(choreography, true);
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
      simRef.current = createThreeBodyState("figure8");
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

    const drawSun = (
      s: SunBody,
      sx: number,
      sy: number,
      isHovered: boolean,
      effectiveScale: number
    ) => {
      ctx.save();
      const r = s.radius * 0.78 * effectiveScale;

      ctx.font = `500 ${Math.max(7, Math.round(9 * effectiveScale))}px "JetBrains Mono", monospace`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = "#d97757";
      for (let k = 0; k < CORONA_GLYPHS.length; k++) {
        const a = s.phase + (k / CORONA_GLYPHS.length) * Math.PI * 2;
        ctx.fillText(
          CORONA_GLYPHS[k],
          sx + Math.cos(a) * (r + 3),
          sy + Math.sin(a) * (r + 3)
        );
      }

      ctx.font = `600 ${Math.max(10, Math.round(16 * effectiveScale))}px "Georgia", "Times New Roman", serif`;
      ctx.fillStyle = isHovered ? "#c6613f" : "#d97757";
      ctx.fillText(s.glyph, sx, sy);

      if (isHovered) drawTargetBrackets(sx, sy, r);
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
        stepThreeBody(
          sim,
          dt,
          width,
          height,
          compact,
          followRef.current,
          physicsModeRef.current
        );
        if (sim.era !== eraRef.current) {
          eraRef.current = sim.era;
          setEra(sim.era);
        }
      }

      ctx.clearRect(0, 0, width, height);

      const { cx, cy, scale: baseScale } = getViewportTransform(
        width,
        height,
        compact
      );
      if (scaleRef.current === 0) scaleRef.current = baseScale;

      let targetScale = baseScale;
      if (!compact) {
        const availLeft = Math.max(60, cx - 44);
        const availRight = Math.max(60, width - cx - 44);
        const availTop = Math.max(60, cy - 40);
        const availBottom = Math.max(60, height - cy - 64);

        let fitScale = baseScale * 1.22;
        const bodiesToFit: Array<{ x: number; y: number }> = sim.suns.filter(
          (s) => s.alive
        );
        if (sim.planet.alive) bodiesToFit.push(sim.planet);

        for (const b of bodiesToFit) {
          const dx = b.x - sim.camX;
          const dy = b.y - sim.camY;
          const reqX = (dx >= 0 ? availRight : availLeft) / (Math.abs(dx) + 0.14);
          const reqY = (dy >= 0 ? availBottom : availTop) / (Math.abs(dy) + 0.14);
          fitScale = Math.min(fitScale, reqX, reqY);
        }
        targetScale = Math.max(8, fitScale);
      }
      const zoomRate = targetScale < scaleRef.current ? 8.0 : 3.2;
      const zoomLerp = 1 - Math.exp(-zoomRate * dt);
      scaleRef.current += (targetScale - scaleRef.current) * zoomLerp;
      const scale = scaleRef.current;

      if (scaleBarRef.current && scaleLabelRef.current) {
        const ruler = computeDynamicRuler(scale, scaleUnitRef.current);
        scaleBarRef.current.style.width = `${ruler.barPx.toFixed(1)}px`;
        scaleLabelRef.current.textContent = ruler.label;
      }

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

      // 0. World-space Spacetime Fabric pure-dot matrix (28px at 1x, scales 1:1 with Auto-Zoom)
      const zoomRatio = baseScale > 0 ? scale / baseScale : 1;
      const minDim = Math.min(width, height);
      const bodyScale = Math.max(0.55, Math.min(1.05, minDim / 720));
      const zoomFactor = Math.max(0.85, Math.min(1.2, Math.pow(zoomRatio, 0.35)));
      const effectiveScale = bodyScale * zoomFactor;
      const baseGridSpacing = compact ? 32 : 28;
      const gridSpacing = Math.max(10, baseGridSpacing * zoomRatio);
      const worldOriginX = sim.camX * scale;
      const worldOriginY = sim.camY * scale;
      const startX =
        (((cx - worldOriginX) % gridSpacing) + gridSpacing) % gridSpacing -
        gridSpacing * 3;
      const startY =
        (((cy - worldOriginY) % gridSpacing) + gridSpacing) % gridSpacing -
        gridSpacing * 3;
      const endX = width + gridSpacing * 3;
      const endY = height + gridSpacing * 3;
      const rWell = 105 * zoomRatio;
      const rWell2 = rWell * rWell;
      const alphaMax = 0.48;

      ctx.save();
      for (let gx = startX; gx <= endX; gx += gridSpacing) {
        for (let gy = startY; gy <= endY; gy += gridSpacing) {
          let dispX = 0;
          let dispY = 0;
          let well = 0;

          for (let i = 0; i < 3; i++) {
            if (!sim.suns[i].alive) continue;
            const dx = sunScreen[i].x - gx;
            const dy = sunScreen[i].y - gy;
            const r2 = dx * dx + dy * dy;
            const factor = (alphaMax * sim.suns[i].mass) / (1 + r2 / rWell2);
            dispX += dx * factor;
            dispY += dy * factor;
            well += factor;
          }

          const px = gx + dispX;
          const py = gy + dispY;
          if (px < -6 || px > width + 6 || py < -6 || py > height + 6) continue;

          const wellNorm = Math.min(1, well / 0.52);
          const dotR = Math.max(
            0.7,
            (1.1 + wellNorm * 0.65) * Math.min(1.15, Math.sqrt(zoomRatio))
          );
          const alpha = 0.16 + wellNorm * 0.42;
          ctx.fillStyle = `rgba(20, 20, 19, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(px, py, dotR, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();

      sim.suns.forEach((s, i) => {
        const pts = s.trail;
        if (pts.length < 2) return;
        ctx.save();
        for (let k = 1; k < pts.length; k++) {
          const frac = k / pts.length;
          ctx.beginPath();
          ctx.moveTo(toScreenX(pts[k - 1].x), toScreenY(pts[k - 1].y));
          ctx.lineTo(toScreenX(pts[k].x), toScreenY(pts[k].y));
          ctx.strokeStyle = "#d97757";
          ctx.globalAlpha = 0.06 + frac * 0.74;
          ctx.lineWidth = 0.5 + frac * 1.7;
          ctx.stroke();
        }
        ctx.beginPath();
        ctx.moveTo(
          toScreenX(pts[pts.length - 1].x),
          toScreenY(pts[pts.length - 1].y)
        );
        ctx.lineTo(sunScreen[i].x, sunScreen[i].y);
        ctx.strokeStyle = "#d97757";
        ctx.globalAlpha = 0.85;
        ctx.lineWidth = 2.2;
        ctx.stroke();
        ctx.restore();
      });

      if (sim.planet.alive && sim.planet.trail.length >= 2) {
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
        ctx.strokeStyle = "rgba(20, 20, 19, 0.35)";
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.restore();
      }

      const renderVectors = !compact;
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
            ctx.fillText(
              `${label}=${sim.pairwiseForces[pIdx].toFixed(2)}`,
              mx,
              my - 6
            );
            ctx.restore();
          }
        });
        ctx.restore();

        if (sim.planet.alive) {
          ctx.save();
          ctx.setLineDash([2, 4]);
          ctx.strokeStyle = "rgba(217, 119, 87, 0.34)";
          ctx.lineWidth = 1;
          for (let i = 0; i < 3; i++) {
            if (!sim.suns[i].alive) continue;
            ctx.beginPath();
            ctx.moveTo(planetScreen.x, planetScreen.y);
            ctx.lineTo(sunScreen[i].x, sunScreen[i].y);
            ctx.stroke();
          }
          ctx.restore();
        }

        sim.suns.forEach((s, i) => {
          if (!s.alive) return;
          drawArrow(
            sunScreen[i].x,
            sunScreen[i].y,
            s.fx,
            s.fy,
            "#d97757",
            44
          );
        });
        if (sim.planet.alive) {
          drawArrow(
            planetScreen.x,
            planetScreen.y,
            sim.planet.fx,
            sim.planet.fy,
            "#d97757",
            34
          );
        }
      }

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

      sim.suns.forEach((s, i) => {
        if (!s.alive) return;
        drawSun(s, sunScreen[i].x, sunScreen[i].y, false, effectiveScale);
      });

      if (sim.planet.alive) {
        ctx.save();
        ctx.strokeStyle = "#d97757";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(
          planetScreen.x,
          planetScreen.y,
          sim.planet.radius * effectiveScale + 2,
          0,
          Math.PI * 2
        );
        ctx.stroke();

        ctx.font = `600 ${Math.max(10, Math.round(13 * effectiveScale))}px "Georgia", "Times New Roman", serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "#141413";
        ctx.fillText(sim.planet.glyph, planetScreen.x, planetScreen.y);
        ctx.restore();
      }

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
        <>
          {/* Bottom-Left Controls */}
          <div
            data-no-shatter="true"
            className="hidden md:flex absolute bottom-4 left-4 sm:bottom-6 sm:left-8 z-20 flex-wrap items-center gap-2 max-w-[70%]"
          >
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
              className="px-2.5 py-1 rounded-md border font-mono-anthropic text-[10px] tracking-[0.12em] uppercase transition-colors cursor-pointer bg-[#faf9f5]/90 border-[#d97757]/50 text-[#d97757]"
            >
              Follow: {FOLLOW_LABELS[followTarget]}
            </button>
            <button
              type="button"
              onClick={handleCyclePhysics}
              className={`px-2.5 py-1 rounded-md border font-mono-anthropic text-[10px] tracking-[0.12em] uppercase transition-colors cursor-pointer ${
                physicsMode !== "stable"
                  ? "bg-[#faf9f5]/90 border-[#d97757]/50 text-[#d97757]"
                  : "bg-[#faf9f5]/85 border-[#141413]/20 text-[#141413]/65 hover:text-[#141413]"
              }`}
            >
              Physics: {PHYSICS_LABELS[physicsMode]}
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="px-2.5 py-1 rounded-md border border-[#141413]/20 bg-[#faf9f5]/85 font-mono-anthropic text-[10px] tracking-[0.12em] uppercase text-[#141413]/65 hover:text-[#d97757] hover:border-[#d97757]/40 transition-colors cursor-pointer"
            >
              Reset
            </button>
          </div>

          {/* Bottom-Right Era Badge & Dynamic Ruler */}
          <div
            data-no-shatter="true"
            className="hidden md:flex absolute bottom-4 right-4 sm:bottom-6 sm:right-8 z-20 flex-col items-end gap-1.5"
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
              onClick={() => {
                setScaleUnit((u) => {
                  const next = u === "AU" ? "km" : "AU";
                  scaleUnitRef.current = next;
                  return next;
                });
              }}
              aria-label="Toggle distance unit between AU and kilometers"
              className="group relative flex items-center gap-2.5 py-1 font-mono-anthropic text-[10px] tracking-[0.08em] text-[#141413]/85 hover:text-[#141413] transition-colors cursor-pointer focus:outline-none"
            >
              <span className="pointer-events-none absolute bottom-full right-0 mb-2 whitespace-nowrap rounded-md border border-[#141413]/15 bg-[#faf9f5]/95 px-2.5 py-1 text-[10px] tracking-[0.03em] text-[#141413] shadow-sm opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200">
                {scaleUnit === "AU"
                  ? "1 AU = Earth–Sun distance (~150M km) · Click for km"
                  : "Cosmic scale in kilometers · Click for AU"}
              </span>

              <span
                ref={scaleBarRef}
                className="relative inline-flex items-end justify-between h-2 border-b-[1.5px] border-[#141413]/85"
                style={{ width: "72px" }}
              >
                <span className="w-[1.5px] h-2 bg-[#141413]/85" />
                <span className="w-px h-1 bg-[#141413]/45" />
                <span className="w-px h-1.5 bg-[#141413]/60" />
                <span className="w-px h-1 bg-[#141413]/45" />
                <span className="w-[1.5px] h-2 bg-[#141413]/85" />
              </span>

              <span ref={scaleLabelRef} className="font-semibold">
                50M km
              </span>
            </button>
          </div>
        </>
      )}
    </>
  );
}
