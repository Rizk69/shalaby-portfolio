/**
 * The site's two languages. English lives at "/", Arabic at "/ar".
 * Interface text is here; the portfolio content itself is in
 * public/portfolio-data.json, with Arabic text in portfolio-data.ar.json.
 */

export const LOCALES = ["en", "ar"] as const;
export type Locale = (typeof LOCALES)[number];

export const toLocale = (value: string | undefined): Locale =>
  value === "ar" ? "ar" : "en";

export const dirOf = (locale: Locale) => (locale === "ar" ? "rtl" : "ltr");

/** URL of each language's home page. */
export const LOCALE_PATH: Record<Locale, string> = { en: "/", ar: "/ar" };

/** Fills "{name}" style placeholders. */
export const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ""));

/** "3+ years" / "أكثر من 3 سنوات", with Arabic number agreement. */
export function yearsText(locale: Locale, years: number | null) {
  const n = years ?? 3;
  if (locale === "en") return `${n}+ years`;
  if (n === 1) return "أكثر من سنة";
  if (n === 2) return "أكثر من سنتين";
  return `أكثر من ${n} ${n <= 10 ? "سنوات" : "سنة"}`;
}

const en = {
  meta: {
    title: "Mohamed Rizk Shalaby — Flutter Developer",
    description:
      "Flutter developer based in Saudi Arabia building production-grade iOS & Android apps — e-commerce, delivery, fintech and multi-role systems. See shipped App Store apps, experience and skills.",
    ogLocale: "en_US",
  },
  skip: "Skip to content",
  nav: {
    logo: "Mohamed",
    logoLabel: "Mohamed — back to top",
    links: {
      about: "About",
      experience: "Experience",
      projects: "Projects",
      skills: "Skills",
      education: "Education",
    },
    hire: "Hire me",
    openMenu: "Open menu",
    closeMenu: "Close menu",
    main: "Main",
    mobile: "Mobile",
    /** The link to the other language, written in that language. */
    switchTo: "العربية",
    switchLang: "ar",
    switchLabel: "اقرأ الموقع بالعربية",
  },
  hero: {
    intro: "{role} in {location}",
    sep: ", ",
    body: "{years} shipping cross-platform apps to Google Play and the App Store, from e-commerce and delivery to fintech. Available for new work.",
    seeApps: "See my shipped apps",
    email: "Email me",
    resume: "Resume",
  },
  about: {
    title: "Clean architecture underneath, polished UX on top.",
    body: "I specialize in Flutter, building cross-platform apps for e-commerce, delivery and fintech. From single-screen utilities to multi-role platforms with separate customer, driver and vendor apps, I write code that stays maintainable as the product grows.",
    experience: "Experience",
    shipped: "Apps shipped",
    shippedValue: "10+ Flutter apps",
    roles: "Roles built",
    rolesValue: "Customer, driver, vendor, admin",
    platforms: "Platforms",
    platformsValue: "iOS and Android",
  },
  playground: {
    title: "Change the code. Watch it reload.",
    body: "This is what building with Flutter feels like. Tap a value in main.dart and the app preview hot-reloads in place.",
    comment: "Tap a value to hot reload the app.",
    hint: "Tap a value, or press r, to hot reload.",
    accentLabel: "Accent colour is {value}. Change it",
    brightnessLabel: "Brightness is {value}. Switch to {next}",
    layoutLabel: "Layout is {value}. Switch to {next}",
    debugLabel: "Debug paint is {value}. Turn it {next}",
    on: "on",
    off: "off",
    previewLabel: "Live preview of {name}'s portfolio app",
    appTitle: "Portfolio",
    hire: "Hire me",
    shippedApps: "Shipped apps",
    stack: "Stack",
    tabs: ["Home", "Apps", "Contact"],
    onStore: "{name} on the App Store",
  },
  experience: { title: "Experience", sep: ", " },
  showcase: {
    title: "Apps shipped to production",
    swipe: "Swipe to explore live App Store releases",
    scroll: "Scroll to explore",
  },
  projects: {
    title: "Featured Projects",
    subtitle: "A selection of mobile apps I've built and shipped to production.",
    all: "All",
    filter: "Filter projects by category",
    live: "Live on App Store",
    github: "GitHub repository",
    storeLink: "App Store link",
    icon: "{name} icon",
  },
  shots: {
    viewOnStore: "View on App Store",
    title: "Screenshots",
    viewAll: "View all",
    showcase: "Showcase",
    dialog: "{name} screenshots",
    alt: "{name} screenshot {n}",
    goTo: "Go to screenshot {n}",
    goToApp: "Go to app {n}",
    prev: "Previous",
    next: "Next",
    close: "Close",
  },
  skills: {
    title: "Skills & tools",
    subtitle: "What I reach for when building a mobile app.",
  },
  education: { title: "Education" },
  languages: { title: "Languages" },
  footer: {
    title: "Have an app in mind?",
    body: "I'm open to freelance projects and full-time roles. Tell me what you're building.",
    email: "Email",
  },
  notFound: {
    title: "This page doesn't exist.",
    body: "The link may be old or mistyped. The portfolio is one page away.",
    cta: "Go to the portfolio",
  },
};

export type Dict = typeof en;

