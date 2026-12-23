export type Choreography = "figure8" | "lagrange" | "binary";
export type EraStatus = "STABLE ERA" | "CHAOTIC ERA" | "TRI-SOLAR SYZYGY";
export type FollowTarget = "system" | "sun0" | "sun1" | "sun2" | "planet";
export type PlanetPhysicsMode = "stable" | "realistic";

export interface TrailPoint {
  x: number;
  y: number;
}

export interface SunBody {
  id: number;
  index: 0 | 1 | 2;
  glyph: string;
  label: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  fx: number;
  fy: number;
  mass: number;
  radius: number;
  phase: number;
  spin: number;
  color: string;
  alive: boolean;
  trail: TrailPoint[];
}

export interface TrisolarisBody {
  glyph: string;
  label: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  fx: number;
  fy: number;
  radius: number;
  alive: boolean;
  fate?: "destroyed" | "ejected";
  trail: TrailPoint[];
}

export interface TransientProbe {
  id: number;
  glyph: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  fx: number;
  fy: number;
  ageMs: number;
  maxAgeMs: number;
  kind: "probe" | "spark";
  trail: TrailPoint[];
}

export interface Shockwave {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  ageMs: number;
  maxAgeMs: number;
  label?: string;
  color: string;
}

export interface ThreeBodyState {
  choreography: Choreography;
  suns: [SunBody, SunBody, SunBody];
  planet: TrisolarisBody;
  probes: TransientProbe[];
  shockwaves: Shockwave[];
  era: EraStatus;
  pairwiseForces: [number, number, number];
  nextId: number;
  camX: number;
  camY: number;
}

const PROBE_GLYPHS = ["α", "λ", "π", "θ", "γ", "∂"];
const SPARK_GLYPHS = ["·", "±", "≈", "→", "′"];

export function getViewportTransform(
  width: number,
  height: number,
  compact: boolean
): { cx: number; cy: number; scale: number } {
  const cx = width * (compact || width < 768 ? 0.5 : 0.65);
  const cy = height * 0.48;
  const scale = compact
    ? Math.min(width * 0.3, height * 0.36)
    : Math.min(width * 0.31, height * 0.36);
  return { cx, cy, scale: Math.max(60, scale) };
}

