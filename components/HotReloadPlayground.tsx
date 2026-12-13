"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Zap,
  Signal,
  Wifi,
  BatteryFull,
  ChevronRight,
  Home,
  LayoutGrid,
  Mail,
  Moon,
  Sun,
  Smartphone,
} from "lucide-react";
import { fill, type Dict, type Locale } from "@/lib/i18n";

export interface PlaygroundApp {
  name: string;
  category: string;
  icon: string | null;
  url: string | null;
}

interface PlaygroundProps {
  t: Dict["playground"];
  locale: Locale;
  name: string;
  role: string;
  location: string;
  email: string;
  apps: PlaygroundApp[];
}

/* Material colour swatches, named exactly as in Flutter's `Colors` class */
const ACCENTS = [
  { dart: "lightBlue", hex: "#03A9F4", on: "#ffffff" },
  { dart: "teal", hex: "#009688", on: "#ffffff" },
  { dart: "deepPurple", hex: "#7E57C2", on: "#ffffff" },
  { dart: "amber", hex: "#FFC107", on: "#1f1500" },
  { dart: "pink", hex: "#E91E63", on: "#ffffff" },
] as const;

const THEMES = {
  dark: {
    bg: "#121212",
    surface: "#1E1E1E",
    surface2: "#2A2A2A",
    text: "#FFFFFF",
    sub: "#B3B3B3",
    line: "rgba(255,255,255,0.08)",
  },
  light: {
    bg: "#F5F6FA",
    surface: "#FFFFFF",
    surface2: "#ECEEF3",
    text: "#14161A",
    sub: "#5B6472",
    line: "rgba(0,0,0,0.08)",
  },
} as const;

const STACK = ["Flutter", "Dart", "GetX", "Bloc", "Firebase", "REST"];

type Brightness = keyof typeof THEMES;
type AppLayout = "list" | "grid";

/**
 * The playground section's demo: a Dart editor wired to a phone preview.
 * Tapping a value in the code "hot reloads" the little Flutter app, the way
 * Flutter developers work every day.
 */
