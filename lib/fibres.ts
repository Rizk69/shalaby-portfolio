/**
 * Shared renderer for the site's fibre-optic sculpture: a sphere of glowing
 * strands that can also stretch into a flowing tail. Used by the full-page
 * FibreStage and the small AICore in the floating button.
 */

export type CoreState = "idle" | "listening" | "thinking" | "speaking";

export interface Fibre {
  x: number;
  y: number;
  z: number;
  len: number;
  twist: number;
  phase: number;
  teal: boolean;
  pulse: boolean;
}

export interface FibreView {
  /** Screen centre and radius, in CSS pixels. */
  cx: number;
  cy: number;
  R: number;
  /** Running time in seconds (drives breathing, swirl and waves). */
  t: number;
  yaw: number;
  pitch: number;
  /** 1 = sphere, 0 = tail streaming along `angle`. */
  spread: number;
  /** Tail direction on screen, in radians (0 = right, positive = down). */
  angle: number;
  /** Tail length, in sphere radii. */
  tail: number;
  /** 0..1 fibre length, for the opening bloom. */
  grow: number;
  think: number;
  speak: number;
  /** Overall brightness, 0..1. */
  alpha: number;
}

const BUCKETS = 8;
export const TAU = Math.PI * 2;
export const frac = (n: number) => n - Math.floor(n);
export const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));

/** Fibres spread evenly over a sphere, with a stable per-fibre "random". */
export function createFibres(count: number): Fibre[] {
  const golden = Math.PI * (3 - Math.sqrt(5));
  return Array.from({ length: count }, (_, i) => {
    const y = 1 - ((i + 0.5) / count) * 2;
    const ring = Math.sqrt(1 - y * y);
    const theta = golden * i;
    const r1 = frac(Math.sin(i * 12.9898) * 43758.5453);
    const r2 = frac(Math.sin(i * 78.233) * 12345.678);
    return {
      x: Math.cos(theta) * ring,
      y,
      z: Math.sin(theta) * ring,
      len: 0.7 + 0.32 * r1,
      twist: 0.8 + 0.4 * r2,
      phase: r1 * TAU,
      teal: r2 > 0.8,
      pulse: i % 4 === 0,
    };
  });
}

