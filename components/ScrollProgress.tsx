"use client";

import { motion, useScroll, useSpring } from "framer-motion";

export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 22,
    mass: 0.25,
  });

  return (
    <motion.div
      style={{ scaleX }}
      className="fixed top-0 left-0 right-0 h-[3px] origin-left rtl:origin-right z-[60] bg-gradient-to-r rtl:bg-gradient-to-l from-primary via-blue-400 to-teal-400 shadow-[0_0_12px_rgba(56,189,248,0.6)]"
      aria-hidden
    />
  );
}
