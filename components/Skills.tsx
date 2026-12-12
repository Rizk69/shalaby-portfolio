import type { Skill } from "@/types/portfolio";
import { SectionHeading } from "./SectionHeading";

interface SkillsProps {
  data: Skill[];
}

export function Skills({ data }: SkillsProps) {
  if (!data?.length) return null;

  return (
    <section id="skills" className="py-20 md:py-28 border-t border-border">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <SectionHeading
          title="Skills & tools"
          subtitle="What I reach for when building a mobile app."
        />

        <dl className="border-b border-border">
          {data.map((category) => (
            <div
              key={category.id}
              className="grid md:grid-cols-12 gap-x-12 gap-y-3 py-6 border-t border-border"
            >
              <dt className="md:col-span-3 text-sm text-muted-foreground md:pt-1">
                {category.category}
              </dt>
              <dd className="md:col-span-9">
                <ul className="flex flex-wrap gap-x-6 gap-y-2 text-lg md:text-xl font-medium text-foreground">
                  {category.items?.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
