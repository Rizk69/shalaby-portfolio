"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  motion,
  AnimatePresence,
  useScroll,
  useMotionValueEvent,
  useTransform,
  useSpring,
} from "framer-motion";
import useEmblaCarousel from "embla-carousel-react";
import { ArrowUpRight, Star, ChevronLeft, ChevronRight } from "lucide-react";
import type { Project } from "@/types/portfolio";
import { fill, type Dict, type Locale } from "@/lib/i18n";

type ShowcaseText = Dict["showcase"] & Dict["shots"];

interface AppShowcaseProps {
  projects: Project[];
  screenshotsPerApp?: number;
  locale: Locale;
  t: ShowcaseText;
}

interface ShowcaseSlide {
  project: Project;
  screenshot: string;
  withinAppIndex: number;
  totalForApp: number;
}

export function AppShowcase({
  projects,
  screenshotsPerApp = 2,
  locale,
  t,
}: AppShowcaseProps) {
  const slides = useMemo<ShowcaseSlide[]>(() => {
    const list: ShowcaseSlide[] = [];
    projects.forEach((project) => {
      const shots =
        project.appStore?.screenshots?.slice(0, screenshotsPerApp) ?? [];
      shots.forEach((screenshot, i) => {
        list.push({
          project,
          screenshot,
          withinAppIndex: i,
          totalForApp: shots.length,
        });
      });
    });
    return list;
  }, [projects, screenshotsPerApp]);

  if (slides.length === 0) return null;

  return (
    <section id="showcase" className="border-t border-border">
      {/* Mobile: swipeable carousel (fluid, finger-friendly) */}
      <div className="lg:hidden">
        <MobileShowcase projects={projects} locale={locale} t={t} />
      </div>

      {/* Desktop: sticky scroll showcase */}
      <div className="hidden lg:block">
        <DesktopShowcase slides={slides} t={t} />
      </div>
    </section>
  );
}

/* ============================================================ */
/* MOBILE                                                       */
/* ============================================================ */

function MobileShowcase({
  projects,
  locale,
  t,
}: {
  projects: Project[];
  locale: Locale;
  t: ShowcaseText;
}) {
  const [emblaRef, emblaApi] = useEmblaCarousel({
    loop: false,
    align: "center",
    containScroll: "trimSnaps",
    direction: locale === "ar" ? "rtl" : "ltr",
  });
  const [selectedIndex, setSelectedIndex] = useState(0);

  useEffect(() => {
    if (!emblaApi) return;
    const onSelect = () => setSelectedIndex(emblaApi.selectedScrollSnap());
    emblaApi.on("select", onSelect);
    onSelect();
    return () => {
      emblaApi.off("select", onSelect);
    };
  }, [emblaApi]);

  return (
    <div className="relative py-16 overflow-hidden">
      {/* Eyebrow */}
      <div className="text-center mb-8 px-6">
        <h2 className="text-2xl font-semibold leading-tight">{t.title}</h2>
        <p className="text-sm text-muted-foreground mt-2">{t.swipe}</p>
      </div>

      {/* Carousel */}
      <div className="overflow-hidden" ref={emblaRef}>
        <div className="flex">
          {projects.map((project) => (
            <div
              key={project.id}
              className="flex-[0_0_88%] min-w-0 px-2 first:ps-6 last:pe-6"
            >
              <MobileShowcaseCard project={project} t={t} />
            </div>
          ))}
        </div>
      </div>

      {/* Pagination + arrows */}
      <div className="flex items-center justify-center gap-6 mt-6 px-6">
        <button
          type="button"
          onClick={() => emblaApi?.scrollPrev()}
          disabled={selectedIndex === 0}
          className="p-2 rounded-full bg-secondary/60 border border-border text-foreground disabled:opacity-30 disabled:cursor-not-allowed"
          aria-label={t.prev}
        >
          <ChevronLeft className="w-4 h-4 rtl:-scale-x-100" />
        </button>

        <div className="flex items-center gap-1.5">
          {projects.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={() => emblaApi?.scrollTo(i)}
              className={`h-1.5 rounded-full transition-all ${
                i === selectedIndex
                  ? "w-6 bg-primary"
                  : "w-1.5 bg-white/20"
              }`}
              aria-label={fill(t.goToApp, { n: i + 1 })}
            />
          ))}
        </div>

        <button
          type="button"
          onClick={() => emblaApi?.scrollNext()}
          disabled={selectedIndex === projects.length - 1}
          className="p-2 rounded-full bg-secondary/60 border border-border text-foreground disabled:opacity-30 disabled:cursor-not-allowed"
          aria-label={t.next}
        >
          <ChevronRight className="w-4 h-4 rtl:-scale-x-100" />
        </button>
      </div>
    </div>
  );
}