/** Draws one frame. Assumes the context is already scaled to CSS pixels. */
export function drawFibres(ctx: CanvasRenderingContext2D, fibres: Fibre[], v: FibreView) {
  if (v.alpha < 0.01 || v.R < 1) return;
  const { cx, cy, R } = v;
  const cam = 3.2;
  const cyw = Math.cos(v.yaw);
  const syw = Math.sin(v.yaw);
  const cp = Math.cos(v.pitch);
  const sp = Math.sin(v.pitch);
  const ax = Math.cos(v.angle);
  const ay = Math.sin(v.angle);
  const tailW = 1 - clamp(v.spread, 0, 1);
  const grow = 1 - (1 - clamp(v.grow, 0, 1)) ** 3;

  // Projection scratch values (no allocation per point).
  let sx = 0;
  let sy = 0;
  let sz = 0;
  let sk = 1;
  const place = (x: number, y: number, z: number, phase: number) => {
    // Object space -> world (yaw around Y, then pitch around X).
    const x1 = x * cyw + z * syw;
    const z1 = -x * syw + z * cyw;
    let wx = x1;
    let wy = y * cp - z1 * sp;
    let wz = y * sp + z1 * cp;
    if (tailW > 0.001) {
      // Comb every point towards the tail axis, keeping some of its spread,
      // with a slow wave across the strands.
      const m = Math.hypot(wx, wy, wz);
      const wave = 0.24 * m * Math.sin(v.t * 1.1 + m * 2.6 + phase);
      const tx = (ax * 0.9 * m + wx * 0.3) * v.tail - ay * wave;
      const ty = (ay * 0.9 * m + wy * 0.3) * v.tail + ax * wave;
      const tz = wz * 0.3 * v.tail;
      wx += (tx - wx) * tailW;
      wy += (ty - wy) * tailW;
      wz += (tz - wz) * tailW;
    }
    sz = Math.max(-2, wz);
    sk = cam / (cam + sz);
    sx = cx + wx * R * sk;
    sy = cy + wy * R * sk;
  };

  ctx.globalCompositeOperation = "lighter";

  // Inner glow at the root.
  const gr = R * (0.45 + 0.3 * v.spread);
  const glow = ctx.createRadialGradient(cx, cy, 0, cx, cy, gr);
  glow.addColorStop(0, `rgba(19,185,253,${(0.2 + v.think * 0.18 + v.speak * 0.22) * v.alpha * grow})`);
  glow.addColorStop(1, "rgba(19,185,253,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(cx - gr, cy - gr, gr * 2, gr * 2);

  const lines = Array.from({ length: BUCKETS * 2 }, () => new Path2D());
  const tips = Array.from({ length: BUCKETS * 2 }, () => new Path2D());
  const pulses = new Path2D();
  const swirl = 1.3 + 0.25 * Math.sin(v.t * 0.35) + v.think * 0.6;
  const scale = clamp(R / 120, 0.6, 1.5);

  for (const f of fibres) {
    const breathe =
      1 +
      0.035 * Math.sin(v.t * 1.2 + f.phase) +
      v.speak * 0.17 * Math.max(0, Math.sin(v.t * 7 - f.y * 6 + f.phase * 0.15));
    const L = f.len * breathe * grow;
    const a1 = swirl * f.twist * 0.22;
    const a2 = swirl * f.twist;

    place(f.x * 0.12 * grow, f.y * 0.12 * grow, f.z * 0.12 * grow, f.phase);
    const x0 = sx;
    const y0 = sy;

    let c = Math.cos(a1);
    let s = Math.sin(a1);
    place((f.x * c + f.z * s) * L * 0.55, f.y * L * 0.55, (-f.x * s + f.z * c) * L * 0.55, f.phase);
    const x1 = sx;
    const y1 = sy;

    c = Math.cos(a2);
    s = Math.sin(a2);
    place((f.x * c + f.z * s) * L, f.y * L, (-f.x * s + f.z * c) * L, f.phase);
    const x2 = sx;
    const y2 = sy;

    // Nearer fibres are brighter: bucket 0 = back, BUCKETS-1 = front.
    const b = clamp(Math.floor((1 - (sz + 1.1) / 2.2) * BUCKETS), 0, BUCKETS - 1);
    const slot = b + (f.teal ? BUCKETS : 0);
    lines[slot].moveTo(x0, y0);
    lines[slot].quadraticCurveTo(x1, y1, x2, y2);
    const tr = (0.45 + 0.85 * (b / (BUCKETS - 1))) * sk * scale;
    tips[slot].moveTo(x2 + tr, y2);
    tips[slot].arc(x2, y2, tr, 0, TAU);

    // Light travelling outwards along some fibres while thinking.
    if (f.pulse && v.think > 0.02) {
      const u = frac(v.t * 0.55 + f.phase / TAU);
      const w = 1 - u;
      const qx = w * w * x0 + 2 * u * w * x1 + u * u * x2;
      const qy = w * w * y0 + 2 * u * w * y1 + u * u * y2;
      const qr = 1.5 * sk * scale;
      pulses.moveTo(qx + qr, qy);
      pulses.arc(qx, qy, qr, 0, TAU);
    }
  }

  ctx.lineCap = "round";
  const energy = (1 + v.speak * 0.45 + v.think * 0.3) * v.alpha;
  for (let slot = 0; slot < BUCKETS * 2; slot++) {
    const depth = (slot % BUCKETS) / (BUCKETS - 1);
    const teal = slot >= BUCKETS;
    const a = Math.min(1, (0.06 + 0.34 * depth ** 1.5) * energy);
    ctx.lineWidth = Math.max(0.4, (0.35 + 0.5 * depth) * scale);
    ctx.strokeStyle = teal ? `rgba(0,180,171,${a})` : `rgba(19,185,253,${a})`;
    ctx.stroke(lines[slot]);
    const ta = Math.min(1, (0.2 + 0.8 * depth) * energy);
    ctx.fillStyle = teal ? `rgba(120,245,230,${ta})` : `rgba(170,230,255,${ta})`;
    ctx.fill(tips[slot]);
  }
  if (v.think > 0.02) {
    ctx.fillStyle = `rgba(225,247,255,${0.9 * v.think * v.alpha})`;
    ctx.fill(pulses);
  }
  ctx.globalCompositeOperation = "source-over";
}

/* The AI chat publishes its state here so the page sculpture can react. */
let coreState: CoreState = "idle";
export const setCoreState = (s: CoreState) => {
  if (s === coreState) return;
  coreState = s;
  window.dispatchEvent(new Event("corestate"));
};
export const getCoreState = () => coreState;
