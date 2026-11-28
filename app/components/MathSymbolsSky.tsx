"use client";

import { useEffect, useRef } from "react";

// Mathematical symbols ordered from light/sparse to dense/intricate for the fbm + Bayer dithered sky
const RAMP: [string, "haze" | "cloud" | "bright"][] = [
  [" ", "haze"],
  ["·", "haze"],
  ["−", "haze"],
  ["+", "haze"],
  ["×", "haze"],
  ["÷", "cloud"],
  ["±", "cloud"],
  ["≈", "cloud"],
  ["≠", "cloud"],
  ["∂", "cloud"],
  ["√", "bright"],
  ["π", "bright"],
  ["∑", "bright"],
  ["∫", "bright"],
  ["Ω", "bright"],
];

const STARS = ["∞", "λ", "θ", "Δ", "∇", "∏"];
const CHARS = Array.from(new Set([...RAMP.map((r) => r[0]), ...STARS]));
const SLOTS = ["haze", "cloud", "bright"] as const;
const BRIGHT_SLOT = 2;

const charIndex = (ch: string) => CHARS.indexOf(ch);
const RAMP_GLYPH = RAMP.map(([ch, slot]) => [charIndex(ch), SLOTS.indexOf(slot)]);
const STAR_GLYPH = STARS.map(charIndex);
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map(
  (v) => (v + 0.5) / 16
);

// Aristotle Light Theme on Homepage Warm White Base (#FAF9F5):
// Background: Homepage Warm White (#FAF9F5)
// Slots: Haze: Warm Gray (#8C8982), Cloud: Deep Charcoal (#2E2C29), Bright: Vibrant Terracotta Rust (#D96645)
const THEME = {
  top: [250 / 255, 249 / 255, 245 / 255] as [number, number, number],
  bottom: [250 / 255, 249 / 255, 245 / 255] as [number, number, number],
  slots: [
    [0x8c / 255, 0x89 / 255, 0x82 / 255, 0.32], // haze: #8C8982 (clean secondary math symbols)
    [0x2e / 255, 0x2c / 255, 0x29 / 255, 0.58], // cloud: #2E2C29 (deep charcoal ink cloud)
    [0xd9 / 255, 0x66 / 255, 0x45 / 255, 0.92], // bright: #D96645 (vibrant Terracotta Rust accent)
  ] as [number, number, number, number][],
};

const VERT = `#version 300 es
void main() {
  vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2));
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}`;

