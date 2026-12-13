import { readFile } from "node:fs/promises";
import path from "node:path";
import type { Experience, PortfolioData, Project } from "@/types/portfolio";
import { fetchAppStoreMeta } from "@/lib/app-store";
import type { Locale } from "@/lib/i18n";

const MONTHS = [
  "jan", "feb", "mar", "apr", "may", "jun",
  "jul", "aug", "sep", "oct", "nov", "dec",
];

/**
 * Whole years since the start of the earliest role, read from periods like
 * "Jan 2023 – Jan 2024". Keeps "X+ years" on the site from going stale.
 * Returns null when no period can be parsed.
 */
export function yearsSinceEarliestRole(experiences: Experience[]): number | null {
  let earliest: Date | null = null;
  for (const job of experiences) {
    const m = job.period.match(/([A-Za-z]{3})[a-z]*\.?,?\s+(\d{4})/);
    if (!m) continue;
    const month = MONTHS.indexOf(m[1].toLowerCase());
    const start = new Date(Number(m[2]), month < 0 ? 0 : month, 1);
    if (!earliest || start < earliest) earliest = start;
  }
  if (!earliest) return null;
  const ms = Date.now() - earliest.getTime();
  return Math.max(1, Math.floor(ms / (365.25 * 24 * 60 * 60 * 1000)));
}

type WithId = { id: number };

/** Overlays translated fields onto the English entries with the same id. */
function overlay<T extends WithId>(base: T[], tr: Partial<T>[] | undefined): T[] {
  if (!tr) return base;
  return base.map((item) => {
    const t = tr.find((x) => x.id === item.id);
    return t ? { ...item, ...t } : item;
  });
}

async function readJson<T>(name: string): Promise<T | null> {
  try {
    return JSON.parse(await readFile(path.join(process.cwd(), "public", name), "utf-8")) as T;
  } catch {
    return null;
  }
}

/**
 * The portfolio content in one language. English (portfolio-data.json) is the
 * source of truth: links, contacts and technologies come from it, and
 * portfolio-data.ar.json only supplies Arabic text for the same ids.
 */
export async function getPortfolioData(locale: Locale = "en") {
  const en = await readJson<PortfolioData>("portfolio-data.json");
  if (!en) throw new Error("public/portfolio-data.json is missing or invalid");
  const ar = locale === "ar" ? await readJson<Partial<Record<keyof PortfolioData, WithId[]>>>("portfolio-data.ar.json") : null;
  const data: PortfolioData = ar
    ? {
        personalInfo: overlay(en.personalInfo, ar.personalInfo as PortfolioData["personalInfo"]),
        experiences: overlay(en.experiences, ar.experiences as PortfolioData["experiences"]),
        education: overlay(en.education, ar.education as PortfolioData["education"]),
        projects: overlay(en.projects, ar.projects as PortfolioData["projects"]),
        skills: overlay(en.skills, ar.skills as PortfolioData["skills"]),
      }
    : en;

  const projects: Project[] = await Promise.all(
    (data.projects ?? []).map(async (project) => {
      if (!project.storeLink) return project;
      const meta = await fetchAppStoreMeta(project.storeLink);
      if (!meta) return project;
      return {
        ...project,
        appStore: {
          icon: meta.icon,
          rating: meta.rating,
          ratingCount: meta.ratingCount,
          screenshots: meta.screenshots,
          sellerName: meta.sellerName,
          version: meta.version,
          url: meta.url,
        },
      };
    })
  );

  return {
    personalInfo: data.personalInfo[0] ?? null,
    // Read from the English periods ("Jan 2023 – Jan 2024").
    yearsOfExperience: yearsSinceEarliestRole(en.experiences ?? []),
    experiences: data.experiences ?? [],
    education: data.education ?? [],
    projects,
    skills: data.skills ?? [],
  };
}
