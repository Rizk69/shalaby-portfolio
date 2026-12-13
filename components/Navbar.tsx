"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X } from "lucide-react";
import type { Dict, Locale } from "@/lib/i18n";

const IDS = ["about", "experience", "projects", "skills", "education"] as const;

interface NavbarProps {
  t: Dict["nav"];
  locale: Locale;
}

export function Navbar({ t, locale }: NavbarProps) {
  const LINKS = IDS.map((id) => ({ name: t.links[id], href: `#${id}`, id }));
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string>("home");
  // The other language, keeping the reader on the same section.
  const switchHref = `${locale === "ar" ? "/" : "/ar"}${active !== "home" ? `#${active}` : ""}`;
  const switchLink = (className: string) => (
    <a
      href={switchHref}
      hrefLang={t.switchLang}
      lang={t.switchLang}
      aria-label={t.switchLabel}
      className={className}
    >
      {t.switchTo}
    </a>
  );

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Close the mobile menu with Escape
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  useEffect(() => {
    const ids = ["home", ...IDS, "contact"];
    const elements = ids
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => Boolean(el));

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActive(visible.target.id);
      },
      {
        rootMargin: "-40% 0px -50% 0px",
        threshold: [0, 0.2, 0.4, 0.6, 0.8, 1],
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-background/80 backdrop-blur-xl border-b border-border py-4"
          : "bg-transparent py-6"
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 md:px-12 flex items-center justify-between">
        <a
          href="#home"
          aria-label={t.logoLabel}
          className="text-xl font-semibold tracking-tighter text-foreground hover:text-primary transition-colors inline-flex items-center gap-1"
        >
          <span>{t.logo}</span>
          <span className="text-primary">.</span>
        </a>

        <nav
          aria-label={t.main}
          className="hidden md:flex items-center gap-1 bg-secondary/30 border border-border backdrop-blur-md rounded-full p-1">
          {LINKS.map((link) => {
            const isActive = active === link.id;
            return (
              <a
                key={link.name}
                href={link.href}
                aria-current={isActive ? "location" : undefined}
                className={`relative px-4 py-1.5 text-sm font-medium rounded-full transition-colors ${
                  isActive
                    ? "text-foreground"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {isActive && (
                  <motion.span
                    layoutId="nav-pill"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                    className="absolute inset-0 bg-primary/15 border border-primary/30 rounded-full"
                  />
                )}
                <span className="relative z-10">{link.name}</span>
              </a>
            );
          })}
        </nav>

        <div className="hidden md:flex items-center gap-2">
          {switchLink(
            "px-3 py-2 rounded-lg text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-white/5 transition-colors"
          )}
          <a
            href="#contact"
            className="inline-flex items-center px-4 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
          >
            {t.hire}
          </a>
        </div>

        <div className="md:hidden flex items-center gap-2">
          {switchLink(
            "px-3 py-2 rounded-lg text-sm font-medium text-foreground border border-border bg-secondary/60"
          )}
          <button
            type="button"
            className="p-2.5 rounded-lg text-foreground border border-border bg-secondary/60"
            onClick={() => setOpen((s) => !s)}
            aria-label={open ? t.closeMenu : t.openMenu}
            aria-expanded={open}
            aria-controls="mobile-menu"
          >
            {open ? (
              <X className="w-5 h-5" aria-hidden />
            ) : (
              <Menu className="w-5 h-5" aria-hidden />
            )}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            id="mobile-menu"
            aria-label={t.mobile}
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="md:hidden bg-background/95 backdrop-blur-xl border-b border-border mt-4"
          >
            <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col gap-1">
              {LINKS.map((link) => (
                <a
                  key={link.name}
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className={`py-2.5 text-base font-medium transition-colors ${
                    active === link.id
                      ? "text-primary"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {link.name}
                </a>
              ))}
              <a
                href="#contact"
                onClick={() => setOpen(false)}
                className="mt-2 inline-flex items-center justify-center px-4 py-2.5 rounded-lg bg-primary text-primary-foreground text-sm font-medium"
              >
                {t.hire}
              </a>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
