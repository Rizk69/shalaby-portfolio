/**
 * Mohamed's portrait, rendered like an AI image coming into being: points of
 * light gather from the fibre sphere into his silhouette, then a scan line
 * sweeps down and resolves them into the picture: half his real face, half a
 * neural mesh of light. Scrolling away runs it in reverse, so the portrait
 * dissolves back into the sculpture.
 *
 * Assets (made by scripts/portrait.py from a photo):
 * - portrait.webp: the cut-out picture, half photo and half mesh
 * - portrait.bin: a dot map of it. cols (u8), rows (u8), then per point
 *   col (u8), row (u8), brightness (u8).
 */

import { clamp } from "./fibres";

export interface Portrait {
  img: HTMLImageElement;
  n: number;
  /** Rows of the dot grid after thinning (sets the dot spacing). */
  rows: number;
  /** Width / height. */
  aspect: number;
  /** Point positions in portrait heights, centred on the portrait box. */
  x: Float32Array;
  y: Float32Array;
  v: Float32Array;
  /** Place on the unit sphere each point gathers from. */
  hx: Float32Array;
  hy: Float32Array;
  hz: Float32Array;
  lag: Float32Array;
  phase: Float32Array;
  /** Offscreen layer for the photo and its light effects. */
  layer?: HTMLCanvasElement;
}

export interface PortraitView {
  cx: number;
  cy: number;
  /** Sculpture radius; the portrait is HEIGHT radii tall. */
  R: number;
  t: number;
  /** Sculpture rotation, for the sphere the points gather from. */
  yaw: number;
  pitch: number;
  /** Pointer offset, -0.5..0.5, for a little parallax. */
  tiltX: number;
  tiltY: number;
  /** 0 = all points on the sphere, 1 = the finished portrait. */
  form: number;
  alpha: number;
  /** Mirror it (right-to-left pages, so he faces the text). */
  flip?: boolean;
  /** Device pixel ratio of the main canvas, for a sharp photo layer. */
  dpr: number;
}

export const HEIGHT = 2.7;
/** Where the head sits, in portrait heights from the portrait's centre. */
export const HEAD = { x: 0.03, y: -0.17 };
const TOP = 0.46; // the portrait's centre is this far down from its top
const BUCKETS = 6;

export async function loadPortrait(base: string, step = 1): Promise<Portrait> {
  const img = new Image();
  img.decoding = "async";
  img.src = `${base}.webp`;
  const [buf] = await Promise.all([
    fetch(`${base}.bin`).then(async (r) => {
      if (!r.ok) throw new Error(`portrait ${r.status}`);
      return new Uint8Array(await r.arrayBuffer());
    }),
    img.decode(),
  ]);
  const cols = buf[0];
  const rows = buf[1];
  const picks: number[] = [];
  for (let i = 2; i + 2 < buf.length; i += 3) {
    if (buf[i] % step === 0 && buf[i + 1] % step === 0) picks.push(i);
  }
  const n = picks.length;
  const p: Portrait = {
    img,
    n,
    rows: Math.ceil(rows / step),
    aspect: cols / rows,
    x: new Float32Array(n),
    y: new Float32Array(n),
    v: new Float32Array(n),
    hx: new Float32Array(n),
    hy: new Float32Array(n),
    hz: new Float32Array(n),
    lag: new Float32Array(n),
    phase: new Float32Array(n),
  };
  const golden = Math.PI * (3 - Math.sqrt(5));
  picks.forEach((at, i) => {
    const r = buf[at + 1];
    p.x[i] = (buf[at] + 0.5) / rows - p.aspect / 2;
    p.y[i] = (r + 0.5) / rows - TOP;
    p.v[i] = buf[at + 2] / 255;
    const hy = 1 - ((i + 0.5) / n) * 2;
    const ring = Math.sqrt(1 - hy * hy);
    p.hx[i] = Math.cos(golden * i) * ring;
    p.hy[i] = hy;
    p.hz[i] = Math.sin(golden * i) * ring;
    const rnd = Math.abs((Math.sin(i * 12.9898) * 43758.5453) % 1);
    p.lag[i] = 0.3 * (r / rows) + 0.2 * rnd;
    p.phase[i] = rnd * Math.PI * 2;
  });
  return p;
}

const smooth = (e: number) => e * e * (3 - 2 * e);