export function createThreeBodyState(
  choreography: Choreography,
  randomize = false
): ThreeBodyState {
  let suns: [SunBody, SunBody, SunBody];
  let planet: TrisolarisBody;

  if (choreography === "figure8") {
    suns = [
      {
        id: 1,
        index: 0,
        glyph: "Ω",
        label: "SUN I",
        x: -0.97000436,
        y: 0.24308753,
        vx: 0.466203685,
        vy: 0.43236573,
        fx: 0,
        fy: 0,
        mass: 1,
        radius: 17,
        phase: 0,
        spin: 0.65,
        color: "#d97757",
        alive: true,
        trail: [],
      },
      {
        id: 2,
        index: 1,
        glyph: "∑",
        label: "SUN II",
        x: 0.97000436,
        y: -0.24308753,
        vx: 0.466203685,
        vy: 0.43236573,
        fx: 0,
        fy: 0,
        mass: 1,
        radius: 17,
        phase: 2.1,
        spin: -0.55,
        color: "#141413",
        alive: true,
        trail: [],
      },
      {
        id: 3,
        index: 2,
        glyph: "Δ",
        label: "SUN III",
        x: 0,
        y: 0,
        vx: -0.93240737,
        vy: -0.86473146,
        fx: 0,
        fy: 0,
        mass: 1,
        radius: 17,
        phase: 4.2,
        spin: 0.72,
        color: "#b85d3b",
        alive: true,
        trail: [],
      },
    ];
    const r0 = 0.38;
    const vOrb = Math.sqrt(1 / r0) * 0.96;
    planet = {
      glyph: "⊕",
      label: "TRISOLARIS",
      x: suns[0].x + r0,
      y: suns[0].y,
      vx: suns[0].vx,
      vy: suns[0].vy + vOrb,
      fx: 0,
      fy: 0,
      radius: 9,
      alive: true,
      trail: [],
    };
  } else if (choreography === "lagrange") {
    const R = 0.85;
    const v = Math.sqrt(1 / (Math.sqrt(3) * R));
    const angles = [0, (2 * Math.PI) / 3, (4 * Math.PI) / 3];
    const glyphs = ["Ω", "∑", "Δ"];
    const labels = ["SUN I", "SUN II", "SUN III"];

    const colors = ["#d97757", "#141413", "#b85d3b"];

    const makeLagrangeSun = (i: 0 | 1 | 2): SunBody => {
      const a = angles[i];
      return {
        id: i + 1,
        index: i,
        glyph: glyphs[i],
        label: labels[i],
        x: R * Math.cos(a),
        y: R * Math.sin(a),
        vx: -v * Math.sin(a),
        vy: v * Math.cos(a),
        fx: 0,
        fy: 0,
        mass: 1,
        radius: 17,
        phase: i * 2.1,
        spin: i % 2 === 0 ? 0.65 : -0.6,
        color: colors[i],
        alive: true,
        trail: [],
      };
    };

    suns = [makeLagrangeSun(0), makeLagrangeSun(1), makeLagrangeSun(2)];

    planet = {
      glyph: "⊕",
      label: "TRISOLARIS",
      x: 0.26,
      y: 0.08,
      vx: -0.35,
      vy: 0.88,
      fx: 0,
      fy: 0,
      radius: 9,
      alive: true,
      trail: [],
    };
  } else {
    const m0 = 1.0;
    const m1 = 1.0;
    const m2 = 0.75;
    const sep = 0.48;
    const vBin = Math.sqrt((m0 + m1) / (4 * sep));

    const xBary = -0.42;
    const outerR = 1.55;
    const outerX = xBary + outerR;
    const totalM = m0 + m1 + m2;
    const vOuter = Math.sqrt(totalM / outerR) * 0.98;
    const vy01 = -(m2 / totalM) * vOuter;
    const vy2 = ((m0 + m1) / totalM) * vOuter;

    suns = [
      {
        id: 1,
        index: 0,
        glyph: "Ω",
        label: "SUN I",
        x: xBary - sep / 2,
        y: 0,
        vx: 0,
        vy: -vBin + vy01,
        fx: 0,
        fy: 0,
        mass: m0,
        radius: 17,
        phase: 0,
        spin: 0.75,
        color: "#d97757",
        alive: true,
        trail: [],
      },
      {
        id: 2,
        index: 1,
        glyph: "∑",
        label: "SUN II",
        x: xBary + sep / 2,
        y: 0,
        vx: 0,
        vy: vBin + vy01,
        fx: 0,
        fy: 0,
        mass: m1,
        radius: 17,
        phase: 2.0,
        spin: -0.65,
        color: "#141413",
        alive: true,
        trail: [],
      },
      {
        id: 3,
        index: 2,
        glyph: "Δ",
        label: "SUN III",
        x: outerX,
        y: 0,
        vx: 0,
        vy: vy2,
        fx: 0,
        fy: 0,
        mass: m2,
        radius: 15,
        phase: 4.1,
        spin: 0.6,
        color: "#b85d3b",
        alive: true,
        trail: [],
      },
    ];

    const pr = 0.24;
    const pv = Math.sqrt(m2 / pr) * 0.82;
    planet = {
      glyph: "⊕",
      label: "TRISOLARIS",
      x: outerX + pr,
      y: 0,
      vx: 0,
      vy: vy2 + pv,
      fx: 0,
      fy: 0,
      radius: 9,
      alive: true,
      trail: [],
    };
  }

  if (randomize) {
    // 1. Rotate all 3 Suns by a random orientation angle
    const rot = Math.random() * Math.PI * 2;
    const cosR = Math.cos(rot);
    const sinR = Math.sin(rot);
    for (const s of suns) {
      const rx = s.x * cosR - s.y * sinR;
      const ry = s.x * sinR + s.y * cosR;
      const rvx = s.vx * cosR - s.vy * sinR;
      const rvy = s.vx * sinR + s.vy * cosR;
      s.x = rx;
      s.y = ry;
      s.vx = rvx * (0.985 + Math.random() * 0.03);
      s.vy = rvy * (0.985 + Math.random() * 0.03);
      s.mass *= 0.985 + Math.random() * 0.03;
    }

    // Re-zero total center-of-mass momentum so the system stays centered
    let totalM = 0;
    let px = 0;
    let py = 0;
    for (const s of suns) {
      totalM += s.mass;
      px += s.mass * s.vx;
      py += s.mass * s.vy;
    }
    for (const s of suns) {
      s.vx -= px / totalM;
      s.vy -= py / totalM;
    }

    // 2. Place Trisolaris around a random host Sun with minor orbital variation
    const host = suns[Math.floor(Math.random() * 3)];
    const pAngle = Math.random() * Math.PI * 2;
    const pRadius = 0.24 + Math.random() * 0.14;
    const pSpeed = Math.sqrt(host.mass / pRadius) * (0.82 + Math.random() * 0.18);
    const dir = Math.random() < 0.5 ? 1 : -1;
    planet.x = host.x + Math.cos(pAngle) * pRadius;
    planet.y = host.y + Math.sin(pAngle) * pRadius;
    planet.vx = host.vx - Math.sin(pAngle) * pSpeed * dir;
    planet.vy = host.vy + Math.cos(pAngle) * pSpeed * dir;
  }

  const state: ThreeBodyState = {
    choreography,
    suns,
    planet,
    probes: [],
    shockwaves: [],
    era: "STABLE ERA",
    pairwiseForces: [0, 0, 0],
    nextId: 10,
    camX: 0,
    camY: 0,
  };

  updateSunForcesAndEra(state);
  return state;
}

