import type { Education as EducationType } from "@/types/portfolio";
import { SectionHeading } from "./SectionHeading";

interface EducationProps {
  data: EducationType[];
}

export function Education({ data }: EducationProps) {
  if (!data?.length) return null;

  return (
    <section id="education" className="pt-20 md:pt-28 border-t border-border">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <SectionHeading title="Education" />

        <ol className="border-b border-border">
          {data.map((item) => (
            <li
              key={item.id}
              className="grid md:grid-cols-12 gap-x-12 gap-y-2 py-7 border-t border-border"
            >
              <div className="md:col-span-3 text-sm font-medium text-foreground md:pt-1">
                {item.period}
              </div>
              <div className="md:col-span-9 max-w-3xl">
                <h3 className="text-lg md:text-xl font-semibold tracking-[-0.015em] leading-snug">
                  {item.degree}
                </h3>
                <p className="text-muted-foreground mt-1">{item.institution}</p>
                {item.detail && (
                  <p className="text-muted-foreground/80 mt-2 text-sm leading-relaxed">
                    {item.detail}
                  </p>
                )}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
