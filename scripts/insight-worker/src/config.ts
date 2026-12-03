import { z } from "zod";

const envSchema = z.object({
  GOOGLE_CLIENT_EMAIL: z.string().email(),
  GOOGLE_PRIVATE_KEY: z.string().min(20),
  GOOGLE_PROJECT_ID: z.string().optional(),
  GOOGLE_BLOG_SHEET_ID: z
    .string()
    .default("1w2TMVQK-SzSqGgo7VinOrZ89vDQb-25GWOPmEeyRj54"),
  GOOGLE_BLOG_SHEET_NAME: z.string().default("Blog Index"),
  GOOGLE_ARTICLES_FOLDER_ID: z
    .string()
    .default("18KNlx6QEcBCqBQWF5shvlTl_zrnVDtyA"),
  GOOGLE_IMAGES_FOLDER_ID: z
    .string()
    .default("1dc6cYYDFl9yatjxBiXSDZ7kwOdt9BmVc"),
  OLLAMA_URL: z.string().url().default("http://127.0.0.1:11434"),
  OLLAMA_MODEL: z.string().default("qwen2.5:14b"),
  OLLAMA_FALLBACK_MODEL: z.string().default("qwen2.5:7b"),
  SITE_ORIGIN: z.string().url().default("https://www.opopa-partners.com"),
  GSC_SITE_URL: z.string().default("sc-domain:opopa-partners.com"),
  GA4_PROPERTY_ID: z.string().default("560091484"),
  INSIGHTS_REVALIDATE_SECRET: z.string().optional(),
  NEWSLETTER_BROADCAST_SECRET: z.string().optional(),
  RESEND_API_KEY: z.string().optional(),
  RESEND_FROM_EMAIL: z
    .string()
    .default("OPOPA Partners <contact@opopa-partners.com>"),
  TEAM_NOTIFY_EMAILS: z
    .string()
    .default("raphael@opopa-partners.com,max@opopa-partners.com"),
  DRY_RUN: z
    .string()
    .optional()
    .transform((v) => v === "1" || v === "true"),
  SKIP_ANALYTICS: z
    .string()
    .optional()
    .transform((v) => v === "1" || v === "true"),
});

export type WorkerConfig = z.infer<typeof envSchema> & {
  teamEmails: string[];
  privateKey: string;
};

function normalizePrivateKey(value: string) {
  return value
    .trim()
    .replace(/^['"]|['"]$/g, "")
    .replace(/\\n/g, "\n");
}

export function loadConfig(env: NodeJS.ProcessEnv = process.env): WorkerConfig {
  const parsed = envSchema.safeParse({
    GOOGLE_CLIENT_EMAIL: env.GOOGLE_CLIENT_EMAIL,
    GOOGLE_PRIVATE_KEY: env.GOOGLE_PRIVATE_KEY,
    GOOGLE_PROJECT_ID: env.GOOGLE_PROJECT_ID,
    GOOGLE_BLOG_SHEET_ID: env.GOOGLE_BLOG_SHEET_ID,
    GOOGLE_BLOG_SHEET_NAME: env.GOOGLE_BLOG_SHEET_NAME,
    GOOGLE_ARTICLES_FOLDER_ID: env.GOOGLE_ARTICLES_FOLDER_ID,
    GOOGLE_IMAGES_FOLDER_ID: env.GOOGLE_IMAGES_FOLDER_ID,
    OLLAMA_URL: env.OLLAMA_URL,
    OLLAMA_MODEL: env.OLLAMA_MODEL,
    OLLAMA_FALLBACK_MODEL: env.OLLAMA_FALLBACK_MODEL,
    SITE_ORIGIN: env.SITE_ORIGIN,
    GSC_SITE_URL: env.GSC_SITE_URL,
    GA4_PROPERTY_ID: env.GA4_PROPERTY_ID,
    INSIGHTS_REVALIDATE_SECRET: env.INSIGHTS_REVALIDATE_SECRET,
    NEWSLETTER_BROADCAST_SECRET: env.NEWSLETTER_BROADCAST_SECRET,
    RESEND_API_KEY: env.RESEND_API_KEY,
    RESEND_FROM_EMAIL: env.RESEND_FROM_EMAIL,
    TEAM_NOTIFY_EMAILS: env.TEAM_NOTIFY_EMAILS,
    DRY_RUN: env.DRY_RUN,
    SKIP_ANALYTICS: env.SKIP_ANALYTICS,
  });

  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((i) => `${i.path.join(".")}: ${i.message}`)
      .join("; ");
    throw new Error(`Invalid worker env: ${issues}`);
  }

  const data = parsed.data;
  return {
    ...data,
    privateKey: normalizePrivateKey(data.GOOGLE_PRIVATE_KEY),
    teamEmails: data.TEAM_NOTIFY_EMAILS.split(",")
      .map((e) => e.trim())
      .filter(Boolean),
  };
}

export const WRITE_SCOPES = [
  "https://www.googleapis.com/auth/spreadsheets",
  "https://www.googleapis.com/auth/documents",
  "https://www.googleapis.com/auth/drive",
  "https://www.googleapis.com/auth/webmasters.readonly",
  "https://www.googleapis.com/auth/analytics.readonly",
] as const;

export const CTA_SERVICES = [
  "Market Entry",
  "Sales Outsourcing",
  "Sales Coaching",
  "AI Sales Automation",
  "None",
] as const;

export type CtaService = (typeof CTA_SERVICES)[number];

export const FALLBACK_THEMES = [
  {
    title: "European market entry for Chinese industrial exporters",
    intent: "market entry europe chinese manufacturers",
    angle:
      "Practical first steps for exporters who need a local commercial foothold without building a full EU entity on day one.",
    cta: "Market Entry" as CtaService,
  },
  {
    title: "Commission only European sales representation",
    intent: "outsourced european sales representation",
    angle:
      "How manufacturers can start buyer outreach in France with a commission only model before committing to fixed headcount.",
    cta: "Sales Outsourcing" as CtaService,
  },
  {
    title: "Finding European distributors for industrial products",
    intent: "european distributors industrial manufacturers",
    angle:
      "How to shortlist and approach distributors when the product needs local stock, service, or certification support.",
    cta: "Sales Outsourcing" as CtaService,
  },
  {
    title: "Selling BESS and EV chargers into France",
    intent: "bess ev charger france market entry",
    angle:
      "Commercial priorities for Chinese greentech OEMs targeting French buyers and channel partners.",
    cta: "Market Entry" as CtaService,
  },
  {
    title: "After sales and spare parts for European industrial buyers",
    intent: "after sales spare parts europe manufacturers",
    angle:
      "Why European industrial buyers ask about service capacity early, and how exporters can answer without a full local warehouse.",
    cta: "Sales Outsourcing" as CtaService,
  },
] as const;
