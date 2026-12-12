"use client";

import { useEffect, useRef } from "react";
import { clamp, createFibres, drawFibres, getCoreState } from "@/lib/fibres";

/**
 * One fibre sculpture behind the whole page. Each section has a pose for it
 * (where it sits, how big, sphere or tail, how bright); while scrolling, the
 * sculpture blends between the poses of the sections in the middle of the
 * screen, so it travels and reshapes with the reader. In the AI section it
 * sits in the slot marked [data-fibre-follow] and reacts to the chat.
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
}
type Preset = Pose & { follow?: boolean };

const KEYS = ["x", "y", "r", "spread", "angle", "tail", "alpha"] as const;
const sphere = { spread: 1, angle: 0, tail: 1 };

// Keyed by section id. DESKTOP from 1024px wide, COMPACT below.
const DESKTOP: Record<string, Preset> = {
  home: { x: 0.7, y: 0.5, r: 0.3, ...sphere, alpha: 1 },
  ask: { x: 0, y: 0, r: 0.36, ...sphere, alpha: 1, follow: true },
  about: { x: 0.8, y: 0.42, r: 0.13, spread: 0, angle: 2.75, tail: 3, alpha: 0.35 },
  playground: { x: 0.08, y: 0.5, r: 0.12, spread: 0, angle: -0.3, tail: 3, alpha: 0.2 },
  experience: { x: 1.04, y: 0.55, r: 0.14, spread: 0.1, angle: 3.25, tail: 2.8, alpha: 0.24 },
  showcase: { x: 0.5, y: 0.5, r: 0.1, ...sphere, alpha: 0.06 },
  projects: { x: 0.92, y: 0.3, r: 0.12, spread: 0.2, angle: 2.9, tail: 3, alpha: 0.18 },
  skills: { x: 1.04, y: 0.35, r: 0.14, spread: 0.1, angle: 2.95, tail: 2.8, alpha: 0.2 },
  education: { x: 0.85, y: 0.5, r: 0.14, spread: 0.6, angle: 3.1, tail: 2.2, alpha: 0.35 },
  contact: { x: 0.8, y: 0.42, r: 0.22, ...sphere, alpha: 0.9 },
};

const COMPACT: Record<string, Preset> = {
  home: { x: 0.5, y: 0.23, r: 0.3, ...sphere, alpha: 1 },
  ask: { x: 0, y: 0, r: 0.36, ...sphere, alpha: 1, follow: true },
  about: { x: 1, y: 0.3, r: 0.25, spread: 0, angle: 2.8, tail: 2.6, alpha: 0.22 },
  playground: { x: 0, y: 0.8, r: 0.25, spread: 0, angle: -0.4, tail: 2.6, alpha: 0.15 },
  experience: { x: 1, y: 0.5, r: 0.25, spread: 0, angle: 3, tail: 2.6, alpha: 0.22 },
  showcase: { x: 0.5, y: 0.5, r: 0.2, ...sphere, alpha: 0.05 },
  projects: { x: 0, y: 0.3, r: 0.22, spread: 0, angle: 0.2, tail: 2.6, alpha: 0.15 },
  skills: { x: 1, y: 0.6, r: 0.25, spread: 0, angle: 3.3, tail: 2.6, alpha: 0.22 },
  education: { x: 0, y: 0.5, r: 0.25, spread: 0, angle: -0.1, tail: 2.6, alpha: 0.22 },
  contact: { x: 0.5, y: 0.22, r: 0.3, ...sphere, alpha: 0.85 },
};

export function FibreStage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let w = 0;
    let h = 0;
    let dpr = 1;
    let mobile = window.innerWidth < 768;
    let compact = window.innerWidth < 1024;
    let fibres = createFibres(mobile ? 380 : 640);
    let sections: HTMLElement[] = [];

    const cur: Pose = { ...(compact ? COMPACT : DESKTOP).home };
    let askShare = 0;
    let think = 0;
    let speak = 0;
    let listen = 0;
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
      const acc: Pose = { x: 0, y: 0, r: 0, spread: 0, angle: 0, tail: 0, alpha: 0 };
      let total = 0;
      let ask = 0;
      for (const el of sections) {
        const p = presets[el.id];
        if (!p) continue;
        const rect = el.getBoundingClientRect();
        const overlap = Math.min(rect.bottom, b1) - Math.max(rect.top, b0);
        if (overlap <= 0) continue;
        const weight = overlap / (b1 - b0);
        let pose: Pose = p;
        if (p.follow) {
          const slot = el.querySelector("[data-fibre-follow]")?.getBoundingClientRect();
          if (slot && slot.width > 0) {
            pose = {
              ...p,
              x: (slot.left + slot.width / 2) / w,
              y: (slot.top + slot.height / 2) / h,
              r: (p.r * Math.min(slot.width, slot.height)) / Math.min(w, h),
            };
          }
          ask += weight;
        }
        for (const k of KEYS) acc[k] += pose[k] * weight;
        total += weight;
      }
      if (total === 0) return null;
      for (const k of KEYS) acc[k] /= total;
      askShare = ask / total;
      return acc;
    };

    const draw = (grow: number) => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      drawFibres(ctx, fibres, {
        cx: cur.x * w,
        cy: cur.y * h,
        R: cur.r * Math.min(w, h),
        t,
        yaw: yaw + mx * 0.9 + listen * 0.45,
        pitch: -0.32 + my * 0.6 + listen * 0.25,
        spread: cur.spread,
        angle: cur.angle,
        tail: cur.tail,
        grow,
        think,
        speak,
        alpha: cur.alpha,
      });
    };

    const frame = (now: number) => {
      raf = 0;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const goal = target();
      const ease = Math.min(1, dt * 5);
      if (goal) for (const k of KEYS) cur[k] += (goal[k] - cur[k]) * ease;

      const s = getCoreState();
      const live = Math.min(1, dt * 3.5);
      think += ((s === "thinking" ? askShare : 0) - think) * live;
      speak += ((s === "speaking" ? askShare : 0) - speak) * live;
      listen += ((s === "listening" ? askShare : 0) - listen) * live;
      mx += (tx - mx) * Math.min(1, dt * 2.5);
      my += (ty - my) * Math.min(1, dt * 2.5);
      t += dt * (1 + think * 2.4 + speak * 0.7);
      yaw += dt * (0.2 + think * 0.4);

      draw(clamp((now - start) / 1800, 0, 1));
      raf = requestAnimationFrame(frame);
    };

    // Reduced motion: no clock; redraw only when scrolling or resizing.
    const still = () => {
      if (raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        const goal = target();
        if (goal) Object.assign(cur, goal);
        const s = getCoreState();
        think = s === "thinking" ? askShare : 0;
        speak = s === "speaking" ? askShare : 0;
        draw(1);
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
      window.addEventListener("corestate", still);
      still();
    } else {
      window.addEventListener("pointermove", onMove, { passive: true });
      raf = requestAnimationFrame(frame);
    }

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      window.removeEventListener("scroll", still);
      window.removeEventListener("corestate", still);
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
