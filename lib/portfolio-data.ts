import { readFile } from "node:fs/promises";
import path from "node:path";
import type { Experience, PortfolioData, Project } from "@/types/portfolio";
import { fetchAppStoreMeta } from "@/lib/app-store";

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

export async function getPortfolioData() {
  const file = await readFile(
    path.join(process.cwd(), "public", "portfolio-data.json"),
    "utf-8"
  );
  const data = JSON.parse(file) as PortfolioData;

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
    yearsOfExperience: yearsSinceEarliestRole(data.experiences ?? []),
    experiences: data.experiences ?? [],
    education: data.education ?? [],
    projects,
    skills: data.skills ?? [],
  };
}
