import { yearsText, type Dict, type Locale } from "@/lib/i18n";

interface AboutProps {
  years: number | null;
  locale: Locale;
  t: Dict["about"];
}

export function About({ years, locale, t }: AboutProps) {
  const facts = [
    { term: t.experience, value: yearsText(locale, years) },
    { term: t.shipped, value: t.shippedValue },
    { term: t.roles, value: t.rolesValue },
    { term: t.platforms, value: t.platformsValue },
  ];

  return (
    <section id="about" className="py-20 md:py-28 border-t border-border">
      <div className="max-w-7xl mx-auto px-6 md:px-12 grid lg:grid-cols-12 gap-12 lg:gap-16">
        <div className="lg:col-span-7">
          <h2 className="text-4xl md:text-6xl font-medium tracking-[-0.04em] leading-[1.02] mb-6">
            {t.title}
          </h2>
          <p className="text-muted-foreground text-base md:text-lg leading-relaxed max-w-[38rem]">
            {t.body}
          </p>
        </div>

        <dl className="lg:col-span-5 self-end divide-y divide-border border-y border-border">
          {facts.map((f) => (
            <div
              key={f.term}
              className="flex items-baseline justify-between gap-6 py-4"
            >
              <dt className="text-sm text-muted-foreground">{f.term}</dt>
              <dd className="text-end text-base md:text-lg font-semibold text-foreground">
                {f.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