function MobileShowcaseCard({ project, t }: { project: Project; t: ShowcaseText }) {
  const firstScreenshot = project.appStore?.screenshots?.[0];

  return (
    <div className="glass-card rounded-3xl p-5 flex flex-col gap-5 h-full">
      {/* App identity row */}
      <div className="flex items-center gap-3">
        {project.appStore?.icon && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={project.appStore.icon}
            alt=""
            className="w-12 h-12 rounded-2xl border border-white/10 shadow"
          />
        )}
        <div className="flex-1 min-w-0">
          <h3 className="text-lg font-semibold text-foreground truncate">
            {project.name}
          </h3>
          <div className="flex items-center gap-2 mt-0.5 flex-wrap">
            <span className="text-[10px] text-primary">
              {project.category}
            </span>
            {project.appStore?.rating ? (
              <span className="inline-flex items-center gap-0.5 text-[10px] text-amber-300">
                <Star className="w-2.5 h-2.5 fill-amber-300" />
                {project.appStore.rating.toFixed(1)}
              </span>
            ) : null}
          </div>
        </div>
      </div>

      {/* Phone preview */}
      {firstScreenshot && (
        <div className="flex justify-center">
          <div className="relative w-[180px] aspect-[9/19.5]">
            <div className="absolute inset-0 -z-10 bg-primary/20 blur-[60px] rounded-full" />
            <div className="relative w-full h-full rounded-[2rem] border-[8px] border-white/10 bg-black shadow-xl shadow-primary/20 overflow-hidden">
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-20 h-4 bg-black rounded-b-xl z-10 border-x border-b border-border" />
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={firstScreenshot}
                alt={fill(t.alt, { name: project.name, n: 1 })}
                className="w-full h-full object-cover"
                draggable={false}
              />
            </div>
          </div>
        </div>
      )}

      {/* Description */}
      {project.tagline && (
        <p className="text-sm text-foreground/80 font-medium text-center">
          {project.tagline}
        </p>
      )}
      <p className="text-xs text-muted-foreground leading-relaxed">
        {project.description}
      </p>

      {/* Tech */}
      {project.technologies && (
        <div className="flex flex-wrap gap-1.5">
          {project.technologies.slice(0, 4).map((t) => (
            <span
              key={t}
              className="px-2 py-0.5 text-[10px] bg-white/5 border border-white/10 rounded text-muted-foreground"
            >
              {t}
            </span>
          ))}
        </div>
      )}

      {project.storeLink && (
        <a
          href={project.storeLink}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-auto inline-flex items-center justify-center gap-2 w-full px-4 py-3 rounded-xl bg-primary text-primary-foreground font-medium text-sm"
        >
          {t.viewOnStore}
          <ArrowUpRight className="w-4 h-4 rtl:-scale-x-100" />
        </a>
      )}
    </div>
  );
}

/* ============================================================ */
/* DESKTOP — sticky scroll showcase                             */
/* ============================================================ */

