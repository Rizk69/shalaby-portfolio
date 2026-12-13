<div align="center">

# Mohamed Rizk Shalaby — Portfolio

**Flutter Developer · 3 years shipping production mobile apps · iOS + Android**

[![Live](https://img.shields.io/badge/Live-m--shalaby.me-0ea5e9?style=for-the-badge&logo=vercel&logoColor=white)](https://m-shalaby.me)
[![Next.js](https://img.shields.io/badge/Next.js-15-000000?style=for-the-badge&logo=next.js&logoColor=white)](https://nextjs.org)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.6-3178c6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-06b6d4?style=for-the-badge&logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Framer Motion](https://img.shields.io/badge/Framer_Motion-11-ff0080?style=for-the-badge&logo=framer&logoColor=white)](https://www.framer.com/motion)

A single-page portfolio built with Next.js 15, Tailwind, Framer Motion, and Lenis smooth-scroll. In English and Arabic (right-to-left), with a hero portrait that assembles out of light and a live Flutter "hot reload" playground. Live App Store metadata (icons, ratings, screenshots) is pulled at build time and gracefully scraped when the iTunes API falls short.

[Live Demo →](https://m-shalaby.me)  ·  [Email](mailto:mrizk5500@icloud.com)  ·  [LinkedIn](https://www.linkedin.com/in/mohamed-rizk-shalaby)

</div>

---

## ✨ Highlights

- **English and Arabic**: English at `/`, Arabic at `/ar` with a full right-to-left layout (IBM Plex Sans Arabic); the navbar switches language and keeps your section
- **Half human, half AI portrait**: points of light gather from the fibre sculpture into my silhouette, then a scan line resolves them into a portrait split down the face: one half the real photo, the other a neural mesh of light. The fibres turn behind it as a halo; scrolling dissolves it back into the sculpture
- **Hot Reload playground hero**: edit the values in a `main.dart` snippet (accent colour, brightness, layout, debug paint) and the phone preview reloads, just like `flutter run`. Press `r` to hot reload.
- **Sticky AppShowcase** — a pinned phone in the middle of the viewport that cross-fades screenshots while content swaps as you scroll
- **Real App Store data** — iTunes Lookup API + HTML scrape fallback for icons, ratings, and screenshots
- **Fluid embla carousels** with autoplay, peek, and a phone-framed lightbox with keyboard navigation
- **Lenis smooth scroll** + scroll progress bar + scroll-linked animations everywhere
- **Active section indicator** in the Navbar (IntersectionObserver + Framer Motion `layoutId`)
- **Filterable Projects grid**
- **Flutter-brand palette**: deep navy with Flutter blue, Bricolage Grotesque for text and JetBrains Mono only for real code
- Fully static pages (both languages prerendered)

## 🧱 Tech Stack

| Area | Tools |
|---|---|
| Framework | Next.js 15 (App Router, RSC) |
| Language | TypeScript 5.6 |
| Styling | Tailwind CSS 3.4 · CSS variables · custom utilities |
| Motion | Framer Motion 11 · Lenis · Embla Carousel |
| Icons | Lucide React |
| Data | Static JSON + live iTunes Lookup at build time (24h revalidate) |
| Hosting | Vercel |

## 📂 Project Structure

```
app/
  [lang]/layout.tsx   Root layout per language (lang/dir) · fonts · SEO + hreflang
  [lang]/page.tsx     Composes all sections · JSON-LD (Person schema)
  [lang]/not-found.tsx 404 styled as a Flutter route error
  globals.css         Theme variables · utilities · reduced-motion rules
  icon.svg            Favicon (M. monogram)
  apple-icon.tsx      iOS home-screen icon (generated PNG)
  opengraph-image.tsx Link-preview card for LinkedIn / WhatsApp / X
  sitemap.ts · robots.ts · manifest.ts

components/
  Navbar.tsx          Active-section pill nav · mobile menu
  Hero.tsx            Intro + Hot Reload playground
  HotReloadPlayground.tsx  Editable main.dart + live phone preview
  About.tsx           Summary + key facts
  Experience.tsx      Roles by date
  AppShowcase.tsx     Sticky scroll showcase (THE centerpiece)
  Projects.tsx        Filterable grid with App Store integration
  AppScreenshots.tsx  Fluid carousel + phone-framed lightbox
  Skills.tsx          Skills by category
  Education.tsx       Degrees and training
  Languages.tsx       Spoken languages
  FibreStage.tsx      Background canvas: fibre sculpture + portrait, posed per section
  Footer.tsx          Contact CTA + socials
  SmoothScroll.tsx    Lenis provider
  ScrollProgress.tsx  Top progress bar
  RouteError.tsx      Flutter-style route error on the 404 page
  MotionProvider.tsx  Makes Framer Motion respect "reduce motion"

lib/
  app-store.ts        iTunes Lookup + HTML scrape fallback
  portfolio-data.ts   Loads JSON (+ Arabic overlay) and App Store data
  i18n.ts             Languages and all interface text (English + Arabic)
  fibres.ts           Fibre sculpture renderer
  portrait.ts         Portrait renderer (points → scan → photo)
  site.ts             Site URL, title, description (SEO)

types/portfolio.ts    Domain types
public/portfolio-data.json    Source of truth for content
public/portfolio-data.ar.json Arabic text for the same ids
public/portrait.webp · .bin   Hero portrait (made by scripts/portrait.py)
scripts/portrait.py           Builds the portrait from a photo
```

## 🚀 Local Development

```bash
git clone https://github.com/Rizk69/shalaby-portfolio.git
cd shalaby-portfolio
npm install
npm run dev
# → http://localhost:3000
```

```bash
npm run build      # Production build
npm run start      # Run the production build
npm run check      # TypeScript check
```

## ✏️ Editing Content

Open [`public/portfolio-data.json`](./public/portfolio-data.json) and edit:

- `personalInfo` — name, role, tagline, contacts, languages
- `experiences` — job entries with role, company, period, achievements
- `projects` — name, category, description, technologies, optional `storeLink`
- `skills` — categorized skill groups
- `education` — degrees + training

Arabic text lives in [`public/portfolio-data.ar.json`](./public/portfolio-data.ar.json): same ids, only the fields that need translating (links, contacts and technologies come from the English file). Interface text for both languages is in [`lib/i18n.ts`](./lib/i18n.ts).

To change the hero portrait, run `python scripts/portrait.py photo.jpg --box LEFT TOP RIGHT BOTTOM` (instructions at the top of the script).

When a project has a `storeLink` to `apps.apple.com`, the build automatically pulls the live icon, rating, and screenshots — no manual work needed.

## 🚢 Deploy

Pushes to `main` auto-deploy on Vercel.

```bash
git push origin main
# → live within ~2 minutes
```

## 📱 Featured Apps

| App | Category | Live |
|---|---|---|
| **SeeSooq** | E-commerce | [App Store](https://apps.apple.com/eg/app/seesooq-%D8%B4%D9%88%D9%81-%D8%A7%D9%84%D8%B3%D9%88%D9%82/id6499473019) |
| **Jaeek (Captain)** | Delivery | [App Store](https://apps.apple.com/eg/app/%D8%AC%D8%A7%D9%8A%D9%83-%D9%83%D8%A7%D8%A8%D8%AA%D9%86/id6755484328) |
| **Peets** | Pet E-commerce | [App Store](https://apps.apple.com/jo/app/peets/id6717589262) |
| Fashion App, Bank App, Monazamah, Acwad HR | — | Coming soon |

## 📬 Contact

- **Email** · mrizk5500@icloud.com
- **Phone** · +966 55 685 0739
- **Location** · Turaif, Saudi Arabia
- **LinkedIn** · [mohamed-rizk-shalaby](https://www.linkedin.com/in/mohamed-rizk-shalaby)

## 📄 License

MIT © Mohamed Rizk Shalaby
