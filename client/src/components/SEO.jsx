import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { useLocation } from "react-router-dom";
import { useWebVitals } from "../hooks/useWebVitals";

export const SITE_URL = (import.meta.env.VITE_SITE_URL || "https://www.usenotedai.com").replace(/\/+$/, "");
export const GOOGLE_SITE_VERIFICATION = import.meta.env.VITE_GOOGLE_SITE_VERIFICATION || "";
const DEFAULT_TITLE =
  "Noted AI | AI Learning Platform for Students & Schools";

const DEFAULT_DESCRIPTION =
  "Noted AI helps students learn with AI-powered summaries, quizzes, tutoring, and audio lessons. Teachers can generate tests, conduct CBT, and engage classrooms with interactive learning tools.";

const DEFAULT_METADATA = {
  title: DEFAULT_TITLE,
  description: DEFAULT_DESCRIPTION,
  robots: "noindex,nofollow",
};

const SOFTWARE_APPLICATION_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "@id": `${SITE_URL}/#software`,
  name: "Noted AI",
  alternateName: "Noted",
  applicationCategory: "EducationalApplication",
  operatingSystem: "Web",
  url: SITE_URL,
  description:
    "Noted AI is an AI-powered learning platform for students, teachers, and schools. It provides AI study tools, test generation, CBT, and interactive classroom activities.",
  featureList: [
    "AI-powered study summaries",
    "AI tutoring and quizzes",
    "Audio-based learning",
    "AI-assisted test generation for teachers",
    "Online CBT and Offline CBT",
    "Kahoot classroom quizzes",
    "Interactive Quiz Game Show",
    "School and teacher tools",
  ],
  publisher: {
    "@id": `${SITE_URL}/#organization`,
  },
};

export const PUBLIC_PAGES = {
  "/": {
    title: "Noted AI | AI Learning Platform for Students & Schools",
    description:
      "Turn learning materials into AI-powered summaries, quizzes, tutoring, and audio lessons. Noted AI also helps teachers create tests and schools conduct CBT.",
    robots: "index,follow",
    structuredData: SOFTWARE_APPLICATION_SCHEMA,
  },

  "/about": {
    title: "About Noted AI | Our Learning Platform",
    description:
      "Discover Noted AI, an AI-powered learning platform designed to support students, teachers, and schools with smarter learning and digital assessments.",
    robots: "index,follow",
  },

  "/school": {
    title: "School Management & CBT Software for Schools | Noted AI",
    description:
      "Manage school and teacher workflows, prepare AI-assisted assessments, conduct online and Offline CBT, and review student performance with Noted AI.",
    robots: "index,follow",
  },

  "/teacher": {
    title: "AI Test Generator & CBT Tools for Teachers | Noted AI",
    description:
      "Help teachers generate questions with AI, create assessments, conduct online and Offline CBT, host Kahoot and Game Show activities, and review student results.",
    robots: "index,follow",
  },

  "/student": {
    title: "AI Study Tools for Students | Noted AI",
    description:
      "Study with AI-powered summaries, tutoring, quizzes, and audio lessons. Turn your class notes and learning materials into useful revision resources with Noted AI.",
    robots: "index,follow",
  },

  "/pricing": {
    title: "Noted AI Pricing | Plans for Students, Teachers & Schools",
    description:
      "Explore Noted AI plans for independent learners, teachers, and schools. Find the learning and assessment tools that fit your needs.",
    robots: "index,follow",
  },

  "/contact": {
    title: "Contact Noted AI | School & Product Support",
    description:
      "Contact Noted AI about school partnerships, teacher tools, student learning, product questions, and support.",
    robots: "index,follow",
  },
};

const SEOContext = createContext(null);
const ORGANIZATION_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${SITE_URL}/#organization`,
  name: "Noted AI",
  alternateName: "Noted",
  url: SITE_URL,
  logo: `${SITE_URL}/favicon.svg`,
  description:
    "An AI-powered learning platform providing study tools for students and digital assessment tools for teachers and schools.",
};

const WEBSITE_SCHEMA = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  name: "Noted AI",
  alternateName: "Noted",
  url: SITE_URL,
  publisher: {
    "@id": `${SITE_URL}/#organization`,
  },
};

const setMeta = (selector, attribute, key, content) => {
  let element = document.head.querySelector(selector);
  if (content === undefined || content === null || content === "") {
    element?.remove();
    return;
  }
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, key);
    document.head.append(element);
  }
  element.setAttribute("content", content);
};

const absoluteUrl = (value, fallback) => new URL(value || fallback, `${SITE_URL}/`).href;

