import { Github, Linkedin, Phone, Download } from "lucide-react";
import type { PersonalInfo } from "@/types/portfolio";
import { fill, yearsText, type Dict, type Locale } from "@/lib/i18n";

interface HeroProps {
  data: PersonalInfo;
  /** Whole years since the first role; null falls back to 3. */
  years?: number | null;
  locale: Locale;
  t: Dict["hero"];
}

/**
 * Full-screen opening: large, quiet type at the bottom start, with the
 * portrait and fibre halo (FibreStage) behind it at the end side (above it
 * on smaller screens, which is what the top padding makes room for).
 */
export function Hero({ data, years, locale, t }: HeroProps) {
  return (
    <section
      id="home"
      className="relative min-h-[100svh] flex flex-col justify-end pt-[44svh] lg:pt-28 pb-12 md:pb-16"
    >
      <div className="max-w-7xl mx-auto px-6 md:px-12 w-full">
        <p className="flex items-center gap-2.5 text-[15px] text-muted-foreground mb-6 animate-fade-up">
          <span className="h-2 w-2 rounded-full bg-teal" aria-hidden />
          <span>
            <span className="text-foreground font-medium">{data.name}</span>
            {t.sep}
            {fill(t.intro, { role: data.role, location: data.location })}
          </span>
        </p>

        <h1
          className="text-[2.75rem] leading-[1] sm:text-7xl xl:text-[6.25rem] xl:leading-[0.96] font-medium tracking-[-0.045em] max-w-[13ch] animate-fade-up"
          style={{ animationDelay: "80ms" }}
        >
          {data.tagline}
        </h1>

        <div
          className="mt-10 md:mt-14 pt-8 border-t border-border flex flex-col lg:flex-row lg:items-end justify-between gap-8 animate-fade-up"
          style={{ animationDelay: "160ms" }}
        >
          <p className="max-w-md text-base md:text-lg text-muted-foreground leading-relaxed">
            {fill(t.body, { years: yearsText(locale, years ?? null) })}
          </p>

          <div className="flex flex-col items-start lg:items-end gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <a
                href="#showcase"
                className="px-5 sm:px-6 py-3.5 rounded-full bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-colors"
              >
                {t.seeApps}
              </a>
              <a
                href={`mailto:${data.email}`}
                className="px-5 sm:px-6 py-3.5 rounded-full border border-border text-foreground font-medium hover:border-primary/60 transition-colors"
              >
                {t.email}
              </a>
            </div>
            <div className="flex flex-wrap items-center gap-0.5 sm:gap-1 text-muted-foreground -ms-2 lg:ms-0 lg:-me-2.5">
              {data.resumeUrl && (
                <a
                  href={data.resumeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-2 sm:px-2.5 py-2 rounded-lg inline-flex items-center gap-2 text-sm hover:text-foreground transition-colors"
                >
                  <Download className="w-4 h-4" aria-hidden />
                  {t.resume}
                </a>
              )}
              <a
                href={`tel:${data.phone.replace(/\s/g, "")}`}
                className="px-2 sm:px-2.5 py-2 rounded-lg inline-flex items-center gap-2 text-sm hover:text-foreground transition-colors"
              >
                <Phone className="w-4 h-4" aria-hidden />
                <span dir="ltr">{data.phone}</span>
              </a>
              {data.github && (
                <a
                  href={data.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 sm:p-2.5 rounded-lg hover:text-foreground transition-colors"
                  aria-label="GitHub"
                >
                  <Github className="w-5 h-5" />
                </a>
              )}
              {data.linkedin && (
                <a
                  href={data.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-2 sm:p-2.5 rounded-lg hover:text-foreground transition-colors"
                  aria-label="LinkedIn"
                >
                  <Linkedin className="w-5 h-5" />
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