function sunAccelerations(
  pos: Array<{ x: number; y: number }>,
  suns: [SunBody, SunBody, SunBody],
  eps2: number
): Array<{ ax: number; ay: number }> {
  const acc = [
    { ax: 0, ay: 0 },
    { ax: 0, ay: 0 },
    { ax: 0, ay: 0 },
  ];
  for (let i = 0; i < 3; i++) {
    if (!suns[i].alive) continue;
    for (let j = i + 1; j < 3; j++) {
      if (!suns[j].alive) continue;
      const dx = pos[j].x - pos[i].x;
      const dy = pos[j].y - pos[i].y;
      const r2 = dx * dx + dy * dy + eps2;
      const invR3 = 1 / (r2 * Math.sqrt(r2));
      acc[i].ax += suns[j].mass * dx * invR3;
      acc[i].ay += suns[j].mass * dy * invR3;
      acc[j].ax -= suns[i].mass * dx * invR3;
      acc[j].ay -= suns[i].mass * dy * invR3;
    }
  }
  return acc;
}

function rk4SunsStep(
  suns: [SunBody, SunBody, SunBody],
  h: number,
  eps: number
): void {
  const eps2 = eps * eps;

  const p0 = suns.map((s) => ({ x: s.x, y: s.y }));
  const v0 = suns.map((s) => ({ vx: s.vx, vy: s.vy }));
  const a0 = sunAccelerations(p0, suns, eps2);

  const p1 = suns.map((_, i) => ({
    x: p0[i].x + v0[i].vx * (0.5 * h),
    y: p0[i].y + v0[i].vy * (0.5 * h),
  }));
  const v1 = suns.map((_, i) => ({
    vx: v0[i].vx + a0[i].ax * (0.5 * h),
    vy: v0[i].vy + a0[i].ay * (0.5 * h),
  }));
  const a1 = sunAccelerations(p1, suns, eps2);

  const p2 = suns.map((_, i) => ({
    x: p0[i].x + v1[i].vx * (0.5 * h),
    y: p0[i].y + v1[i].vy * (0.5 * h),
  }));
  const v2 = suns.map((_, i) => ({
    vx: v0[i].vx + a1[i].ax * (0.5 * h),
    vy: v0[i].vy + a1[i].ay * (0.5 * h),
  }));
  const a2 = sunAccelerations(p2, suns, eps2);

  const p3 = suns.map((_, i) => ({
    x: p0[i].x + v2[i].vx * h,
    y: p0[i].y + v2[i].vy * h,
  }));
  const v3 = suns.map((_, i) => ({
    vx: v0[i].vx + a2[i].ax * h,
    vy: v0[i].vy + a2[i].ay * h,
  }));
  const a3 = sunAccelerations(p3, suns, eps2);

  for (let i = 0; i < 3; i++) {
    if (!suns[i].alive) continue;
    suns[i].x +=
      (h / 6) * (v0[i].vx + 2 * v1[i].vx + 2 * v2[i].vx + v3[i].vx);
    suns[i].y +=
      (h / 6) * (v0[i].vy + 2 * v1[i].vy + 2 * v2[i].vy + v3[i].vy);
    suns[i].vx +=
      (h / 6) * (a0[i].ax + 2 * a1[i].ax + 2 * a2[i].ax + a3[i].ax);
    suns[i].vy +=
      (h / 6) * (a0[i].ay + 2 * a1[i].ay + 2 * a2[i].ay + a3[i].ay);
  }
}

