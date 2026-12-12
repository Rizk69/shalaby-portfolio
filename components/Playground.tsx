import { HotReloadPlayground, type PlaygroundApp } from "./HotReloadPlayground";

interface PlaygroundSectionProps {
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
            Change the code. Watch it reload.
          </h2>
          <p className="text-muted-foreground text-base md:text-lg leading-relaxed max-w-md">
            This is what building with Flutter feels like. Tap a value in
            main.dart and the app preview hot-reloads in place.
          </p>
        </div>
        <div className="xl:col-span-8">
          <HotReloadPlayground {...props} />
        </div>
      </div>
    </section>
  );
}
