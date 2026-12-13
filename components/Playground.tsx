import { HotReloadPlayground, type PlaygroundApp } from "./HotReloadPlayground";
import type { Dict, Locale } from "@/lib/i18n";

interface PlaygroundSectionProps {
  t: Dict["playground"];
  locale: Locale;
  name: string;
  role: string;
  location: string;
  email: string;
  apps: PlaygroundApp[];
}

/** The live hot-reload demo, in its own section below the hero. */
export function Playground(props: PlaygroundSectionProps) {
  return (
    <section id="playground" className="py-20 md:py-28 border-t border-border">
      <div className="max-w-7xl mx-auto px-6 md:px-12 grid xl:grid-cols-12 gap-10 xl:gap-12 items-center">
        <div className="xl:col-span-4">
          <h2 className="text-4xl md:text-6xl font-medium tracking-[-0.04em] leading-[1.02] mb-5">
            {props.t.title}
          </h2>
          <p className="text-muted-foreground text-base md:text-lg leading-relaxed max-w-md">
            {props.t.body}
          </p>
        </div>
        <div className="xl:col-span-8">
          <HotReloadPlayground {...props} />
        </div>
      </div>
    </section>
  );
}