function SEOHead({ metadata, pathname }) {
  const {
    title = DEFAULT_TITLE,
    description = DEFAULT_DESCRIPTION,
    canonical = pathname,
    image = "/favicon.svg",
    type = "website",
    robots = "noindex,nofollow",
    keywords,
    structuredData = [],
    breadcrumbs,
    alternates = [],
    previousPage,
    nextPage,
    searchAction,
    googleSiteVerification,
  } = metadata;

  useEffect(() => {
    const canonicalUrl = absoluteUrl(canonical, "/");
    const imageUrl = absoluteUrl(image, "/favicon.svg");
    const websiteSchema = searchAction
      ? {
          ...WEBSITE_SCHEMA,
          potentialAction: {
            "@type": "SearchAction",
            target: {
              "@type": "EntryPoint",
              urlTemplate: absoluteUrl(searchAction, "/").replace(/%7B/gi, "{").replace(/%7D/gi, "}"),
            },
            "query-input": "required name=search_term_string",
          },
        }
      : WEBSITE_SCHEMA;
    const additionalSchemas = Array.isArray(structuredData) ? structuredData : [structuredData];
    const schemas = [ORGANIZATION_SCHEMA, websiteSchema, ...additionalSchemas];

    if (breadcrumbs?.length) {
      schemas.push({
        "@context": "https://schema.org",
        "@type": "BreadcrumbList",
        itemListElement: breadcrumbs.map((crumb, index) => ({
          "@type": "ListItem",
          position: index + 1,
          name: crumb.name,
          item: absoluteUrl(crumb.url, "/"),
        })),
      });
    }

    document.title = title;
    setMeta('meta[name="description"]', "name", "description", description);
    setMeta('meta[name="robots"]', "name", "robots", robots);
    setMeta('meta[name="google-site-verification"]', "name", "google-site-verification", googleSiteVerification || GOOGLE_SITE_VERIFICATION);
    setMeta('meta[name="keywords"]', "name", "keywords", keywords);
    setMeta('meta[property="og:title"]', "property", "og:title", title);
    setMeta('meta[property="og:description"]', "property", "og:description", description);
    setMeta('meta[property="og:type"]', "property", "og:type", type);
    setMeta('meta[property="og:url"]', "property", "og:url", canonicalUrl);
    setMeta('meta[property="og:image"]', "property", "og:image", imageUrl);
    setMeta('meta[property="og:site_name"]', "property", "og:site_name", "Noted");
    setMeta('meta[name="twitter:card"]', "name", "twitter:card", "summary_large_image");
    setMeta('meta[name="twitter:title"]', "name", "twitter:title", title);
    setMeta('meta[name="twitter:description"]', "name", "twitter:description", description);
    setMeta('meta[name="twitter:image"]', "name", "twitter:image", imageUrl);

    let canonicalElement = document.head.querySelector('link[rel="canonical"]');
    if (!canonicalElement) {
      canonicalElement = document.createElement("link");
      canonicalElement.rel = "canonical";
      document.head.append(canonicalElement);
    }
    canonicalElement.href = canonicalUrl;

    document.head.querySelectorAll('link[data-noted-hreflang="true"]').forEach((link) => link.remove());
    alternates.forEach(({ language, url }) => {
      const link = document.createElement("link");
      link.rel = "alternate";
      link.hreflang = language;
      link.href = absoluteUrl(url, "/");
      link.dataset.notedHreflang = "true";
      document.head.append(link);
    });

    document.head.querySelectorAll('link[rel="prev"], link[rel="next"]').forEach((link) => link.remove());
    if (previousPage) {
      const link = document.createElement("link");
      link.rel = "prev";
      link.href = absoluteUrl(previousPage, "/");
      document.head.append(link);
    }
    if (nextPage) {
      const link = document.createElement("link");
      link.rel = "next";
      link.href = absoluteUrl(nextPage, "/");
      document.head.append(link);
    }

    const schemaElement = document.getElementById("noted-seo-jsonld") || document.createElement("script");
    schemaElement.id = "noted-seo-jsonld";
    schemaElement.type = "application/ld+json";
    schemaElement.textContent = JSON.stringify(schemas).replace(/</g, "\\u003c");
    document.head.append(schemaElement);
  }, [
    alternates,
    breadcrumbs,
    canonical,
    description,
    googleSiteVerification,
    image,
    keywords,
    nextPage,
    pathname,
    previousPage,
    robots,
    searchAction,
    structuredData,
    title,
    type,
  ]);

  return null;
}

export function SEOProvider({ children }) {
  const { pathname } = useLocation();
  const [registeredPage, setRegisteredPage] = useState(null);
  useWebVitals();

  const setPageMetadata = useCallback((pageMetadata) => {
    setRegisteredPage(pageMetadata ? { pathname, metadata: pageMetadata } : null);
  }, [pathname]);
  const pageMetadata = registeredPage?.pathname === pathname ? registeredPage.metadata : null;

  const metadata = useMemo(
    () => ({ ...DEFAULT_METADATA, ...(PUBLIC_PAGES[pathname] || {}), ...pageMetadata }),
    [pageMetadata, pathname],
  );

  return (
    <SEOContext.Provider value={setPageMetadata}>
      <SEOHead metadata={metadata} pathname={pathname} />
      {children}
    </SEOContext.Provider>
  );
}

export default function SEO(options) {
  const setPageMetadata = useContext(SEOContext);
  if (!setPageMetadata) throw new Error("SEO must be rendered inside SEOProvider.");

  const signature = JSON.stringify({ robots: "index,follow", ...options });
  useEffect(() => {
    setPageMetadata(JSON.parse(signature));
    return () => setPageMetadata(null);
  }, [setPageMetadata, signature]);

  return null;
}
