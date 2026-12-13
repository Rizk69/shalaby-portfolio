"use client";

import { useEffect, useRef } from "react";
import { clamp, createFibres, drawFibres } from "@/lib/fibres";
import { HEAD, HEIGHT, drawPortrait, loadPortrait, type Portrait } from "@/lib/portrait";

/**
 * One fibre sculpture behind the whole page. Each section has a pose for it
 * (where it sits, how big, sphere or tail, how bright, and whether it shows
 * Mohamed's portrait in light); while scrolling, the sculpture blends between
 * the poses of the sections in the middle of the screen, so it travels and
 * reshapes with the reader, and the portrait dissolves into the fibres.
 * Poses are written for left-to-right pages and mirrored on right-to-left
 * (Arabic) pages.
 */

interface Pose {
  /** Centre, as fractions of the viewport. */
  x: number;
  y: number;
  /** Radius, as a fraction of the viewport's shorter side. */
  r: number;
  spread: number;
  angle: number;
  tail: number;
  alpha: number;
  /** 1 = the points form the portrait, 0 = fibres only. */
  face: number;
}

const KEYS = ["x", "y", "r", "spread", "angle", "tail", "alpha", "face"] as const;
const sphere = { spread: 1, angle: 0, tail: 1, face: 0 };
const portrait = { spread: 1, angle: 0, tail: 1, face: 1 };
const off = { face: 0 };

// Keyed by section id. DESKTOP from 1024px wide, COMPACT below.
const DESKTOP: Record<string, Pose> = {
  home: { x: 0.78, y: 0.53, r: 0.32, ...portrait, alpha: 1 },
  about: { x: 0.8, y: 0.42, r: 0.13, spread: 0, angle: 2.75, tail: 3, alpha: 0.4, ...off },
  playground: { x: 0.08, y: 0.5, r: 0.12, spread: 0, angle: -0.3, tail: 3, alpha: 0.2, ...off },
  experience: { x: 1.04, y: 0.55, r: 0.14, spread: 0.1, angle: 3.25, tail: 2.8, alpha: 0.24, ...off },
  showcase: { x: 0.5, y: 0.5, r: 0.1, ...sphere, alpha: 0.06 },
  projects: { x: 0.92, y: 0.3, r: 0.12, spread: 0.2, angle: 2.9, tail: 3, alpha: 0.18, ...off },
  skills: { x: 1.04, y: 0.35, r: 0.14, spread: 0.1, angle: 2.95, tail: 2.8, alpha: 0.2, ...off },
  education: { x: 0.85, y: 0.5, r: 0.14, spread: 0.6, angle: 3.1, tail: 2.2, alpha: 0.35, ...off },
  contact: { x: 0.8, y: 0.45, r: 0.24, ...portrait, alpha: 0.9 },
};

const COMPACT: Record<string, Pose> = {
  home: { x: 0.5, y: 0.25, r: 0.36, ...portrait, alpha: 1 },
  about: { x: 1, y: 0.3, r: 0.25, spread: 0, angle: 2.8, tail: 2.6, alpha: 0.22, ...off },
  playground: { x: 0, y: 0.8, r: 0.25, spread: 0, angle: -0.4, tail: 2.6, alpha: 0.15, ...off },
  experience: { x: 1, y: 0.5, r: 0.25, spread: 0, angle: 3, tail: 2.6, alpha: 0.22, ...off },
  showcase: { x: 0.5, y: 0.5, r: 0.2, ...sphere, alpha: 0.05 },
  projects: { x: 0, y: 0.3, r: 0.22, spread: 0, angle: 0.2, tail: 2.6, alpha: 0.15, ...off },
  skills: { x: 1, y: 0.6, r: 0.25, spread: 0, angle: 3.3, tail: 2.6, alpha: 0.22, ...off },
  education: { x: 0, y: 0.5, r: 0.25, spread: 0, angle: -0.1, tail: 2.6, alpha: 0.22, ...off },
  contact: { x: 1, y: 0.75, r: 0.25, spread: 0, angle: 3.4, tail: 2.6, alpha: 0.22, ...off },
};

