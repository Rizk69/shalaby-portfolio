interface AboutProps {
  years: number | null;
}

export function About({ years }: AboutProps) {
  const facts = [
    { term: "Experience", value: `${years ?? 3}+ years` },
    { term: "Apps shipped", value: "10+ Flutter apps" },
    { term: "Roles built", value: "Customer, driver, vendor, admin" },
    { term: "Platforms", value: "iOS and Android" },
  ];

  return (
    <section id="about" className="py-20 md:py-28 border-t border-border">
      <div className="max-w-7xl mx-auto px-6 md:px-12 grid lg:grid-cols-12 gap-12 lg:gap-16">
        <div className="lg:col-span-7">
          <h2 className="text-4xl md:text-6xl font-medium tracking-[-0.04em] leading-[1.02] mb-6">
            Clean architecture underneath, polished UX on top.
          </h2>
          <p className="text-muted-foreground text-base md:text-lg leading-relaxed max-w-[38rem]">
            I specialize in Flutter, building cross-platform apps for
            e-commerce, delivery and fintech. From single-screen utilities to
            multi-role platforms with separate customer, driver and vendor
            apps, I write code that stays maintainable as the product grows.
          </p>
        </div>

        <dl className="lg:col-span-5 self-end divide-y divide-border border-y border-border">
          {facts.map((f) => (
            <div
              key={f.term}
              className="flex items-baseline justify-between gap-6 py-4"
            >
              <dt className="text-sm text-muted-foreground">{f.term}</dt>
              <dd className="text-right text-base md:text-lg font-semibold text-foreground">
                {f.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