function testBodyAccel(
  x: number,
  y: number,
  suns: [SunBody, SunBody, SunBody],
  eps2: number,
  tetherRadius?: number
): { ax: number; ay: number } {
  let ax = 0;
  let ay = 0;
  for (let i = 0; i < 3; i++) {
    if (!suns[i].alive) continue;
    const dx = suns[i].x - x;
    const dy = suns[i].y - y;
    const r2 = dx * dx + dy * dy + eps2;
    const invR3 = 1 / (r2 * Math.sqrt(r2));
    ax += suns[i].mass * dx * invR3;
    ay += suns[i].mass * dy * invR3;
  }
  if (tetherRadius !== undefined) {
    const distCenter = Math.hypot(x, y);
    if (distCenter > tetherRadius) {
      const pull = (distCenter - tetherRadius) * 1.4;
      ax -= (x / distCenter) * pull;
      ay -= (y / distCenter) * pull;
    }
  }
  return { ax, ay };
}

function rk4TestBodyStep(
  body: { x: number; y: number; vx: number; vy: number },
  suns: [SunBody, SunBody, SunBody],
  h: number,
  eps: number,
  tetherRadius?: number
): void {
  const eps2 = eps * eps;
  const x0 = body.x;
  const y0 = body.y;
  const vx0 = body.vx;
  const vy0 = body.vy;

  const a0 = testBodyAccel(x0, y0, suns, eps2, tetherRadius);

  const x1 = x0 + vx0 * 0.5 * h;
  const y1 = y0 + vy0 * 0.5 * h;
  const vx1 = vx0 + a0.ax * 0.5 * h;
  const vy1 = vy0 + a0.ay * 0.5 * h;
  const a1 = testBodyAccel(x1, y1, suns, eps2, tetherRadius);

  const x2 = x0 + vx1 * 0.5 * h;
  const y2 = y0 + vy1 * 0.5 * h;
  const vx2 = vx0 + a1.ax * 0.5 * h;
  const vy2 = vy0 + a1.ay * 0.5 * h;
  const a2 = testBodyAccel(x2, y2, suns, eps2, tetherRadius);

  const x3 = x0 + vx2 * h;
  const y3 = y0 + vy2 * h;
  const vx3 = vx0 + a2.ax * h;
  const vy3 = vy0 + a2.ay * h;
  const a3 = testBodyAccel(x3, y3, suns, eps2, tetherRadius);

  body.x += (h / 6) * (vx0 + 2 * vx1 + 2 * vx2 + vx3);
  body.y += (h / 6) * (vy0 + 2 * vy1 + 2 * vy2 + vy3);
  body.vx += (h / 6) * (a0.ax + 2 * a1.ax + 2 * a2.ax + a3.ax);
  body.vy += (h / 6) * (a0.ay + 2 * a1.ay + 2 * a2.ay + a3.ay);
}