function DesktopShowcase({ slides, t }: { slides: ShowcaseSlide[]; t: ShowcaseText }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 26,
    mass: 0.35,
  });
  const phoneY = useTransform(smoothProgress, [0, 1], [-12, 12]);

  const [activeIndex, setActiveIndex] = useState(0);
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    if (slides.length === 0) return;
    const raw = v * slides.length;
    const idx = Math.min(slides.length - 1, Math.max(0, Math.floor(raw)));
    if (idx !== activeIndex) setActiveIndex(idx);
  });

  const current = slides[activeIndex];
  const currentProject = current.project;

  return (
    <div
      ref={ref}
      className="relative"
      // ~60% of a screen of scrolling per slide (was a full screen each,
      // which made the section feel endless)
      style={{ height: `calc(${slides.length} * 60vh + 100vh)` }}
    >
      <div className="sticky top-0 h-screen overflow-hidden flex flex-col">

        {/* Heading sits in the flow, below the fixed navbar, so it can never
            be covered by the navbar or the phone on shorter screens. */}
        <div className="relative z-10 shrink-0 pt-24 text-center">
          <h2 className="text-3xl font-medium tracking-[-0.03em] mt-2">{t.title}</h2>
        </div>

        <div
          className="relative z-10 shrink-0 mt-4 flex items-center justify-center gap-1.5"
          aria-hidden
        >
          {slides.map((_, i) => (
            <div
              key={i}
              className={`h-1 rounded-full transition-all duration-500 ${
                i === activeIndex
                  ? "w-8 bg-primary"
                  : i < activeIndex
                  ? "w-1.5 bg-primary/40"
                  : "w-1.5 bg-white/15"
              }`}
            />
          ))}
        </div>

        <div className="relative flex-1 min-h-0 max-w-7xl mx-auto px-12 w-full grid grid-cols-12 gap-16 items-center">
          <div className="col-span-7">
            <AnimatePresence mode="wait">
              <motion.div
                key={currentProject.id}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -16 }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
              >
                <div className="flex items-center gap-4 mb-5">
                  {currentProject.appStore?.icon && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={currentProject.appStore.icon}
                      alt=""
                      className="w-14 h-14 rounded-2xl border border-white/10 shadow-lg"
                    />
                  )}
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="inline-flex items-center text-[11px] text-primary bg-primary/10 border border-primary/20 px-2.5 py-1 rounded-full">
                      {currentProject.category}
                    </span>
                    {currentProject.appStore?.rating ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-300 bg-amber-400/10 border border-amber-400/20 px-2.5 py-1 rounded-full">
                        <Star className="w-3 h-3 fill-amber-300" />
                        {currentProject.appStore.rating.toFixed(1)}
                      </span>
                    ) : null}
                  </div>
                </div>

                <h3 className="text-4xl xl:text-6xl font-medium tracking-[-0.04em] mb-3 leading-[1.02]">
                  {currentProject.name}
                </h3>

                {currentProject.tagline && (
                  <p className="text-xl text-foreground/85 mb-5 font-medium">
                    {currentProject.tagline}
                  </p>
                )}

                <p className="text-base text-muted-foreground leading-relaxed mb-6 max-w-xl">
                  {currentProject.description}
                </p>

                {currentProject.highlights &&
                  currentProject.highlights.length > 0 && (
                    <ul className="space-y-2 mb-6 max-w-xl">
                      {currentProject.highlights.map((h, i) => (
                        <li
                          key={i}
                          className="text-sm text-muted-foreground/90 flex items-start gap-2.5"
                        >
                          <span aria-hidden className="mt-[0.6em] h-1 w-1 shrink-0 rounded-full bg-primary" />
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  )}

                {currentProject.technologies && (
                  <div className="flex flex-wrap gap-2 mb-7">
                    {currentProject.technologies.map((t) => (
                      <span
                        key={t}
                        className="px-2.5 py-1 text-[11px] bg-white/5 border border-white/10 rounded-md text-muted-foreground"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                )}

                {currentProject.storeLink && (
                  <a
                    href={currentProject.storeLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-all"
                  >
                    {t.viewOnStore}
                    <ArrowUpRight className="w-4 h-4 rtl:-scale-x-100" />
                  </a>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          <div className="col-span-5 flex justify-center">
            <motion.div
              style={{ y: phoneY }}
              // Phone scales with the viewport height so it always fits
              className="relative h-[min(600px,calc(100vh-15rem))] aspect-[9/19.5]"
            >
              <div className="absolute inset-0 -z-10 bg-primary/25 blur-[110px] rounded-full" />

              <div className="relative w-full h-full rounded-[3rem] border-[10px] border-white/10 bg-black shadow-2xl shadow-primary/30 overflow-hidden">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 w-28 h-6 bg-black rounded-b-2xl z-30 border-x border-b border-border" />

                <div className="absolute inset-0 rounded-[2.25rem] overflow-hidden">
                  <AnimatePresence>
                    <motion.div
                      key={`${currentProject.id}-${current.withinAppIndex}`}
                      initial={{ opacity: 0, scale: 1.06 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      transition={{
                        duration: 0.75,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="absolute inset-0"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={current.screenshot}
                        alt={fill(t.alt, {
                          name: currentProject.name,
                          n: current.withinAppIndex + 1,
                        })}
                        className="w-full h-full object-cover"
                        draggable={false}
                      />
                    </motion.div>
                  </AnimatePresence>
                </div>

                {current.totalForApp > 1 && (
                  <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5">
                    {Array.from({ length: current.totalForApp }).map((_, i) => (
                      <span
                        key={i}
                        className={`h-1 rounded-full transition-all duration-500 ${
                          i === current.withinAppIndex
                            ? "w-5 bg-white"
                            : "w-1 bg-white/40"
                        }`}
                      />
                    ))}
                  </div>
                )}
              </div>

              <div className="absolute -end-12 top-1/2 -translate-y-1/2 hidden md:flex flex-col items-center gap-2 text-xs text-muted-foreground tabular-nums">
                <span className="text-foreground font-semibold text-base">
                  {String(activeIndex + 1).padStart(2, "0")}
                </span>
                <span className="w-px h-8 bg-white/15" />
                <span>{String(slides.length).padStart(2, "0")}</span>
              </div>
            </motion.div>
          </div>
        </div>

        <div
          className="relative shrink-0 pb-6 pt-2 text-xs text-muted-foreground/60 flex items-center justify-center gap-2"
          aria-hidden
        >
          <span>{t.scroll}</span>
          <span className="text-primary">↓</span>
        </div>
      </div>
    </div>
  );
}
