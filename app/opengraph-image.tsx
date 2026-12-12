import { ImageResponse } from "next/og";
import { SITE_NAME } from "@/lib/site";

// The preview card shown when the link is shared on LinkedIn, WhatsApp, X, Slack…
export const alt = `${SITE_NAME}, Flutter Developer`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const NAVY = "#061528";
const BLUE = "#13B9FD";
const TEAL = "#00B4AB";

/**
 * Fetches a Google font as TTF at build time so the card matches the site.
 * Returns null when offline, and the card falls back to the default font.
 */
async function loadFont(family: string, weight: number) {
  try {
    const css = await fetch(
      `https://fonts.googleapis.com/css2?family=${family}:wght@${weight}`,
      {
        // An old Safari user agent makes Google Fonts serve TTF, which the
        // image renderer can read (it cannot read WOFF2).
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Macintosh; U; Intel Mac OS X 10_6_8; en-us) AppleWebKit/533.21.1 (KHTML, like Gecko) Version/5.0.5 Safari/533.21.1",
        },
      }
    ).then((r) => r.text());
    const url = css.match(
      /src: url\((.+?)\) format\('(?:opentype|truetype)'\)/
    )?.[1];
    if (!url) return null;
    return await fetch(url).then((r) => r.arrayBuffer());
  } catch {
    return null;
  }
}

export default async function OpengraphImage() {
  const [regular, bold, mono] = await Promise.all([
    loadFont("Bricolage+Grotesque", 400),
    loadFont("Bricolage+Grotesque", 700),
    loadFont("JetBrains+Mono", 500),
  ]);
  const fonts = [
    regular && { name: "Bricolage", data: regular, weight: 400 as const, style: "normal" as const },
    bold && { name: "Bricolage", data: bold, weight: 700 as const, style: "normal" as const },
    mono && { name: "JetBrains Mono", data: mono, weight: 500 as const, style: "normal" as const },
  ].filter((f): f is NonNullable<typeof f> => Boolean(f));

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          backgroundColor: NAVY,
          color: "#EAF2FC",
          fontFamily: regular ? "Bricolage" : "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 14, fontSize: 28, color: "#9FB3CC" }}>
          <div style={{ width: 14, height: 14, borderRadius: 999, background: TEAL }} />
          Available for new work
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 88, fontWeight: 700, lineHeight: 1.02, letterSpacing: -3 }}>
            {SITE_NAME}
          </div>
          <div style={{ fontSize: 40, color: "#9FB3CC", marginTop: 20 }}>
            Flutter developer. I build production-grade mobile apps that ship.
          </div>
        </div>

        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <div
            style={{
              display: "flex",
              padding: "14px 22px",
              borderRadius: 14,
              border: "1px solid #173252",
              background: "#0B2038",
              fontFamily: mono ? "JetBrains Mono" : "monospace",
              fontSize: 26,
              color: "#C7D6EA",
            }}
          >
            <span style={{ color: "#C792EA" }}>runApp</span>(
            <span style={{ color: BLUE }}>Portfolio</span>(accent:&nbsp;
            <span style={{ color: BLUE }}>Colors</span>.lightBlue))
          </div>
          <div style={{ fontSize: 30, fontWeight: 700, color: BLUE }}>m-shalaby.me</div>
        </div>
      </div>
    ),
    { ...size, fonts }
  );
}