const ar: Dict = {
  meta: {
    title: "محمد رزق شلبي — مطوّر Flutter",
    description:
      "مطوّر Flutter مقيم في السعودية، أبني تطبيقات iOS وAndroid احترافية للتجارة الإلكترونية والتوصيل والتقنية المالية والأنظمة متعددة الأدوار. شاهد تطبيقاتي المنشورة على App Store وخبراتي ومهاراتي.",
    ogLocale: "ar_SA",
  },
  skip: "تخطَّ إلى المحتوى",
  nav: {
    logo: "محمد",
    logoLabel: "محمد، العودة إلى الأعلى",
    links: {
      about: "نبذة",
      experience: "الخبرة",
      projects: "المشاريع",
      skills: "المهارات",
      education: "التعليم",
    },
    hire: "تواصل معي",
    openMenu: "فتح القائمة",
    closeMenu: "إغلاق القائمة",
    main: "القائمة الرئيسية",
    mobile: "قائمة الجوال",
    switchTo: "English",
    switchLang: "en",
    switchLabel: "Read this site in English",
  },
  hero: {
    intro: "{role} في {location}",
    sep: "، ",
    body: "{years} في بناء تطبيقات متعددة المنصات ونشرها على Google Play وApp Store، من التجارة الإلكترونية والتوصيل إلى التقنية المالية. متاح لمشاريع جديدة.",
    seeApps: "شاهد تطبيقاتي المنشورة",
    email: "راسلني",
    resume: "السيرة الذاتية",
  },
  about: {
    title: "معمارية نظيفة في الأساس، وتجربة استخدام متقنة في الواجهة.",
    body: "أتخصّص في Flutter، وأبني تطبيقات متعددة المنصات للتجارة الإلكترونية والتوصيل والتقنية المالية. من الأدوات البسيطة ذات الشاشة الواحدة إلى المنصات متعددة الأدوار بتطبيقات منفصلة للعميل والسائق والتاجر، أكتب كودًا يبقى سهل الصيانة مع نمو المنتج.",
    experience: "الخبرة",
    shipped: "تطبيقات منشورة",
    shippedValue: "أكثر من 10 تطبيقات Flutter",
    roles: "أدوار بنيتها",
    rolesValue: "عميل، سائق، تاجر، مدير",
    platforms: "المنصات",
    platformsValue: "iOS وAndroid",
  },
  playground: {
    title: "عدّل الكود، وشاهد التغيير فورًا.",
    body: "هكذا يبدو العمل بـ Flutter. اضغط على أي قيمة في main.dart وستتحدّث معاينة التطبيق في مكانها بميزة Hot Reload.",
    comment: "اضغط على أي قيمة لإعادة تحميل التطبيق.",
    hint: "اضغط على قيمة، أو على الحرف r، لإعادة التحميل.",
    accentLabel: "لون التمييز {value}. غيّره",
    brightnessLabel: "السطوع {value}. بدّله إلى {next}",
    layoutLabel: "التخطيط {value}. بدّله إلى {next}",
    debugLabel: "Debug paint {value}. اجعله {next}",
    on: "مفعّل",
    off: "متوقف",
    previewLabel: "معاينة حيّة لتطبيق أعمال {name}",
    appTitle: "أعمالي",
    hire: "تواصل معي",
    shippedApps: "تطبيقات منشورة",
    stack: "الأدوات",
    tabs: ["الرئيسية", "التطبيقات", "تواصل"],
    onStore: "{name} على App Store",
  },
  experience: { title: "الخبرة العملية", sep: "، " },
  showcase: {
    title: "تطبيقات منشورة على المتاجر",
    swipe: "اسحب لاستعراض التطبيقات المتاحة على App Store",
    scroll: "مرّر للاستكشاف",
  },
  projects: {
    title: "مشاريع مختارة",
    subtitle: "مجموعة من تطبيقات الجوال التي بنيتها ونشرتها.",
    all: "الكل",
    filter: "تصفية المشاريع حسب الفئة",
    live: "متاح على App Store",
    github: "مستودع GitHub",
    storeLink: "رابط App Store",
    icon: "أيقونة {name}",
  },
  shots: {
    viewOnStore: "عرض على App Store",
    title: "لقطات الشاشة",
    viewAll: "عرض الكل",
    showcase: "معرض",
    dialog: "لقطات شاشة {name}",
    alt: "لقطة الشاشة {n} من {name}",
    goTo: "انتقل إلى اللقطة {n}",
    goToApp: "انتقل إلى التطبيق {n}",
    prev: "السابق",
    next: "التالي",
    close: "إغلاق",
  },
  skills: {
    title: "المهارات والأدوات",
    subtitle: "ما أعتمد عليه عند بناء تطبيق جوال.",
  },
  education: { title: "التعليم" },
  languages: { title: "اللغات" },
  footer: {
    title: "لديك فكرة تطبيق؟",
    body: "أنا متاح للمشاريع المستقلة والوظائف بدوام كامل. أخبرني بما تعمل عليه.",
    email: "البريد الإلكتروني",
  },
  notFound: {
    title: "هذه الصفحة غير موجودة.",
    body: "قد يكون الرابط قديمًا أو مكتوبًا بشكل خاطئ. معرض الأعمال على بُعد صفحة واحدة.",
    cta: "الذهاب إلى معرض الأعمال",
  },
};

export const DICTS: Record<Locale, Dict> = { en, ar };
export const getDict = (locale: Locale) => DICTS[locale];
