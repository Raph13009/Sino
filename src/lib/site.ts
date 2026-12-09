const PRODUCTION_SITE_URL = "https://www.opopa-partners.com";

export const siteConfig = {
  name: "OPOPA",
  legalName: "OPOPA Partners",
  tagline: "Markets in Sync",
  description:
    "OPOPA Partners connects European and Chinese businesses through learning expeditions, technology partnerships and international business development, with a presence in France and China.",
  /** Canonical origin. Not taken from env; preview/localhost must never leak. */
  url: PRODUCTION_SITE_URL,
  locale: "en",
  locales: ["en", "fr", "zh"] as const,
  defaultLocale: "en" as const,
  /** Public contact used in the footer, contact page, schema and legal pages. */
  email: "contact@opopa-partners.com",
  /** SIRET confirmed. Legal form is not confirmed, so it is not published. */
  siret: "92011864300021",
  /** Company LinkedIn, footer, contact page. Founders keep personal URLs below. */
  companyLinkedIn: "https://www.linkedin.com/company/opopa-partners",
  founders: {
    maxMarchesseauLaskar: {
      linkedIn: "https://www.linkedin.com/in/max-marchesseau-laskar/",
      email: "max@opopa-partners.com",
    },
    raphaelLevy: {
      linkedIn: "https://www.linkedin.com/in/raphael-levy-london/",
      email: "raphael@opopa-partners.com",
    },
  },
  primaryCta: {
    label: "Discuss with us",
    href: "/contact",
  },
  /** Dedicated 1200×630 brand card from `src/app/opengraph-image.tsx`. */
  ogImage: "/opengraph-image",
} as const;

export type Locale = (typeof siteConfig.locales)[number];

/**
 * Noindex Vercel Preview and `vercel dev` only.
 * Production (`VERCEL_ENV=production`) and hosts without VERCEL_ENV stay indexable.
 */
export function shouldNoIndexDeployment() {
  const env = process.env.VERCEL_ENV;
  return env === "preview" || env === "development";
}

export function isProductionDeployment() {
  if (shouldNoIndexDeployment()) return false;
  if (process.env.VERCEL_ENV === "production") return true;
  return process.env.NODE_ENV === "production";
}

export function absoluteUrl(path = "/") {
  const base = siteConfig.url.replace(/\/$/, "");
  if (!path || path === "/") return base;
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `${base}${normalized}`;
}
