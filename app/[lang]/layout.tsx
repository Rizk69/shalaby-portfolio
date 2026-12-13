import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, IBM_Plex_Sans_Arabic, JetBrains_Mono } from "next/font/google";
import "../globals.css";
import { SmoothScroll } from "@/components/SmoothScroll";
import { ScrollProgress } from "@/components/ScrollProgress";
import { MotionProvider } from "@/components/MotionProvider";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { LOCALES, LOCALE_PATH, dirOf, getDict, toLocale } from "@/lib/i18n";

// One expressive family for Latin text (self-hosted at build time)…
// No metric-matched fallback: it is local Arial, which also has Arabic
// letters, so the browser would draw Arabic in Arial instead of Plex below.
const sans = Bricolage_Grotesque({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
  adjustFontFallback: false,
});

// …IBM Plex Sans Arabic for Arabic glyphs (Bricolage has none). The browser
// fetches it only when Arabic text is on screen.
const arabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-arabic",
  display: "swap",
  preload: false,
});

// …and a monospace face used only for real code (the hot-reload editor).
const code = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-code",
  display: "swap",
});

// English at "/", Arabic at "/ar" (next.config.mjs maps "/" to "/en").
export const dynamicParams = false;
export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ lang: string }>;
}): Promise<Metadata> {
  const locale = toLocale((await params).lang);
  const t = getDict(locale);
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: t.meta.title, template: `%s — ${SITE_NAME}` },
    description: t.meta.description,
    applicationName: SITE_NAME,
    authors: [{ name: SITE_NAME, url: SITE_URL }],
    creator: SITE_NAME,
    keywords: [
      "Mohamed Rizk Shalaby",
      "Mohamed Shalaby",
      "محمد رزق شلبي",
      "Flutter Developer",
      "Flutter Developer Saudi Arabia",
      "Flutter Developer KSA",
      "مطور Flutter",
      "مطور تطبيقات جوال",
      "Mobile App Developer",
      "Dart",
      "iOS",
      "Android",
      "GetX",
      "Bloc",
      "Firebase",
    ],
    alternates: {
      canonical: LOCALE_PATH[locale],
      languages: { en: LOCALE_PATH.en, ar: LOCALE_PATH.ar, "x-default": LOCALE_PATH.en },
    },
    openGraph: {
      type: "profile",
      url: LOCALE_PATH[locale],
      siteName: SITE_NAME,
      title: t.meta.title,
      description: t.meta.description,
      locale: t.meta.ogLocale,
      alternateLocale: locale === "ar" ? "en_US" : "ar_SA",
      firstName: "Mohamed",
      lastName: "Shalaby",
    },
    twitter: {
      card: "summary_large_image",
      title: t.meta.title,
      description: t.meta.description,
    },
    robots: {
      index: true,
      follow: true,
      googleBot: { index: true, follow: true, "max-image-preview": "large" },
    },
    formatDetection: { telephone: false },
  };
}

export const viewport: Viewport = {
  themeColor: "#061528",
  colorScheme: "dark",
};

export default async function RootLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ lang: string }>;
}) {
  const locale = toLocale((await params).lang);
  return (
    <html
      lang={locale}
      dir={dirOf(locale)}
      className={`${sans.variable} ${arabic.variable} ${code.variable}`}
    >
      <body>
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:start-4 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-lg focus:bg-primary focus:text-primary-foreground focus:font-medium"
        >
          {getDict(locale).skip}
        </a>
        <SmoothScroll />
        <ScrollProgress />
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
