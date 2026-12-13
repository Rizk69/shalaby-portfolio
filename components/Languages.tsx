import type { Language } from "@/types/portfolio";
import type { Dict } from "@/lib/i18n";

interface LanguagesProps {
  data: Language[];
  t: Dict["languages"];
}

/** Sits directly under Education and reuses its row layout. */
export function Languages({ data, t }: LanguagesProps) {
  if (!data?.length) return null;

  return (
    <section id="languages" aria-labelledby="languages-title" className="pb-20 md:pb-28">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="grid md:grid-cols-12 gap-x-12 gap-y-3 py-7 border-b border-border">
          <h2
            id="languages-title"
            className="md:col-span-3 text-sm font-medium text-foreground md:pt-1"
          >
            {t.title}
          </h2>
          <ul className="md:col-span-9 flex flex-wrap gap-x-10 gap-y-2">
            {data.map((lang) => (
              <li key={lang.name} className="text-lg md:text-xl font-semibold tracking-[-0.015em]">
                {lang.name}{" "}
                <span className="text-base font-normal text-muted-foreground">
                  ({lang.proficiency.toLowerCase()})
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