function updateSunForcesAndEra(state: ThreeBodyState): void {
  const suns = state.suns;
  for (let i = 0; i < 3; i++) {
    suns[i].fx = 0;
    suns[i].fy = 0;
  }

  const pairs: Array<[number, number, number]> = [
    [0, 1, 0],
    [1, 2, 1],
    [2, 0, 2],
  ];

  for (const [i, j, pIdx] of pairs) {
    const dx = suns[j].x - suns[i].x;
    const dy = suns[j].y - suns[i].y;
    const r2 = dx * dx + dy * dy + 0.0025;
    const r = Math.sqrt(r2);
    const f = (suns[i].mass * suns[j].mass) / r2;
    const fx = f * (dx / r);
    const fy = f * (dy / r);
    suns[i].fx += fx;
    suns[i].fy += fy;
    suns[j].fx -= fx;
    suns[j].fy -= fy;
    state.pairwiseForces[pIdx] = f;
  }

  const p = state.planet;
  p.fx = 0;
  p.fy = 0;
  const pulls: number[] = [];
  for (let i = 0; i < 3; i++) {
    const dx = suns[i].x - p.x;
    const dy = suns[i].y - p.y;
    const r2 = dx * dx + dy * dy + 0.0256;
    const r = Math.sqrt(r2);
    const f = suns[i].mass / r2;
    p.fx += f * (dx / r);
    p.fy += f * (dy / r);
    pulls.push(f);
  }
  pulls.sort((a, b) => b - a);

  const twiceArea = Math.abs(
    (suns[1].x - suns[0].x) * (suns[2].y - suns[0].y) -
      (suns[2].x - suns[0].x) * (suns[1].y - suns[0].y)
  );
  if (twiceArea < 0.14) {
    state.era = "TRI-SOLAR SYZYGY";
  } else if (pulls[0] / Math.max(1e-5, pulls[1]) > 2.4) {
    state.era = "STABLE ERA";
  } else {
    state.era = "CHAOTIC ERA";
  }
}

