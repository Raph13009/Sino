import type { WorkerConfig } from "./config.js";
import {
  appendBlogRows,
  createGoogleClient,
  createGoogleDocFromText,
  uploadImageFromUrl,
} from "./google.js";
import type { ArticleDraft } from "./write.js";
import { docBodyFromArticle } from "./write.js";

const FALLBACK_COVERS = [
  "https://www.opopa-partners.com/images/insights-covers/european-sales-representation-foreign-companies.jpg",
  "https://www.opopa-partners.com/images/insights-covers/greentech-partners-europe-cover.jpg",
];

export type PublishResult = {
  translationGroup: string;
  publishedAt: string;
  enDocUrl: string;
  zhDocUrl: string;
  coverUrl: string;
  coverFileId: string;
  enUrl: string;
  zhUrl: string;
};

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

function translationGroupId(): string {
  const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, "");
  const rand = Math.random().toString(36).slice(2, 6);
  return `auto-${stamp}-${rand}`;
}

async function resolveCover(
  client: ReturnType<typeof createGoogleClient>,
  config: WorkerConfig,
  slug: string,
): Promise<{ id: string; webViewLink: string }> {
  const candidates = [
    ...FALLBACK_COVERS,
    // Unsplash source (no key required for simple redirects; may fail — we catch)
    `https://source.unsplash.com/1600x900/?industrial,factory,europe&sig=${encodeURIComponent(slug)}`,
  ];

  let lastError: unknown;
  for (const url of candidates) {
    try {
      return await uploadImageFromUrl(
        client,
        config,
        url,
        `${slug}-cover.jpg`,
      );
    } catch (error) {
      lastError = error;
      console.warn(
        `[publish] cover candidate failed (${url}):`,
        error instanceof Error ? error.message : error,
      );
    }
  }
  throw lastError instanceof Error
    ? lastError
    : new Error("All cover upload attempts failed");
}

export async function publishPair(
  config: WorkerConfig,
  en: ArticleDraft,
  zh: ArticleDraft,
): Promise<PublishResult> {
  const client = createGoogleClient(config);
  const publishedAt = today();
  const translationGroup = translationGroupId();

  if (config.DRY_RUN) {
    console.log("[publish] DRY_RUN — skipping Drive/Sheets writes");
    return {
      translationGroup,
      publishedAt,
      enDocUrl: "dry-run://en",
      zhDocUrl: "dry-run://zh",
      coverUrl: FALLBACK_COVERS[0],
      coverFileId: "dry-run",
      enUrl: `${config.SITE_ORIGIN}/insights/${en.slug}`,
      zhUrl: `${config.SITE_ORIGIN}/zh/insights/${en.slug}`,
    };
  }

  const cover = await resolveCover(client, config, en.slug);
  const coverUrl = `https://drive.google.com/file/d/${cover.id}/view?usp=drive_link`;

  const enDoc = await createGoogleDocFromText(
    client,
    config,
    en.title,
    docBodyFromArticle(en),
  );
  const zhDoc = await createGoogleDocFromText(
    client,
    config,
    zh.title,
    docBodyFromArticle(zh),
  );

  const base = {
    status: "Published",
    translation_group: translationGroup,
    slug: en.slug,
    category: en.category || "Market Entry",
    author: "OPOPA Partners",
    published_at: publishedAt,
    updated_at: publishedAt,
    target_keyword: en.target_keyword,
    cover_image_url: coverUrl,
    cta_service: en.cta_service,
    featured: "",
  };

  // Columns A→P
  const enRow = [
    base.status,
    "en",
    base.translation_group,
    en.title,
    base.slug,
    en.seo_title,
    en.seo_description,
    base.category,
    base.author,
    base.published_at,
    base.updated_at,
    base.target_keyword,
    enDoc.webViewLink,
    base.cover_image_url,
    base.cta_service,
    base.featured,
  ];
  const zhRow = [
    base.status,
    "zh-CN",
    base.translation_group,
    zh.title,
    base.slug,
    zh.seo_title,
    zh.seo_description,
    zh.category || base.category,
    base.author,
    base.published_at,
    base.updated_at,
    zh.target_keyword || base.target_keyword,
    zhDoc.webViewLink,
    base.cover_image_url,
    base.cta_service,
    base.featured,
  ];

  await appendBlogRows(client, config, [enRow, zhRow]);

  return {
    translationGroup,
    publishedAt,
    enDocUrl: enDoc.webViewLink,
    zhDocUrl: zhDoc.webViewLink,
    coverUrl,
    coverFileId: cover.id,
    enUrl: `${config.SITE_ORIGIN}/insights/${en.slug}`,
    zhUrl: `${config.SITE_ORIGIN}/zh/insights/${en.slug}`,
  };
}

export async function revalidateInsights(config: WorkerConfig): Promise<string> {
  if (!config.INSIGHTS_REVALIDATE_SECRET) {
    return "skipped (no INSIGHTS_REVALIDATE_SECRET)";
  }
  if (config.DRY_RUN) return "skipped (dry run)";

  const response = await fetch(`${config.SITE_ORIGIN}/api/insights/revalidate`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.INSIGHTS_REVALIDATE_SECRET}`,
    },
  });
  if (!response.ok) {
    return `failed (${response.status})`;
  }
  return "ok";
}

export async function waitForLiveUrls(
  enUrl: string,
  zhUrl: string,
  attempts = 8,
  delayMs = 20_000,
): Promise<{ en: number; zh: number }> {
  let enStatus = 0;
  let zhStatus = 0;
  for (let i = 0; i < attempts; i += 1) {
    const [enRes, zhRes] = await Promise.all([
      fetch(enUrl, { method: "GET", redirect: "follow" }),
      fetch(zhUrl, { method: "GET", redirect: "follow" }),
    ]);
    enStatus = enRes.status;
    zhStatus = zhRes.status;
    if (enStatus === 200 && zhStatus === 200) break;
    if (i < attempts - 1) {
      console.log(
        `[publish] waiting for live URLs (en=${enStatus} zh=${zhStatus}), attempt ${i + 1}/${attempts}`,
      );
      await new Promise((r) => setTimeout(r, delayMs));
    }
  }
  return { en: enStatus, zh: zhStatus };
}
