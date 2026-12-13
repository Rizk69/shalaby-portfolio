"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LOCALE_PATH, getDict } from "@/lib/i18n";

/** The 404 message, in Arabic for missing pages under /ar. */
export function NotFoundText() {
  const pathname = usePathname() ?? "/";
  const locale = pathname === "/ar" || pathname.startsWith("/ar/") ? "ar" : "en";
  const t = getDict(locale).notFound;
  return (
    <div lang={locale} dir={locale === "ar" ? "rtl" : "ltr"}>
      <h1 className="text-4xl md:text-6xl font-medium tracking-[-0.04em] mb-4">{t.title}</h1>
      <p className="text-muted-foreground text-lg mb-8 leading-relaxed">{t.body}</p>
      <Link
        href={LOCALE_PATH[locale]}
        className="inline-flex px-6 py-3.5 rounded-xl bg-primary text-primary-foreground font-semibold hover:bg-primary/90 transition-colors"
      >
        {t.cta}
      </Link>
    </div>
  );
}
