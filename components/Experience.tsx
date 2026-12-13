import type { Experience as ExperienceType } from "@/types/portfolio";
import { SectionHeading } from "./SectionHeading";
import type { Dict } from "@/lib/i18n";

interface ExperienceProps {
  data: ExperienceType[];
  t: Dict["experience"];
}

export function Experience({ data, t }: ExperienceProps) {
  if (!data?.length) return null;

  return (
    <section id="experience" className="py-20 md:py-28 border-t border-border">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <SectionHeading title={t.title} />

        <ol className="border-b border-border">
          {data.map((job) => (
            <li
              key={job.id}
              className="grid md:grid-cols-12 gap-x-12 gap-y-3 py-8 md:py-10 border-t border-border"
            >
              <div className="md:col-span-3 text-sm text-muted-foreground">
                <div className="text-foreground font-medium">{job.period}</div>
                {job.type && job.type !== job.company && (
                  <div className="mt-1">{job.type}</div>
                )}
              </div>

              <div className="md:col-span-9 max-w-3xl">
                <h3 className="text-xl md:text-2xl font-semibold tracking-[-0.02em] leading-snug">
                  {job.role}
                  {t.sep}
                  {job.company}
                </h3>
                {job.location && (
                  <p className="text-muted-foreground mt-1">{job.location}</p>
                )}

                {job.achievements && job.achievements.length > 0 && (
                  <ul className="mt-5 space-y-2.5 text-muted-foreground leading-relaxed">
                    {job.achievements.map((achievement, i) => (
                      <li key={i} className="flex gap-3">
                        <span
                          aria-hidden
                          className="mt-[0.7em] h-1 w-1 shrink-0 rounded-full bg-primary"
                        />
                        <span>{achievement}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