export function stepThreeBody(
  state: ThreeBodyState,
  rawDt: number,
  width: number,
  height: number,
  compact: boolean,
  followTarget: FollowTarget = "system",
  physicsMode: PlanetPhysicsMode = "realistic"
): void {
  const dt = Math.min(0.025, Math.max(0.001, rawDt));
  const dtMs = dt * 1000;
  const simDt = dt * 0.58;

  let minPlanetDist = Infinity;
  if (state.planet.alive) {
    for (let i = 0; i < 3; i++) {
      const d = Math.hypot(
        state.planet.x - state.suns[i].x,
        state.planet.y - state.suns[i].y
      );
      if (d < minPlanetDist) minPlanetDist = d;
    }
  }

  const subSteps = minPlanetDist < 0.2 ? 16 : 8;
  const h = simDt / subSteps;
  const sunEps = state.choreography === "binary" ? 0.015 : 0.0005;
  const planetEps = physicsMode === "stable" ? 0.16 : 0.015;
  const planetTether = physicsMode === "stable" ? 1.75 : undefined;

  for (let s = 0; s < subSteps; s++) {
    rk4SunsStep(state.suns, h, sunEps);
    if (state.planet.alive) {
      rk4TestBodyStep(state.planet, state.suns, h, planetEps, planetTether);
    }
  }

  const { cx, cy, scale } = getViewportTransform(width, height, compact);

  // Sun–Sun stellar merger collisions in Realistic mode
  if (physicsMode === "realistic") {
    for (let i = 0; i < 3; i++) {
      if (!state.suns[i].alive) continue;
      for (let j = i + 1; j < 3; j++) {
        if (!state.suns[j].alive) continue;
        const d = Math.hypot(
          state.suns[j].x - state.suns[i].x,
          state.suns[j].y - state.suns[i].y
        );
        if (d < 0.065) {
          const survivor =
            state.suns[i].mass >= state.suns[j].mass
              ? state.suns[i]
              : state.suns[j];
          const absorbed =
            survivor === state.suns[i] ? state.suns[j] : state.suns[i];
          const totalM = survivor.mass + absorbed.mass;
          survivor.x =
            (survivor.x * survivor.mass + absorbed.x * absorbed.mass) / totalM;
          survivor.y =
            (survivor.y * survivor.mass + absorbed.y * absorbed.mass) / totalM;
          survivor.vx =
            (survivor.vx * survivor.mass + absorbed.vx * absorbed.mass) / totalM;
          survivor.vy =
            (survivor.vy * survivor.mass + absorbed.vy * absorbed.mass) / totalM;
          survivor.mass = totalM;
          survivor.radius = Math.min(24, 15 + Math.sqrt(totalM) * 2.5);
          absorbed.alive = false;
          absorbed.trail = [];

          const sx = cx + (survivor.x - state.camX) * scale;
          const sy = cy + (survivor.y - state.camY) * scale;
          state.shockwaves.push({
            x: sx,
            y: sy,
            radius: survivor.radius,
            maxRadius: 82,
            ageMs: 0,
            maxAgeMs: 950,
            label: "STELLAR MERGER · Δp = 0",
            color: "#d97757",
          });
          for (let k = 0; k < 6; k++) {
            const a = (k / 6) * Math.PI * 2 + Math.random() * 0.3;
            state.probes.push({
              id: state.nextId++,
              glyph: SPARK_GLYPHS[k % SPARK_GLYPHS.length],
              x: survivor.x,
              y: survivor.y,
              vx: survivor.vx + Math.cos(a) * 0.85,
              vy: survivor.vy + Math.sin(a) * 0.85,
              fx: 0,
              fy: 0,
              ageMs: 0,
              maxAgeMs: 4200,
              kind: "spark",
              trail: [],
            });
          }
        }
      }
    }
  }

  if (state.planet.alive && physicsMode !== "stable") {
    let collidedSunIdx = -1;
    for (let i = 0; i < 3; i++) {
      if (!state.suns[i].alive) continue;
      const d = Math.hypot(
        state.planet.x - state.suns[i].x,
        state.planet.y - state.suns[i].y
      );
      if (d < 0.055) {
        collidedSunIdx = i;
        break;
      }
    }
    if (collidedSunIdx >= 0) {
      const sx = cx + (state.planet.x - state.camX) * scale;
      const sy = cy + (state.planet.y - state.camY) * scale;
      state.shockwaves.push({
        x: sx,
        y: sy,
        radius: 6,
        maxRadius: 48,
        ageMs: 0,
        maxAgeMs: 800,
        label: "TIDAL IMPACT · Δp = 0",
        color: "#d97757",
      });
      for (let k = 0; k < 4; k++) {
        const a = (k / 4) * Math.PI * 2 + Math.random() * 0.4;
        state.probes.push({
          id: state.nextId++,
          glyph: SPARK_GLYPHS[k % SPARK_GLYPHS.length],
          x: state.planet.x,
          y: state.planet.y,
          vx: state.suns[collidedSunIdx].vx + Math.cos(a) * 0.6,
          vy: state.suns[collidedSunIdx].vy + Math.sin(a) * 0.6,
          fx: 0,
          fy: 0,
          ageMs: 0,
          maxAgeMs: 3600,
          kind: "spark",
          trail: [],
        });
      }

      const host = state.suns[(collidedSunIdx + 1) % 3];
      const rOrb = 0.24;
      const vOrb = Math.sqrt(host.mass / rOrb) * 0.82;
      state.planet.x = host.x + rOrb;
      state.planet.y = host.y;
      state.planet.vx = host.vx;
      state.planet.vy = host.vy + vOrb;
      state.planet.trail = [];
    }
  }

  let targetX = 0;
  let targetY = 0;
  if (followTarget === "sun0") {
    targetX = state.suns[0].x;
    targetY = state.suns[0].y;
  } else if (followTarget === "sun1") {
    targetX = state.suns[1].x;
    targetY = state.suns[1].y;
  } else if (followTarget === "sun2") {
    targetX = state.suns[2].x;
    targetY = state.suns[2].y;
  } else if (followTarget === "planet") {
    targetX = state.planet.x;
    targetY = state.planet.y;
  }
  const camLerp = 1 - Math.exp(-5.5 * dt);
  state.camX += (targetX - state.camX) * camLerp;
  state.camY += (targetY - state.camY) * camLerp;

  for (let i = 0; i < 3; i++) {
    state.suns[i].phase += dt * state.suns[i].spin;
    const trail = state.suns[i].trail;
    const last = trail[trail.length - 1];
    if (!last || Math.hypot(state.suns[i].x - last.x, state.suns[i].y - last.y) > 0.015) {
      trail.push({ x: state.suns[i].x, y: state.suns[i].y });
      const cap = compact ? 36 : 52;
      if (trail.length > cap) trail.shift();
    }
  }

  const pTrail = state.planet.trail;
  const pLast = pTrail[pTrail.length - 1];
  if (!pLast || Math.hypot(state.planet.x - pLast.x, state.planet.y - pLast.y) > 0.015) {
    pTrail.push({ x: state.planet.x, y: state.planet.y });
    const pCap = compact ? 28 : 40;
    if (pTrail.length > pCap) pTrail.shift();
  }

  updateSunForcesAndEra(state);

  for (let i = state.probes.length - 1; i >= 0; i--) {
    const pr = state.probes[i];
    pr.ageMs += dtMs;
    if (pr.ageMs >= pr.maxAgeMs) {
      state.probes.splice(i, 1);
      continue;
    }

    for (let s = 0; s < 2; s++) {
      rk4TestBodyStep(pr, state.suns, simDt / 2, 0.12);
    }

    const lastPt = pr.trail[pr.trail.length - 1];
    if (!lastPt || Math.hypot(pr.x - lastPt.x, pr.y - lastPt.y) > 0.016) {
      pr.trail.push({ x: pr.x, y: pr.y });
      if (pr.trail.length > 26) pr.trail.shift();
    }

    if (pr.kind === "probe") {
      let hitSun: SunBody | null = null;
      for (const s of state.suns) {
        if (Math.hypot(pr.x - s.x, pr.y - s.y) < 0.08) {
          hitSun = s;
          break;
        }
      }
      if (hitSun) {
        const sx = cx + (pr.x - state.camX) * scale;
        const sy = cy + (pr.y - state.camY) * scale;
        state.shockwaves.push({
          x: sx,
          y: sy,
          radius: 4,
          maxRadius: 42,
          ageMs: 0,
          maxAgeMs: 750,
          label: "Δp = 0",
          color: "#d97757",
        });
        state.probes.splice(i, 1);
        for (let k = 0; k < 4; k++) {
          const a = (k / 4) * Math.PI * 2 + Math.random() * 0.4;
          state.probes.push({
            id: state.nextId++,
            glyph: SPARK_GLYPHS[k % SPARK_GLYPHS.length],
            x: pr.x,
            y: pr.y,
            vx: hitSun.vx + Math.cos(a) * 0.65,
            vy: hitSun.vy + Math.sin(a) * 0.65,
            fx: 0,
            fy: 0,
            ageMs: 0,
            maxAgeMs: 3800,
            kind: "spark",
            trail: [],
          });
        }
      }
    }
  }

  for (let i = state.shockwaves.length - 1; i >= 0; i--) {
    const sw = state.shockwaves[i];
    sw.ageMs += dtMs;
    const t = Math.min(1, sw.ageMs / sw.maxAgeMs);
    sw.radius = sw.maxRadius * (1 - Math.pow(1 - t, 3));
    if (sw.ageMs >= sw.maxAgeMs) {
      state.shockwaves.splice(i, 1);
    }
  }
}

