"use client";

import { useEffect, useState } from "react";
import { AICore } from "./AICore";

/**
 * Floating AI-core button that brings visitors back to the AI chat from
 * anywhere on the page. Hidden over the hero and while the chat is on screen.
 */
export function AskAILauncher() {
  const [heroVisible, setHeroVisible] = useState(true);
  const [chatVisible, setChatVisible] = useState(false);

  useEffect(() => {
    const hero = document.getElementById("home");
    const chat = document.getElementById("ask");
    if (!hero || !chat) return;
    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.target === hero) setHeroVisible(entry.isIntersecting);
        if (entry.target === chat) setChatVisible(entry.isIntersecting);
      }
    }, { threshold: 0.15 });
    observer.observe(hero);
    observer.observe(chat);
    return () => observer.disconnect();
  }, []);

  const shown = !heroVisible && !chatVisible;

  function onClick() {
    // Lenis (or native anchors) scrolls to #ask; then put the cursor in the
    // question box, except on touch screens where it would pop the keyboard.
    if (window.matchMedia("(pointer: coarse)").matches) return;
    window.setTimeout(() => {
      document.getElementById("ask-input")?.focus({ preventScroll: true });
    }, 1100);
  }

  return (
    <a
      href="#ask"
      onClick={onClick}
      aria-label="Ask my AI assistant"
      tabIndex={shown ? 0 : -1}
      aria-hidden={!shown}
      className={`group fixed bottom-5 right-5 md:bottom-7 md:right-7 z-40 inline-flex items-center gap-2 rounded-full border border-border bg-card/95 backdrop-blur-md p-1.5 sm:pr-5 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.6)] transition-all duration-300 hover:border-primary/60 ${
        shown ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4 pointer-events-none"
      }`}
    >
      <span className="h-12 w-12 rounded-full bg-background flex items-center justify-center overflow-hidden">
        <AICore strands={140} radius={0.4} paused={!shown} className="h-14 w-14" />
      </span>
      <span className="hidden sm:inline text-sm font-semibold text-foreground group-hover:text-primary transition-colors">
        Ask my AI
      </span>
    </a>
  );
}