export function HotReloadPlayground({
  t: copy,
  locale,
  name,
  role,
  location,
  email,
  apps,
}: PlaygroundProps) {
  const [accentIdx, setAccentIdx] = useState(0);
  const [brightness, setBrightness] = useState<Brightness>("dark");
  const [layout, setLayout] = useState<AppLayout>("list");
  const [debugPaint, setDebugPaint] = useState(false);

  const [reloads, setReloads] = useState(0);
  const [consoleLine, setConsoleLine] = useState<string>(copy.hint);
  const rtl = locale === "ar";
  const [changedLine, setChangedLine] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  const hotReload = useCallback((line: string | null) => {
    setChangedLine(line);
    setReloads((n) => n + 1);
    setConsoleLine("Performing hot reload…");
    clearTimeout(timer.current);
    const ms = 60 + Math.round(Math.random() * 90);
    timer.current = setTimeout(() => {
      setConsoleLine(`Reloaded 1 of 487 libraries in ${ms}ms.`);
    }, 220);
  }, []);

  useEffect(() => () => clearTimeout(timer.current), []);

  const accent = ACCENTS[accentIdx];
  const t = THEMES[brightness];
  const parts = name.split(" ");
  const firstName = parts[0];
  const shortName =
    parts.length > 2 ? `${parts[0]} ${parts[parts.length - 1]}` : name;

  const cycleAccent = () => {
    setAccentIdx((i) => (i + 1) % ACCENTS.length);
    hotReload("accent");
  };
  const toggleBrightness = () => {
    setBrightness((b) => (b === "dark" ? "light" : "dark"));
    hotReload("brightness");
  };
  const toggleLayout = () => {
    setLayout((l) => (l === "list" ? "grid" : "list"));
    hotReload("layout");
  };
  const toggleDebug = () => {
    setDebugPaint((d) => !d);
    hotReload("debugPaint");
  };

  // `r` is the real `flutter run` key for hot reload
  const onEditorKey = (e: React.KeyboardEvent) => {
    if (e.key === "r" && !e.metaKey && !e.ctrlKey && !e.altKey) {
      e.preventDefault();
      hotReload(null);
    }
    if (e.key === "s" && (e.metaKey || e.ctrlKey)) {
      e.preventDefault();
      hotReload(null);
    }
  };

  const appNames = apps.map((a) => a.name.replace(/\W/g, ""));

  return (
    <div className="relative flex flex-col md:flex-row items-center md:items-center gap-6 md:gap-0">
      {/* ------------------------------------------------------------ */}
      {/* Editor                                                       */}
      {/* ------------------------------------------------------------ */}
      {/* Code reads left to right in every language. */}
      <div
        dir="ltr"
        onKeyDown={onEditorKey}
        className={`w-full md:flex-1 min-w-0 rounded-2xl border border-border bg-[#081a31] font-mono text-[11.5px] sm:text-[12.5px] leading-[1.75] text-foreground/90 ${
          rtl ? "md:-ml-10 md:pl-10" : "md:-mr-10 md:pr-10"
        }`}
      >
        {/* Tab bar */}
        <div className="flex items-center justify-between border-b border-border pl-4 pr-2 py-1.5">
          <span className="text-foreground/80">
            main.dart
            {changedLine && (
              <span className="ml-2 text-muted-foreground">saved</span>
            )}
          </span>
          <button
            type="button"
            onClick={() => hotReload(null)}
            className="group inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-sans font-medium text-muted-foreground hover:text-foreground hover:bg-white/5 transition-colors"
            title="Hot reload (r)"
          >
            <Zap
              key={reloads}
              className={`w-3.5 h-3.5 ${
                reloads > 0 ? "text-amber-300 fill-amber-300" : "text-amber-300"
              }`}
              aria-hidden
            />
            Hot reload
          </button>
        </div>

        {/* Code */}
        <div className="overflow-x-auto py-3">
          <ol className="min-w-max pr-4 [counter-reset:line]">
            <Line>
              <span className="text-muted-foreground/80 italic">
                {"// "}
                <bdi>{copy.comment}</bdi>
              </span>
            </Line>
            <Line>
              <K>void</K> <F>main</F>() =&gt; <F>runApp</F>(
            </Line>
            <Line indent={1}>
              <C>Portfolio</C>(
            </Line>
            <Line indent={2}>
              <P>developer</P>: <S>&apos;<bdi>{name}</bdi>&apos;</S>,
            </Line>
            <Line indent={2}>
              <P>role</P>: <S>&apos;<bdi>{role}</bdi>&apos;</S>,
            </Line>
            <Line indent={2} active={changedLine === "accent"}>
              <P>accent</P>:{" "}
              <Value
                onClick={cycleAccent}
                label={fill(copy.accentLabel, { value: accent.dart })}
              >
                <C>Colors</C>.{accent.dart}
                <span
                  aria-hidden
                  className="ml-1.5 inline-block w-2.5 h-2.5 rounded-[3px] align-[-1px] border border-white/20"
                  style={{ background: accent.hex }}
                />
              </Value>
              ,
            </Line>
            <Line indent={2} active={changedLine === "brightness"}>
              <P>brightness</P>:{" "}
              <Value
                onClick={toggleBrightness}
                label={fill(copy.brightnessLabel, {
                  value: brightness,
                  next: brightness === "dark" ? "light" : "dark",
                })}
              >
                <C>Brightness</C>.{brightness}
              </Value>
              ,
            </Line>
            <Line indent={2} active={changedLine === "layout"}>
              <P>layout</P>:{" "}
              <Value
                onClick={toggleLayout}
                label={fill(copy.layoutLabel, {
                  value: layout,
                  next: layout === "list" ? "grid" : "list",
                })}
              >
                <C>AppLayout</C>.{layout}
              </Value>
              ,
            </Line>
            <Line indent={2} active={changedLine === "debugPaint"}>
              <P>debugPaint</P>:{" "}
              <Value
                onClick={toggleDebug}
                label={fill(copy.debugLabel, {
                  value: debugPaint ? copy.on : copy.off,
                  next: debugPaint ? copy.off : copy.on,
                })}
              >
                <K>{debugPaint ? "true" : "false"}</K>
              </Value>
              ,
            </Line>
            <Line indent={2}>
              <P>apps</P>: [
              {appNames.map((n, i) => (
                <span key={n}>
                  <C>{n}</C>(){i < appNames.length - 1 ? ", " : ""}
                </span>
              ))}
              ],
            </Line>
            <Line indent={1}>),</Line>
            <Line>);</Line>
          </ol>
        </div>

        {/* Run console */}
        <div
          className="border-t border-border px-4 py-2.5 text-[11px] text-muted-foreground flex items-start gap-2"
          aria-live="polite"
        >
          <span className="text-teal shrink-0">$ flutter run</span>
          <span className="min-w-0" dir="auto">
            {consoleLine}
          </span>
        </div>
      </div>

      {/* ------------------------------------------------------------ */}
      {/* Device                                                       */}
      {/* ------------------------------------------------------------ */}
      <div className="relative z-10 shrink-0">
        <div className="relative w-[248px] sm:w-[264px] aspect-[9/19] rounded-[2.6rem] bg-[#0b0d12] p-[9px] shadow-[0_30px_80px_-20px_rgba(0,0,0,0.7)] ring-1 ring-white/10">
          <div
            role="group"
            aria-label={fill(copy.previewLabel, { name: firstName })}
            data-debug-paint={debugPaint}
            className="relative h-full w-full overflow-hidden rounded-[2.05rem] transition-colors duration-300"
            style={{ background: t.bg, color: t.text }}
          >
            {/* Flutter's debug banner */}
            <div
              aria-hidden
              // Flutter puts the banner at the top end: top left in RTL apps.
              className={`absolute top-[14px] z-30 w-[96px] py-[2px] ${
                rtl ? "-left-[26px] -rotate-45" : "-right-[26px] rotate-45"
              } text-center text-[8px] font-bold tracking-[0.08em] text-white shadow`}
              style={{ background: "rgba(183, 28, 28, 0.85)" }}
            >
              DEBUG
            </div>

            {/* Reload flash */}
            {reloads > 0 && (
              <div
                key={reloads}
                aria-hidden
                className="pointer-events-none absolute inset-0 z-20 animate-reload-flash motion-reduce:hidden"
                style={{ background: `${accent.hex}26` }}
              />
            )}

            <div className="dp flex h-full flex-col">
              {/* Status bar */}
              <div className="dp dp-pad flex items-center justify-between px-6 pt-3 pb-1 text-[10px] font-semibold">
                <span>9:41</span>
                <span className="flex items-center gap-1" aria-hidden>
                  <Signal className="w-3 h-3" />
                  <Wifi className="w-3 h-3" />
                  <BatteryFull className="w-3.5 h-3.5" />
                </span>
              </div>

              {/* App bar */}
              <div className="dp dp-pad flex items-center justify-between px-4 py-2">
                <span className="text-[15px] font-semibold">{copy.appTitle}</span>
                <span
                  className="dp grid place-items-center w-7 h-7 rounded-full"
                  style={{ background: t.surface2 }}
                  aria-hidden
                >
                  {brightness === "dark" ? (
                    <Moon className="w-3.5 h-3.5" />
                  ) : (
                    <Sun className="w-3.5 h-3.5" />
                  )}
                </span>
              </div>

              <div className="flex-1 min-h-0 overflow-hidden px-3">
                {/* Profile card */}
                <div
                  className="dp dp-pad rounded-2xl p-3.5"
                  style={{ background: t.surface }}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className="dp grid place-items-center w-11 h-11 rounded-full text-lg font-bold transition-colors duration-300"
                      style={{ background: accent.hex, color: accent.on }}
                      aria-hidden
                    >
                      {firstName[0]}
                    </div>
                    <div className="dp min-w-0">
                      <div className="text-[13px] font-semibold leading-tight truncate">
                        {shortName}
                      </div>
                      <div
                        className="text-[11px] leading-tight mt-0.5"
                        style={{ color: t.sub }}
                      >
                        {role} · {location}
                      </div>
                    </div>
                  </div>
                  <div className="dp-gap h-3" />
                  <a
                    href={`mailto:${email}`}
                    className="dp block w-full rounded-full py-2 text-center text-[12px] font-semibold transition-colors duration-300"
                    style={{ background: accent.hex, color: accent.on }}
                  >
                    {copy.hire}
                  </a>
                </div>

                <div className="dp-gap h-3" />
                <div
                  className="dp px-1 pb-2 text-[11px] font-semibold"
                  style={{ color: t.sub }}
                >
                  {copy.shippedApps}
                </div>

                {layout === "list" ? (
                  <ul
                    className="dp rounded-2xl overflow-hidden"
                    style={{ background: t.surface }}
                  >
                    {apps.map((app, i) => (
                      <li
                        key={app.name}
                        style={{
                          borderTop: i ? `1px solid ${t.line}` : undefined,
                        }}
                      >
                        <AppLink app={app} label={fill(copy.onStore, { name: app.name })}>
                          <div className="dp dp-pad flex items-center gap-3 px-3 py-2.5">
                            <AppIcon app={app} accent={accent.hex} size={34} />
                            <div className="dp min-w-0 flex-1">
                              <div className="text-[12px] font-semibold leading-tight">
                                {app.name}
                              </div>
                              <div
                                className="text-[10.5px] leading-tight mt-0.5"
                                style={{ color: t.sub }}
                              >
                                {app.category}
                              </div>
                            </div>
                            <ChevronRight
                              className="w-3.5 h-3.5 shrink-0 rtl:-scale-x-100"
                              style={{ color: t.sub }}
                              aria-hidden
                            />
                          </div>
                        </AppLink>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <ul className="dp grid grid-cols-3 gap-2">
                    {apps.map((app) => (
                      <li key={app.name}>
                        <AppLink app={app} label={fill(copy.onStore, { name: app.name })}>
                          <div
                            className="dp dp-pad flex flex-col items-center gap-1.5 rounded-2xl px-1 py-3"
                            style={{ background: t.surface }}
                          >
                            <AppIcon app={app} accent={accent.hex} size={40} />
                            <div className="text-[10.5px] font-semibold leading-tight text-center">
                              {app.name}
                            </div>
                          </div>
                        </AppLink>
                      </li>
                    ))}
                  </ul>
                )}

                {/* The compact grid frees enough room to show the stack */}
                {layout === "grid" && (
                  <>
                    <div className="dp-gap h-3" />
                    <div
                      className="dp px-1 pb-2 text-[11px] font-semibold"
                      style={{ color: t.sub }}
                    >
                      {copy.stack}
                    </div>
                    <div className="dp flex flex-wrap gap-1.5">
                      {STACK.map((chip) => (
                        <span
                          key={chip}
                          className="dp rounded-lg px-2.5 py-1 text-[10.5px] font-medium transition-colors duration-300"
                          style={{
                            border: `1px solid ${t.line}`,
                            background: t.surface,
                          }}
                        >
                          {chip}
                        </span>
                      ))}
                    </div>
                  </>
                )}
              </div>

              {/* Material 3 navigation bar */}
              <div
                className="dp dp-pad mt-2 grid grid-cols-3 px-2 pt-2 pb-4"
                style={{ background: t.surface }}
                aria-hidden
              >
                {[Home, LayoutGrid, Mail].map((Icon, i) => ({ icon: Icon, label: copy.tabs[i] })).map(({ icon: Icon, label }, i) => (
                  <div
                    key={label}
                    className="dp flex flex-col items-center gap-1"
                  >
                    <span
                      className="grid place-items-center w-11 h-6 rounded-full transition-colors duration-300"
                      style={{
                        background: i === 0 ? `${accent.hex}33` : "transparent",
                      }}
                    >
                      <Icon
                        className="w-3.5 h-3.5"
                        style={{ color: i === 0 ? accent.hex : t.sub }}
                      />
                    </span>
                    <span
                      className="text-[9px] font-medium"
                      style={{ color: i === 0 ? t.text : t.sub }}
                    >
                      {label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------------------------------------- */
/* Small pieces                                                     */
/* ---------------------------------------------------------------- */

function Line({
  children,
  indent = 0,
  active = false,
}: {
  children: React.ReactNode;
  indent?: number;
  active?: boolean;
}) {
  return (
    <li
      className={`relative flex whitespace-pre pl-4 transition-colors duration-500 before:w-6 before:shrink-0 before:text-right before:pr-4 before:mr-3 before:text-muted-foreground/40 before:[counter-increment:line] before:content-[counter(line)] ${
        active ? "bg-primary/10" : ""
      }`}
    >
      <span>
        {"  ".repeat(indent)}
        {children}
      </span>
    </li>
  );
}

/** An editable value in the code: a real button, styled like code. */
function Value({
  children,
  onClick,
  label,
}: {
  children: React.ReactNode;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      className="rounded-[5px] px-1 -mx-1 underline decoration-dotted decoration-primary/60 underline-offset-[5px] hover:bg-primary/15 hover:decoration-primary transition-colors cursor-pointer"
    >
      {children}
    </button>
  );
}

/* Syntax colours */
const K = ({ children }: { children: React.ReactNode }) => (
  <span className="text-[#C792EA]">{children}</span>
);
const F = ({ children }: { children: React.ReactNode }) => (
  <span className="text-[#82AAFF]">{children}</span>
);
const C = ({ children }: { children: React.ReactNode }) => (
  <span className="text-primary">{children}</span>
);
const P = ({ children }: { children: React.ReactNode }) => (
  <span className="text-foreground">{children}</span>
);
const S = ({ children }: { children: React.ReactNode }) => (
  <span className="text-[#5EEAD4]">{children}</span>
);

function AppLink({
  app,
  label,
  children,
}: {
  app: PlaygroundApp;
  label: string;
  children: React.ReactNode;
}) {
  if (!app.url) return <>{children}</>;
  return (
    <a
      href={app.url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={label}
      className="block hover:opacity-80 transition-opacity"
    >
      {children}
    </a>
  );
}

function AppIcon({
  app,
  accent,
  size,
}: {
  app: PlaygroundApp;
  accent: string;
  size: number;
}) {
  if (app.icon) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={app.icon}
        alt=""
        width={size}
        height={size}
        className="dp shrink-0 rounded-[22%]"
        style={{ width: size, height: size }}
      />
    );
  }
  return (
    <span
      className="dp grid shrink-0 place-items-center rounded-[22%] text-white"
      style={{ width: size, height: size, background: accent }}
    >
      <Smartphone className="w-4 h-4" aria-hidden />
    </span>
  );
}