export function interactAt(
  state: ThreeBodyState,
  screenX: number,
  screenY: number,
  width: number,
  height: number,
  compact: boolean
): void {
  const { cx, cy, scale } = getViewportTransform(width, height, compact);
  const nx = (screenX - cx) / scale + state.camX;
  const ny = (screenY - cy) / scale + state.camY;

  for (const s of state.suns) {
    const sx = cx + (s.x - state.camX) * scale;
    const sy = cy + (s.y - state.camY) * scale;
    if (Math.hypot(screenX - sx, screenY - sy) <= s.radius + 16) {
      state.shockwaves.push({
        x: sx,
        y: sy,
        radius: s.radius,
        maxRadius: 68,
        ageMs: 0,
        maxAgeMs: 850,
        label: "Solar Flare · m→Σmᵢ",
        color: "#d97757",
      });
      const sparksCount = state.probes.filter((p) => p.kind === "spark").length;
      if (sparksCount < 16) {
        const base = Math.random() * Math.PI * 2;
        for (let k = 0; k < 5; k++) {
          const a = base + (k / 5) * Math.PI * 2;
          state.probes.push({
            id: state.nextId++,
            glyph: SPARK_GLYPHS[k % SPARK_GLYPHS.length],
            x: s.x + Math.cos(a) * 0.05,
            y: s.y + Math.sin(a) * 0.05,
            vx: s.vx + Math.cos(a) * 0.72,
            vy: s.vy + Math.sin(a) * 0.72,
            fx: 0,
            fy: 0,
            ageMs: 0,
            maxAgeMs: 4500,
            kind: "spark",
            trail: [],
          });
        }
      }
      return;
    }
  }

  const px = cx + (state.planet.x - state.camX) * scale;
  const py = cy + (state.planet.y - state.camY) * scale;
  if (Math.hypot(screenX - px, screenY - py) <= state.planet.radius + 16) {
    state.shockwaves.push({
      x: px,
      y: py,
      radius: state.planet.radius,
      maxRadius: 54,
      ageMs: 0,
      maxAgeMs: 800,
      label: state.era,
      color: "#d97757",
    });
    return;
  }

  const probeCount = state.probes.filter((p) => p.kind === "probe").length;
  if (probeCount >= 10) {
    const oldestIdx = state.probes.findIndex((p) => p.kind === "probe");
    if (oldestIdx >= 0) state.probes.splice(oldestIdx, 1);
  }

  let nearestSun = state.suns[0];
  let bestD = Infinity;
  for (const s of state.suns) {
    const d = Math.hypot(nx - s.x, ny - s.y);
    if (d < bestD) {
      bestD = d;
      nearestSun = s;
    }
  }
  const rx = nx - nearestSun.x;
  const ry = ny - nearestSun.y;
  const r = Math.max(0.18, Math.hypot(rx, ry));
  const vOrb = Math.sqrt(nearestSun.mass / r) * 0.86;

  state.probes.push({
    id: state.nextId++,
    glyph: PROBE_GLYPHS[state.nextId % PROBE_GLYPHS.length],
    x: nx,
    y: ny,
    vx: (-ry / r) * vOrb,
    vy: (rx / r) * vOrb,
    fx: 0,
    fy: 0,
    ageMs: 0,
    maxAgeMs: 9000,
    kind: "probe",
    trail: [{ x: nx, y: ny }],
  });

  state.shockwaves.push({
    x: screenX,
    y: screenY,
    radius: 4,
    maxRadius: 48,
    ageMs: 0,
    maxAgeMs: 700,
    label: "F = Gm₁m₂/r²",
    color: "#141413",
  });
}