const CELL_FRAG = `#version 300 es
precision highp float;
precision highp int;
uniform vec2 uGrid;
uniform vec2 uCell;
uniform float uH;
uniform float uDrift;
uniform float uShift;
uniform ivec2 uStarOff;
uniform int uTwinkle;
uniform float uTw;
uniform sampler2D uData;
out vec4 outCell;

const int GLYPH[${RAMP.length}] = int[](${RAMP_GLYPH.map((g) => g[0]).join(", ")});
const int SLOT[${RAMP.length}] = int[](${RAMP_GLYPH.map((g) => g[1]).join(", ")});
const int STAR[${STARS.length}] = int[](${STAR_GLYPH.join(", ")});
const float BAYER[16] = float[](${BAYER.map((v) => v.toFixed(5)).join(", ")});

float hash(int x, int y) {
  uint h = uint(x) * 374761393u + uint(y) * 668265263u;
  h = (h ^ (h >> 13u)) * 1274126177u;
  return float(h ^ (h >> 16u)) / 4294967295.0;
}

float noise(float x, float y) {
  float xi = floor(x);
  float yi = floor(y);
  float xf = x - xi;
  float yf = y - yi;
  float u = xf * xf * (3.0 - 2.0 * xf);
  float v = yf * yf * (3.0 - 2.0 * yf);
  int ix = int(xi);
  int iy = int(yi);
  float a = hash(ix, iy);
  float b = hash(ix + 1, iy);
  float c = hash(ix, iy + 1);
  float d = hash(ix + 1, iy + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

float fbm(float x, float y) {
  float s = 0.0;
  float a = 0.5;
  for (int k = 0; k < 5; k++) {
    s += a * noise(x, y);
    x = x * 2.03 + 11.7;
    y = y * 2.03 + 3.1;
    a *= 0.5;
  }
  return s;
}

float density(float fi, float fj) {
  float v = fj * uCell.y / uH;
  float x = (fi + uDrift) * uCell.x / uH;
  float y = (fj + uShift) * uCell.y / uH;
  float band = smoothstep(0.06, 0.50, v) * (1.0 - smoothstep(0.90, 1.10, v))
             + 0.35 * smoothstep(0.0, 0.28, v) * (1.0 - smoothstep(0.28, 0.48, v));
  return smoothstep(0.36, 0.62, fbm(x * 1.792, y * 4.0 + 2.0) * (0.86 + band * 0.45));
}

void main() {
  int i = int(gl_FragCoord.x);
  int j = int(gl_FragCoord.y);
  float fi = float(i);
  float fj = float(j);
  float v = fj * uCell.y / uH;

  vec4 data = texelFetch(uData, ivec2(i, j), 0);
  float w = data.g;
  float lit = 0.55 + 0.45 * smoothstep(0.45, 0.8, fbm((fi + uDrift) * uCell.x / uH * 3.92 + 5.0, (fj + uShift) * uCell.y / uH * 7.0));

  float d0;
  float hole = 0.0;
  float rim = 0.0;
  if (w > 0.0 || data.b != 0.0 || data.a != 0.0) {
    float n = noise(fi * 0.22 + uTw, fj * 0.45 - uTw);
    float m = noise(fi * 0.22 - uTw + 9.0, fj * 0.45 + uTw);
    d0 = density(fi - data.b - (n - 0.5) * 6.0 * w, fj - data.a - (m - 0.5) * 3.0 * w);
    hole = smoothstep(0.1, 0.6, w + (n - 0.5) * 0.7 * w);
    rim = smoothstep(0.01, 0.12, w) * (1.0 - smoothstep(0.15, 0.4, w)) * d0;
  } else {
    d0 = density(fi, fj);
  }

  float base = 0.01 + 0.08 * v * v;
  float L = base + d0 * (0.42 + 0.36 * lit);

  if (hole > 0.0 || rim > 0.0) {
    L = min(1.0, L) * (1.0 - 0.9 * hole) + 0.06 * hole + 0.45 * rim;
  }

  // Subtle twinkling mathematical constants in sparse regions
  if (d0 < 0.08 && L < 0.28) {
    int si = i + uStarOff.x;
    int sj = j + uStarOff.y;
    if (hash(si * 7 + 1, sj * 13 + 5) > 0.990 && hash(si, sj + uTwinkle * 31) < 0.72) {
      int g = STAR[min(${STARS.length - 1}, int(hash(sj, si) * ${STARS.length}.0))];
      outCell = vec4(float(g) / 255.0, ${BRIGHT_SLOT}.0 / 255.0, 1.0, 1.0);
      return;
    }
  }

  float xq = clamp(L, 0.0, 0.999) * ${RAMP.length - 1}.0;
  float lo = floor(xq);
  int k = int(lo) + (xq - lo > BAYER[((j & 3) << 2) | (i & 3)] ? 1 : 0);
  outCell = k == 0 ? vec4(0.0) : vec4(float(GLYPH[k]) / 255.0, float(SLOT[k]) / 255.0, 1.0, 1.0);
}`;

const SCREEN_FRAG = `#version 300 es
precision highp float;
precision highp int;
uniform sampler2D uCells;
uniform sampler2D uAtlas;
uniform ivec2 uGlyph;
uniform float uHeight;
uniform vec3 uTop;
uniform vec3 uBottom;
uniform vec4 uSlot[${SLOTS.length}];
out vec4 outColor;

void main() {
  vec2 p = vec2(gl_FragCoord.x, uHeight - gl_FragCoord.y);
  vec3 col = vec3(0.980392, 0.976471, 0.960784); // Homepage warm white #FAF9F5
  ivec2 px = ivec2(p);
  ivec2 cell = px / uGlyph;
  vec4 c = texelFetch(uCells, cell, 0);
  if (c.b > 0.5) {
    ivec2 sub = px - cell * uGlyph;
    float cov = texelFetch(uAtlas, ivec2(int(c.r * 255.0 + 0.5) * uGlyph.x + sub.x, sub.y), 0).a;
    vec4 s = uSlot[int(c.g * 255.0 + 0.5)];
    col = mix(col, s.rgb, s.a * cov);
  }
  outColor = vec4(col, 1.0);
}`;