export function FibreStage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const rtl = getComputedStyle(canvas).direction === "rtl";

    let w = 0;
    let h = 0;
    let dpr = 1;
    let mobile = window.innerWidth < 768;
    let compact = window.innerWidth < 1024;
    let fibres = createFibres(mobile ? 380 : 640);
    let sections: HTMLElement[] = [];
    // The portrait arrives a moment after the page; until then (or if it
    // fails to load) the fibres stand in for it.
    let face: Portrait | null = null;
    let faceAt = 0;
    loadPortrait("/portrait", mobile ? 2 : 1)
      .then((p) => {
        face = p;
        faceAt = performance.now();
        if (reduce) still();
      })
      .catch(() => {});

    const mirror = (p: Pose): Pose =>
      rtl ? { ...p, x: 1 - p.x, angle: Math.PI - p.angle } : p;

    const cur: Pose = { ...mirror((compact ? COMPACT : DESKTOP).home) };
    let t = 2.4;
    let yaw = 0.6;
    let tx = 0;
    let ty = 0;
    let mx = 0;
    let my = 0;
    const start = performance.now();
    let last = start;
    let raf = 0;

    // Weighted blend of the poses of the sections crossing the middle band.
    const target = (): Pose | null => {
      const presets = compact ? COMPACT : DESKTOP;
      const b0 = h * 0.3;
      const b1 = h * 0.7;
      const acc: Pose = { x: 0, y: 0, r: 0, spread: 0, angle: 0, tail: 0, alpha: 0, face: 0 };
      let total = 0;
      for (const el of sections) {
        const p = presets[el.id];
        if (!p) continue;
        const rect = el.getBoundingClientRect();
        const overlap = Math.min(rect.bottom, b1) - Math.max(rect.top, b0);
        if (overlap <= 0) continue;
        const weight = overlap / (b1 - b0);
        const pose = mirror(p);
        for (const k of KEYS) acc[k] += pose[k] * weight;
        total += weight;
      }
      if (total === 0) return null;
      for (const k of KEYS) acc[k] /= total;
      return acc;
    };

    const draw = (grow: number, now: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      // How much of the portrait is showing; it assembles over ~3s.
      const assembled = face ? (reduce ? 1 : clamp((now - faceAt) / 3000, 0, 1)) : 0;
      const shown = face ? cur.face : 0;
      let R = cur.r * Math.min(w, h);
      let cy = cur.y * h;
      if (compact && cur.face > 0) {
        // Below 1024px the hero leaves the top 44% of the screen for the
        // portrait. Fit the bust (hair at 8% of its height, faded out by
        // 84%) between the navbar and that line, whatever the aspect, so a
        // tablet or a wide, short window doesn't push his head under the nav.
        const NAV = 72;
        const fitR = Math.max(30, (0.44 * h - NAV) / (0.76 * HEIGHT));
        const fitted = Math.min(R, fitR);
        const fittedY = NAV + 0.38 * HEIGHT * fitted;
        R += (fitted - R) * cur.face;
        cy += (fittedY - cy) * cur.face;
      }
      // With the portrait up, the fibres become a halo behind his head.
      const flip = rtl ? -1 : 1;
      const halo = shown * assembled;
      drawFibres(ctx, fibres, {
        cx: cur.x * w + flip * HEAD.x * HEIGHT * R * halo,
        cy: cy + HEAD.y * HEIGHT * R * halo,
        R: R * (1 - 0.12 * halo),
        t,
        yaw: yaw + mx * 0.9,
        pitch: -0.32 + my * 0.6,
        spread: cur.spread,
        angle: cur.angle,
        tail: cur.tail,
        grow,
        alpha: cur.alpha * (1 - shown * (1 - 0.55 * assembled)),
      });
      if (face && shown > 0.01) {
        drawPortrait(ctx, face, {
          cx: cur.x * w,
          cy,
          R,
          t,
          yaw: yaw + mx * 0.9,
          pitch: -0.32 + my * 0.6,
          tiltX: mx,
          flip: rtl,
          dpr,
          tiltY: my,
          form: shown * assembled,
          alpha: cur.alpha * Math.min(1, shown * 1.5),
        });
      }
    };

    const frame = (now: number) => {
      raf = 0;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const goal = target();
      const ease = Math.min(1, dt * 5);
      if (goal) for (const k of KEYS) cur[k] += (goal[k] - cur[k]) * ease;
      mx += (tx - mx) * Math.min(1, dt * 2.5);
      my += (ty - my) * Math.min(1, dt * 2.5);
      t += dt;
      yaw += dt * 0.2;
      draw(clamp((now - start) / 1800, 0, 1), now);
      raf = requestAnimationFrame(frame);
    };

    // Reduced motion: no clock; redraw only when scrolling or resizing.
    const still = () => {
      if (raf) return;
      raf = requestAnimationFrame((now) => {
        raf = 0;
        const goal = target();
        if (goal) Object.assign(cur, goal);
        draw(1, now);
      });
    };

    const resize = () => {
      const r = canvas.getBoundingClientRect();
      w = r.width;
      h = r.height;
      dpr = Math.min(1.5, window.devicePixelRatio || 1);
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      compact = window.innerWidth < 1024;
      const m = window.innerWidth < 768;
      if (m !== mobile) {
        mobile = m;
        fibres = createFibres(m ? 380 : 640);
      }
      sections = Array.from(document.querySelectorAll<HTMLElement>("main section[id], footer[id]"));
      if (reduce) still();
    };

    const onMove = (e: PointerEvent) => {
      tx = clamp(e.clientX / w - 0.5, -0.5, 0.5);
      ty = clamp(e.clientY / h - 0.5, -0.5, 0.5);
    };

    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();
    if (reduce) {
      window.addEventListener("scroll", still, { passive: true });
      still();
    } else {
      window.addEventListener("pointermove", onMove, { passive: true });
      raf = requestAnimationFrame(frame);
    }

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("scroll", still);
      window.removeEventListener("pointermove", onMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="fixed inset-0 w-full h-full pointer-events-none z-0"
    />
  );
}
