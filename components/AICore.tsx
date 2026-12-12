"use client";

import { useEffect, useRef } from "react";
import { TAU, createFibres, drawFibres, type CoreState } from "@/lib/fibres";

export type { CoreState };

/**
 * A small, self-contained fibre sphere (used in the floating "Ask my AI"
 * button). The page-wide sculpture lives in FibreStage.
 */
export function AICore({
  strands = 140,
  radius = 0.4,
  paused = false,
  className,
}: {
  strands?: number;
  radius?: number;
  paused?: boolean;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const pausedRef = useRef(paused);
  const kickRef = useRef<() => void>(() => {});
  pausedRef.current = paused;

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fibres = createFibres(strands);
    let w = 0;
    let h = 0;
    let dpr = 1;
    let t = 2.4;
    let yaw = 0.6;
    let last = performance.now();
    let raf = 0;

    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      drawFibres(ctx, fibres, {
        cx: w / 2,
        cy: h / 2,
        R: Math.min(w, h) * radius,
        t,
        yaw,
        pitch: -0.32,
        spread: 1,
        angle: 0,
        tail: 1,
        grow: 1,
        think: 0,
        speak: 0,
        alpha: 1,
      });
    };
    const frame = (now: number) => {
      raf = 0;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      t += dt;
      yaw += dt * 0.2;
      draw();
      schedule();
    };
    const schedule = () => {
      if (!raf && !reduce && !pausedRef.current) {
        last = performance.now();
        raf = requestAnimationFrame(frame);
      }
    };
    const resize = () => {
      const r = canvas.getBoundingClientRect();
      dpr = Math.min(2, window.devicePixelRatio || 1);
      w = r.width;
      h = r.height;
      canvas.width = Math.max(1, Math.round(w * dpr));
      canvas.height = Math.max(1, Math.round(h * dpr));
      draw();
    };
    kickRef.current = schedule;
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    resize();
    schedule();
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      kickRef.current = () => {};
    };
  }, [strands, radius]);

  useEffect(() => {
    kickRef.current();
  }, [paused]);

  return <canvas ref={canvasRef} className={className} aria-hidden />;
}

/**
 * Small static version of the core for chat bubbles: a swirl of fibres
 * that spins while thinking and pulses while answering.
 */
export function CoreMark({ state = "idle", className }: { state?: CoreState | "still"; className?: string }) {
  const motion = state === "thinking" ? "core-spin" : state === "speaking" ? "core-talk" : "";
  const fibres = Array.from({ length: 14 }, (_, i) => {
    const a = (i / 14) * TAU;
    const long = i % 2 === 0;
    const r2 = long ? 14.5 : 11.5;
    const p = (r: number, ang: number) =>
      `${(20 + Math.cos(ang) * r).toFixed(2)} ${(20 + Math.sin(ang) * r).toFixed(2)}`;
    return {
      d: `M${p(4.5, a)} Q${p(9.5, a + 0.3)} ${p(r2, a + 0.55)}`,
      tip: p(r2, a + 0.55).split(" ").map(Number),
      long,
    };
  });
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <circle cx="20" cy="20" r="19.25" fill="#0A1C33" stroke="#1D3A5C" strokeWidth="1" />
      <g className={motion}>
        {fibres.map((f, i) => (
          <g key={i}>
            <path d={f.d} stroke={i % 5 === 2 ? "#00B4AB" : "#13B9FD"} strokeWidth="1.3" strokeLinecap="round" fill="none" opacity={f.long ? 0.95 : 0.6} />
            <circle cx={f.tip[0]} cy={f.tip[1]} r={f.long ? 1.4 : 1.1} fill="#C8EEFF" />
          </g>
        ))}
      </g>
      <circle cx="20" cy="20" r="3.4" fill="#E6F8FF" />
    </svg>
  );
}