export default function MathSymbolsSky({ className = "" }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext("webgl2", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
    });
    if (!gl) return;

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    let W = 0;
    let H = 0;
    let dpr = 1;
    let fontPx = 12;
    let gw = 8;
    let gh = 14;
    let cw = 8;
    let lh = 14;
    let cols = 0;
    let rows = 0;

    const atlas = document.createElement("canvas");
    const actx = atlas.getContext("2d");
    if (!actx) return;

    const MONO = 'ui-monospace, "SF Mono", SFMono-Regular, Menlo, Consolas, monospace';
    const glyphFont = () => `${(fontPx * dpr).toFixed(2)}px ${MONO}`;

    const compile = (type: number, src: string) => {
      const s = gl.createShader(type);
      if (!s) throw new Error("Shader creation failed");
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
        throw new Error(gl.getShaderInfoLog(s) || "Shader compile error");
      }
      return s;
    };

    const createProgram = (frag: string, names: string[]) => {
      const p = gl.createProgram();
      if (!p) throw new Error("Program creation failed");
      gl.attachShader(p, compile(gl.VERTEX_SHADER, VERT));
      gl.attachShader(p, compile(gl.FRAGMENT_SHADER, frag));
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) {
        throw new Error(gl.getProgramInfoLog(p) || "Program link error");
      }
      const u: Record<string, WebGLUniformLocation | null> = {};
      for (const name of names) {
        u[name] = gl.getUniformLocation(p, name);
      }
      return { p, u };
    };

    const createTex = (unit: number, filter: number) => {
      const t = gl.createTexture();
      gl.activeTexture(gl.TEXTURE0 + unit);
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      return t;
    };

    let cellProg: ReturnType<typeof createProgram>;
    let screenProg: ReturnType<typeof createProgram>;
    let dataTex: WebGLTexture | null;
    let cellsTex: WebGLTexture | null;
    let atlasTex: WebGLTexture | null;
    let fbo: WebGLFramebuffer | null;
    let vao: WebGLVertexArrayObject | null;

    try {
      cellProg = createProgram(CELL_FRAG, [
        "uGrid",
        "uCell",
        "uH",
        "uDrift",
        "uShift",
        "uStarOff",
        "uTwinkle",
        "uTw",
        "uData",
      ]);
      screenProg = createProgram(SCREEN_FRAG, [
        "uCells",
        "uAtlas",
        "uGlyph",
        "uHeight",
        "uTop",
        "uBottom",
        "uSlot",
      ]);
      dataTex = createTex(0, gl.NEAREST);
      cellsTex = createTex(2, gl.NEAREST);
      atlasTex = createTex(3, gl.NEAREST);
      fbo = gl.createFramebuffer();
      vao = gl.createVertexArray();
    } catch {
      return;
    }

    let packed = new Float32Array(0);
    let wake = new Float32Array(0);
    let pushX = new Float32Array(0);
    let pushY = new Float32Array(0);

    const measureAndBuild = () => {
      const rect = canvas.getBoundingClientRect();
      W = Math.max(1, rect.width);
      H = Math.max(1, rect.height);
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);

      fontPx = Math.max(9, Math.min(13, W / 90));
      actx.font = glyphFont();
      gw = Math.max(4, Math.round(actx.measureText("M").width * 1.15));
      gh = Math.max(6, Math.round(fontPx * dpr * 1.25));
      cw = gw / dpr;
      lh = gh / dpr;
      cols = Math.max(1, Math.ceil(canvas.width / gw));
      rows = Math.max(1, Math.ceil(canvas.height / gh));

      // Build glyph atlas
      atlas.width = CHARS.length * gw;
      atlas.height = gh;
      actx.clearRect(0, 0, atlas.width, atlas.height);
      actx.font = glyphFont();
      actx.textAlign = "center";
      actx.textBaseline = "middle";
      actx.fillStyle = "#fff";
      CHARS.forEach((ch, k) => {
        actx.save();
        actx.beginPath();
        actx.rect(k * gw, 0, gw, gh);
        actx.clip();
        actx.fillText(ch, k * gw + gw / 2, gh / 2);
        actx.restore();
      });

      gl.activeTexture(gl.TEXTURE3);
      gl.bindTexture(gl.TEXTURE_2D, atlasTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas);

      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, cellsTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, cols, rows, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);

      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, cellsTex, 0);

      packed = new Float32Array(cols * rows * 4);
      wake = new Float32Array(cols * rows);
      pushX = new Float32Array(cols * rows);
      pushY = new Float32Array(cols * rows);
    };

    measureAndBuild();
    const ro = new ResizeObserver(() => measureAndBuild());
    ro.observe(canvas);

    // Interactive cursor wake/parting
    let pointerX = -9999;
    let pointerY = -9999;
    let lastPointerX = -9999;
    let lastPointerY = -9999;
    let pointerActive = false;

    const onPointerMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (x >= 0 && x <= rect.width && y >= 0 && y <= rect.height) {
        if (!pointerActive) {
          lastPointerX = x;
          lastPointerY = y;
        }
        pointerX = x;
        pointerY = y;
        pointerActive = true;
      } else {
        pointerActive = false;
      }
    };

    const onPointerLeave = () => {
      pointerActive = false;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    canvas.addEventListener("pointerleave", onPointerLeave);

    let isVisible = true;
    const io = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0.02 }
    );
    io.observe(canvas);

    const onVisibilityChange = () => {
      isVisible = !document.hidden;
    };
    document.addEventListener("visibilitychange", onVisibilityChange);

    let rafId = 0;
    const startTime = performance.now();
    let lastTime = startTime;

    const renderFrame = (now: number) => {
      const dt = Math.min(0.05, (now - lastTime) / 1000);
      lastTime = now;

      const elapsed = motionQuery.matches ? 0 : (now - startTime) / 1000;
      const drift = elapsed * 2.4;
      const shift = Math.sin(elapsed * 0.25) * 1.5;
      const twinkle = Math.floor(elapsed * 1.4);

      const decay = Math.exp(-dt * 2.6);
      const vx = pointerActive ? (pointerX - lastPointerX) / Math.max(dt, 0.008) : 0;
      const vy = pointerActive ? (pointerY - lastPointerY) / Math.max(dt, 0.008) : 0;
      lastPointerX = pointerX;
      lastPointerY = pointerY;

      const radiusCells = 7;
      const pc = pointerX / cw;
      const pr = pointerY / lh;

      for (let idx = 0; idx < cols * rows; idx++) {
        wake[idx] *= decay;
        pushX[idx] *= decay;
        pushY[idx] *= decay;
      }

      if (pointerActive) {
        const c0 = Math.max(0, Math.floor(pc - radiusCells));
        const c1 = Math.min(cols - 1, Math.ceil(pc + radiusCells));
        const r0 = Math.max(0, Math.floor(pr - radiusCells * 0.6));
        const r1 = Math.min(rows - 1, Math.ceil(pr + radiusCells * 0.6));
        const speed = Math.min(1, Math.hypot(vx, vy) / 700 + 0.35);

        for (let r = r0; r <= r1; r++) {
          for (let c = c0; c <= c1; c++) {
            const dx = c - pc;
            const dy = (r - pr) * (lh / cw);
            const dist = Math.hypot(dx, dy);
            if (dist < radiusCells) {
              const falloff = 1 - dist / radiusCells;
              const strength = falloff * falloff * speed;
              const idx = r * cols + c;
              wake[idx] = Math.min(1, wake[idx] + strength * 0.65);
              if (dist > 0.01) {
                pushX[idx] += (dx / dist) * strength * 2.5;
                pushY[idx] += (dy / dist) * strength * 1.5;
              }
            }
          }
        }
      }

      for (let idx = 0; idx < cols * rows; idx++) {
        const p4 = idx * 4;
        packed[p4] = 0;
        packed[p4 + 1] = wake[idx];
        packed[p4 + 2] = pushX[idx];
        packed[p4 + 3] = pushY[idx];
      }

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, dataTex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, cols, rows, 0, gl.RGBA, gl.FLOAT, packed);

      gl.bindVertexArray(vao);

      // Pass 1: Compute cells
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.viewport(0, 0, cols, rows);
      gl.useProgram(cellProg.p);
      gl.uniform2f(cellProg.u.uGrid, cols, rows);
      gl.uniform2f(cellProg.u.uCell, cw, lh);
      gl.uniform1f(cellProg.u.uH, H);
      gl.uniform1f(cellProg.u.uDrift, drift);
      gl.uniform1f(cellProg.u.uShift, shift);
      gl.uniform2i(cellProg.u.uStarOff, Math.floor(elapsed * 0.4), 0);
      gl.uniform1i(cellProg.u.uTwinkle, twinkle);
      gl.uniform1f(cellProg.u.uTw, elapsed * 0.8);
      gl.uniform1i(cellProg.u.uData, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      // Pass 2: Composite to screen
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.useProgram(screenProg.p);
      gl.uniform1i(screenProg.u.uCells, 2);
      gl.uniform1i(screenProg.u.uAtlas, 3);
      gl.uniform2i(screenProg.u.uGlyph, gw, gh);
      gl.uniform1f(screenProg.u.uHeight, canvas.height);
      gl.uniform3fv(screenProg.u.uTop, THEME.top);
      gl.uniform3fv(screenProg.u.uBottom, THEME.bottom);
      gl.uniform4fv(screenProg.u.uSlot, THEME.slots.flat());
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      if (!isVisible) {
        lastTime = now;
        return;
      }
      renderFrame(now);
    };

    renderFrame(performance.now());
    if (!motionQuery.matches) {
      rafId = requestAnimationFrame(tick);
    }

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{ backgroundColor: "#faf9f5" }}
      className={`absolute inset-0 w-full h-full pointer-events-none select-none bg-[#faf9f5] ${className}`}
    />
  );
}
