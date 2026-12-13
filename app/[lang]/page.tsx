import { getPortfolioData } from "@/lib/portfolio-data";
import { SITE_URL } from "@/lib/site";
import { LOCALE_PATH, getDict, toLocale } from "@/lib/i18n";
import { Navbar } from "@/components/Navbar";
import { Hero } from "@/components/Hero";
import { About } from "@/components/About";
import { Experience } from "@/components/Experience";
import { Projects } from "@/components/Projects";
import { Skills } from "@/components/Skills";
import { Education } from "@/components/Education";
import { Languages } from "@/components/Languages";
import { AppShowcase } from "@/components/AppShowcase";
import { Footer } from "@/components/Footer";
import { FibreStage } from "@/components/FibreStage";
import { Playground } from "@/components/Playground";

export default async function Portfolio({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const locale = toLocale((await params).lang);
  const t = getDict(locale);
  const data = await getPortfolioData(locale);
  const info = data.personalInfo;
  const url = `${SITE_URL}${LOCALE_PATH[locale] === "/" ? "" : LOCALE_PATH[locale]}`;

  // Structured data so search engines understand who this page is about.
  const place = info?.location.split(/[,،]/).map((s) => s.trim()) ?? [];
  const jsonLd = info
    ? {
        "@context": "https://schema.org",
        "@type": "ProfilePage",
        url,
        inLanguage: locale,
        description: t.meta.description,
        mainEntity: {
          "@type": "Person",
          name: info.name,
          jobTitle: info.role,
          description: info.objective,
          url,
          image: `${SITE_URL}/portrait.webp`,
          email: `mailto:${info.email}`,
          address: {
            "@type": "PostalAddress",
            addressLocality: place[0],
            addressCountry: place[place.length - 1],
          },
          knowsLanguage: info.languages?.map((l) => l.name),
          knowsAbout: data.skills.flatMap((s) => s.items ?? []).slice(0, 20),
          alumniOf: data.education.map((e) => ({
            "@type": "EducationalOrganization",
            name: e.institution,
          })),
          sameAs: [info.github, info.linkedin].filter(Boolean),
        },
      }
    : null;

  return (
    <div className="min-h-screen bg-background text-foreground font-sans selection:bg-primary/30 selection:text-primary-foreground">
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
      )}

      <FibreStage />
      <Navbar t={t.nav} locale={locale} />

      <main id="main" tabIndex={-1} className="relative z-10 outline-none">
        {info && <Hero data={info} years={data.yearsOfExperience} locale={locale} t={t.hero} />}
        <About years={data.yearsOfExperience} locale={locale} t={t.about} />
        {info && (
          <Playground
            t={t.playground}
            locale={locale}
            name={info.name}
            role={info.role}
            location={info.location}
            email={info.email}
            apps={data.projects
              .filter((p) => p.appStore?.icon)
              .map((p) => ({
                name: p.name,
                category: p.category,
                icon: p.appStore?.icon ?? null,
                url: p.storeLink,
              }))}
          />
        )}
        <Experience data={data.experiences} t={t.experience} />
        <AppShowcase
          locale={locale}
          t={{ ...t.showcase, ...t.shots }}
          projects={data.projects.filter(
            (p) => p.appStore?.screenshots && p.appStore.screenshots.length > 0
          )}
        />
        <Projects data={data.projects} locale={locale} t={t.projects} shots={t.shots} />
        <Skills data={data.skills} t={t.skills} />
        <Education data={data.education} t={t.education} />
        {info?.languages && <Languages data={info.languages} t={t.languages} />}
      </main>

      {info && <Footer data={info} t={t.footer} />}
    </div>
  );
}
