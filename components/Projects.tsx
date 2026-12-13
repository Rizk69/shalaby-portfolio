"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ExternalLink,
  Github,
  Smartphone,
  ArrowUpRight,
  Star,
} from "lucide-react";
import type { Project } from "@/types/portfolio";
import { SectionHeading } from "./SectionHeading";
import { AppScreenshots } from "./AppScreenshots";
import { fill, type Dict, type Locale } from "@/lib/i18n";

interface ProjectsProps {
  data: Project[];
  locale: Locale;
  t: Dict["projects"];
  shots: Dict["shots"];
}

const CATEGORY_COLORS: Record<string, string> = {
  "E-commerce": "from-blue-500 to-cyan-400",
  Delivery: "from-teal-400 to-emerald-500",
  Fintech: "from-violet-500 to-fuchsia-400",
  Productivity: "from-amber-400 to-orange-500",
  Enterprise: "from-rose-400 to-pink-500",
  "تجارة إلكترونية": "from-blue-500 to-cyan-400",
  توصيل: "from-teal-400 to-emerald-500",
  "تقنية مالية": "from-violet-500 to-fuchsia-400",
  إنتاجية: "from-amber-400 to-orange-500",
  مؤسسات: "from-rose-400 to-pink-500",
};

export function Projects({ data, locale, t, shots }: ProjectsProps) {
  const categories = useMemo(() => {
    const set = new Set<string>();
    data.forEach((p) => set.add(p.category));
    return Array.from(set);
  }, [data]);

  // null = all categories
  const [active, setActive] = useState<string | null>(null);
  const filtered = active === null ? data : data.filter((p) => p.category === active);

  if (!data?.length) return null;

  return (
    <section id="projects" className="py-20 md:py-28 border-t border-border relative">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <SectionHeading title={t.title} subtitle={t.subtitle} />

        {/* Filters */}
        <div
          role="group"
          aria-label={t.filter}
          className="flex flex-wrap gap-2 mb-10"
        >
          {[null, ...categories].map((cat) => {
            const isActive = active === cat;
            return (
              <button
                key={cat ?? "all"}
                type="button"
                aria-pressed={isActive}
                onClick={() => setActive(cat)}
                className={`px-4 py-2 rounded-full text-sm font-medium border transition-all ${
                  isActive
                    ? "bg-primary text-primary-foreground border-primary"
                    : "bg-secondary/40 text-muted-foreground border-border hover:text-foreground hover:border-white/20"
                }`}
              >
                {cat ?? t.all}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-7">
          <AnimatePresence mode="popLayout">
            {filtered.map((project, index) => (
              <ProjectCard
                key={project.id}
                project={project}
                index={index}
                locale={locale}
                t={t}
                shots={shots}
              />
            ))}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}

function ProjectCard({
  project,
  index,
  locale,
  t,
  shots,
}: {
  project: Project;
  index: number;
  locale: Locale;
  t: Dict["projects"];
  shots: Dict["shots"];
}) {
  const gradient =
    CATEGORY_COLORS[project.category] ?? "from-primary to-teal-400";
  const icon = project.appStore?.icon;
  const rating = project.appStore?.rating;
  const ratingCount = project.appStore?.ratingCount;

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -10 }}
      transition={{ duration: 0.45, delay: index * 0.05 }}
      className="glass-card rounded-2xl p-6 flex flex-col h-full group hover:border-primary/40 transition-colors relative overflow-hidden"
    >

      {/* Header */}
      <div className="flex justify-between items-start mb-5 relative">
        {icon ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={icon}
            alt={fill(t.icon, { name: project.name })}
            className="w-14 h-14 rounded-2xl border border-white/10"
            loading="lazy"
          />
        ) : (
          <div
            className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${gradient} text-white flex items-center justify-center`}
          >
            <Smartphone className="w-6 h-6" />
          </div>
        )}

        <div className="flex items-center gap-3">
          {project.githubLink && (
            <a
              href={project.githubLink}
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-primary transition-colors"
              aria-label={t.github}
            >
              <Github className="w-5 h-5" />
            </a>
          )}
          {project.storeLink && (
            <a
              href={project.storeLink}
              target="_blank"
              rel="noopener noreferrer"
              className="text-muted-foreground hover:text-primary transition-colors"
              aria-label={t.storeLink}
            >
              <ExternalLink className="w-5 h-5" />
            </a>
          )}
        </div>
      </div>

      {/* Category + Rating row */}
      <div className="flex items-center gap-2 mb-3 flex-wrap">
        <span className="inline-flex items-center w-fit text-[11px] text-primary bg-primary/10 border border-primary/20 px-2.5 py-0.5 rounded-full">
          {project.category}
        </span>
        {rating !== null && rating !== undefined && rating > 0 && (
          <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-300 bg-amber-400/10 border border-amber-400/20 px-2.5 py-0.5 rounded-full">
            <Star className="w-3 h-3 fill-amber-300" />
            {rating.toFixed(1)}
            {ratingCount !== null && ratingCount !== undefined && (
              <span className="text-amber-300/70 ms-0.5">
                ({ratingCount.toLocaleString(locale === "ar" ? "ar-SA-u-nu-latn" : "en-US")})
              </span>
            )}
          </span>
        )}
        {project.appStore && (
          <span className="text-[11px] font-medium text-muted-foreground bg-secondary/60 border border-border px-2.5 py-0.5 rounded-full">
            {t.live}
          </span>
        )}
      </div>

      <h3 className="text-xl font-semibold mb-1 group-hover:text-primary transition-colors inline-flex items-center gap-1">
        {project.name}
        <ArrowUpRight className="w-4 h-4 rtl:-scale-x-100 opacity-0 -translate-x-1 rtl:translate-x-1 group-hover:opacity-100 group-hover:translate-x-0 transition-all" />
      </h3>
      {project.tagline && (
        <div className="text-sm text-muted-foreground/80 mb-4">
          {project.tagline}
        </div>
      )}

      <p className="text-muted-foreground text-sm mb-5 leading-relaxed">
        {project.description}
      </p>

      {project.highlights && project.highlights.length > 0 && (
        <ul className="space-y-1.5 mb-5">
          {project.highlights.map((h, i) => (
            <li
              key={i}
              className="text-xs text-muted-foreground/90 flex items-start gap-2"
            >
              <span aria-hidden className="mt-[0.55em] h-1 w-1 shrink-0 rounded-full bg-primary" />
              <span>{h}</span>
            </li>
          ))}
        </ul>
      )}

      {project.technologies && project.technologies.length > 0 && (
        <div className="flex flex-wrap gap-2 pt-4 border-t border-border">
          {project.technologies.map((tech, i) => (
            <span
              key={i}
              className="text-[11px] text-muted-foreground bg-white/5 px-2 py-1 rounded-md"
            >
              {tech}
            </span>
          ))}
        </div>
      )}

      {project.appStore?.screenshots && project.appStore.screenshots.length > 0 && (
        <AppScreenshots
          appName={project.name}
          screenshots={project.appStore.screenshots}
          locale={locale}
          t={shots}
        />
      )}

      {project.storeLink && (
        <a
          href={project.storeLink}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-4 inline-flex items-center justify-center gap-2 w-full px-4 py-2.5 rounded-xl bg-primary/10 text-primary border border-primary/20 hover:bg-primary hover:text-primary-foreground transition-all text-sm font-medium"
        >
          {shots.viewOnStore}
          <ArrowUpRight className="w-4 h-4 rtl:-scale-x-100" />
        </a>
      )}
    </motion.article>
  );
}
