import { Github, Linkedin, Mail, Phone, MapPin } from "lucide-react";
import type { PersonalInfo } from "@/types/portfolio";
import type { Dict } from "@/lib/i18n";

interface FooterProps {
  data: PersonalInfo;
  t: Dict["footer"];
}

export function Footer({ data, t }: FooterProps) {
  return (
    <footer id="contact" className="relative z-10 border-t border-border pt-20 md:pt-28 pb-10">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <h2 className="text-4xl md:text-6xl font-medium tracking-[-0.04em] leading-[1.02] mb-4">
          {t.title}
        </h2>
        <p className="text-muted-foreground text-base md:text-lg leading-relaxed max-w-xl mb-10">
          {t.body}
        </p>

        {/* The email address itself is the call to action */}
        <a
          href={`mailto:${data.email}`}
          className="group inline-block text-[clamp(1.6rem,5.5vw,4.5rem)] font-medium tracking-[-0.04em] leading-none text-foreground hover:text-primary transition-colors break-all"
        >
          {data.email}
          <span
            aria-hidden
            className="block h-[3px] mt-3 w-full origin-left rtl:origin-right scale-x-[0.15] bg-primary transition-transform duration-500 group-hover:scale-x-100"
          />
        </a>

        <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-muted-foreground">
          <a
            href={`tel:${data.phone.replace(/\s/g, "")}`}
            className="inline-flex items-center gap-2 hover:text-foreground transition-colors"
          >
            <Phone className="w-4 h-4" aria-hidden />
            <span dir="ltr">{data.phone}</span>
          </a>
          <span className="inline-flex items-center gap-2">
            <MapPin className="w-4 h-4" aria-hidden />
            {data.location}
          </span>
        </div>

        <div className="mt-20 pt-8 border-t border-border flex flex-col-reverse sm:flex-row sm:items-center justify-between gap-6">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} {data.name}
          </p>

          <div className="flex gap-1 text-muted-foreground">
            {data.github && (
              <a
                href={data.github}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2.5 rounded-lg hover:text-foreground hover:bg-white/5 transition-colors"
                aria-label="GitHub"
              >
                <Github className="w-5 h-5" />
              </a>
            )}
            {data.linkedin && (
              <a
                href={data.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="p-2.5 rounded-lg hover:text-foreground hover:bg-white/5 transition-colors"
                aria-label="LinkedIn"
              >
                <Linkedin className="w-5 h-5" />
              </a>
            )}
            <a
              href={`mailto:${data.email}`}
              className="p-2.5 rounded-lg hover:text-foreground hover:bg-white/5 transition-colors"
              aria-label={t.email}
            >
              <Mail className="w-5 h-5" />
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
