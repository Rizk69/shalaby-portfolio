import { getPortfolioData } from "@/lib/portfolio-data";
import { SITE_DESCRIPTION, SITE_URL } from "@/lib/site";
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
import { AskAI } from "@/components/AskAI";
import { AskAILauncher } from "@/components/AskAILauncher";
import { FibreStage } from "@/components/FibreStage";
import { Playground } from "@/components/Playground";

export default async function Portfolio() {
  const data = await getPortfolioData();
  const info = data.personalInfo;

  // Structured data so search engines understand who this page is about.
  const jsonLd = info
    ? {
        "@context": "https://schema.org",
        "@type": "ProfilePage",
        url: SITE_URL,
        description: SITE_DESCRIPTION,
        mainEntity: {
          "@type": "Person",
          name: info.name,
          jobTitle: info.role,
          description: info.objective,
          url: SITE_URL,
          email: `mailto:${info.email}`,
          address: {
            "@type": "PostalAddress",
            // "Turaif, Saudi Arabia" -> locality + country
            addressLocality: info.location.split(",")[0].trim(),
            addressCountry: info.location.split(",").pop()?.trim(),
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
      <Navbar />

      <main id="main" tabIndex={-1} className="relative z-10 outline-none">
        {info && <Hero data={info} years={data.yearsOfExperience} />}
        {info && <AskAI name={info.name} email={info.email} />}
        <About years={data.yearsOfExperience} />
        {info && (
          <Playground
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
        <Experience data={data.experiences} />
        <AppShowcase
          projects={data.projects.filter(
            (p) => p.appStore?.screenshots && p.appStore.screenshots.length > 0
          )}
        />
        <Projects data={data.projects} />
        <Skills data={data.skills} />
        <Education data={data.education} />
        {info?.languages && <Languages data={info.languages} />}
      </main>

      {info && <Footer data={info} />}
      {info && <AskAILauncher />}
    </div>
  );
}