export function drawPortrait(ctx: CanvasRenderingContext2D, p: Portrait, view: PortraitView) {
  if (view.alpha < 0.01 || view.R < 1) return;
  const { R, t } = view;
  const H = R * HEIGHT;
  const W = H * p.aspect;
  const fl = view.flip ? -1 : 1;
  const cx = view.cx + view.tiltX * 0.035 * H;
  const cy = view.cy + view.tiltY * 0.025 * H;
  const left = cx - W / 2;
  const top = cy - TOP * H;
  const form = clamp(view.form, 0, 1);

  // Points gather over the first 60%; then a scan line resolves the photo
  // from top to bottom. `front` is that line, in heights from the top.
  const gather = clamp(form / 0.6, 0, 1);
  const front = -0.08 + 1.16 * smooth(clamp((form - 0.5) / 0.5, 0, 1));

  ctx.globalCompositeOperation = "lighter";
  // Light behind the head.
  const hx = cx + fl * HEAD.x * H;
  const hy = cy + HEAD.y * H;
  const gr = H * 0.5;
  const glow = ctx.createRadialGradient(hx, hy, 0, hx, hy, gr);
  glow.addColorStop(0, `rgba(19,185,253,${0.2 * view.alpha * gather})`);
  glow.addColorStop(1, "rgba(19,185,253,0)");
  ctx.fillStyle = glow;
  ctx.fillRect(hx - gr, hy - gr, gr * 2, gr * 2);

  // ---- Points (only below the scan line; above it the photo has taken over)
  if (front < 1.05) {
    const cyw = Math.cos(view.yaw);
    const syw = Math.sin(view.yaw);
    const cp = Math.cos(view.pitch);
    const sp = Math.sin(view.pitch);
    const gap = H / p.rows;
    const paths = Array.from({ length: BUCKETS }, () => new Path2D());
    for (let i = 0; i < p.n; i++) {
      const fromTop = p.y[i] + TOP;
      if (fromTop < front - 0.02) continue;
      let e = smooth(clamp(gather * 1.5 - p.lag[i], 0, 1));
      const tx = cx + fl * p.x[i] * H;
      const ty = cy + p.y[i] * H;
      let sx = tx;
      let sy = ty;
      if (e < 1) {
        const ax = p.hx[i] * cyw + p.hz[i] * syw;
        const az = -p.hx[i] * syw + p.hz[i] * cyw;
        const by = p.hy[i] * cp - az * sp;
        const k = 3.2 / (3.2 + p.hy[i] * sp + az * cp);
        const qx = view.cx + ax * R * 0.95 * k;
        const qy = view.cy + by * R * 0.95 * k;
        sx = qx + (tx - qx) * e;
        sy = qy + (ty - qy) * e;
      } else {
        // settled points shimmer a little while they wait for the scan
        sy += Math.sin(t * 2 + p.phase[i]) * gap * 0.15;
        e = 1;
      }
      // Points right at the scan line flare as they resolve.
      const d = fromTop - front;
      const flare = d < 0.05 ? (0.05 - Math.max(0, d)) * 14 : 0;
      const b = clamp(0.45 + (p.v[i] - 0.45) * e + flare, 0, 1);
      const s = gap * (0.22 + 0.7 * b);
      paths[Math.min(BUCKETS - 1, Math.floor(b * BUCKETS))].rect(sx - s / 2, sy - s / 2, s, s);
    }
    for (let k = 0; k < BUCKETS; k++) {
      const d = k / (BUCKETS - 1);
      ctx.fillStyle = `rgba(${Math.round(19 + 210 * d * d)},${Math.round(130 + 115 * d)},253,${Math.min(
        1,
        (0.3 + 0.7 * d) * view.alpha
      )})`;
      ctx.fill(paths[k]);
    }
  }
  ctx.globalCompositeOperation = "source-over";

  // ---- Photo, revealed above the scan line
  if (front <= 0) return;
  const dpr = view.dpr;
  const lw = Math.ceil(W * dpr);
  const lh = Math.ceil(H * dpr);
  const layer = (p.layer ??= document.createElement("canvas"));
  if (layer.width !== lw || layer.height !== lh) {
    layer.width = lw;
    layer.height = lh;
  }
  const lc = layer.getContext("2d");
  if (!lc) return;
  lc.setTransform(1, 0, 0, 1, 0, 0);
  lc.globalCompositeOperation = "source-over";
  lc.clearRect(0, 0, lw, lh);
  if (fl < 0) lc.setTransform(-1, 0, 0, 1, lw, 0);
  lc.drawImage(p.img, 0, 0, lw, lh);
  lc.setTransform(1, 0, 0, 1, 0, 0);

  // Light effects stay inside the silhouette.
  lc.globalCompositeOperation = "source-atop";
  // A slow light sweep every few seconds once the portrait is whole.
  if (front >= 1) {
    const sweep = ((t * 0.13) % 1.6) - 0.3;
    const sy = sweep * lh;
    const band = lc.createLinearGradient(0, sy - lh * 0.06, 0, sy + lh * 0.06);
    band.addColorStop(0, "rgba(120,230,255,0)");
    band.addColorStop(0.5, "rgba(120,230,255,0.12)");
    band.addColorStop(1, "rgba(120,230,255,0)");
    lc.fillStyle = band;
    lc.fillRect(0, sy - lh * 0.06, lw, lh * 0.12);
  }
  // Unrevealed part: cut below the scan line, with a bright edge.
  if (front < 1) {
    const fy = front * lh;
    lc.globalCompositeOperation = "destination-in";
    const cut = lc.createLinearGradient(0, fy - lh * 0.04, 0, fy);
    cut.addColorStop(0, "rgba(0,0,0,1)");
    cut.addColorStop(1, "rgba(0,0,0,0)");
    lc.fillStyle = cut;
    lc.fillRect(0, 0, lw, lh);
    lc.globalCompositeOperation = "source-atop";
    const edge = lc.createLinearGradient(0, fy - lh * 0.05, 0, fy);
    edge.addColorStop(0, "rgba(150,235,255,0)");
    edge.addColorStop(1, "rgba(150,235,255,0.55)");
    lc.fillStyle = edge;
    lc.fillRect(0, fy - lh * 0.05, lw, lh * 0.05);
  }

  ctx.save();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.globalAlpha = view.alpha;
  ctx.drawImage(layer, Math.round(left * dpr), Math.round(top * dpr));
  ctx.restore();
}
