import { z } from "zod";
import type { WorkerConfig, CtaService } from "./config.js";
import { CTA_SERVICES } from "./config.js";
import { ollamaChatWithFallback } from "./ollama.js";
import type { ThemeCandidate } from "./research.js";
import { slugify } from "./research.js";

const articleSchema = z.object({
  title: z.string().min(8).max(120),
  seo_title: z.string().min(8).max(70),
  seo_description: z.string().min(40).max(170),
  slug: z.string().min(5).max(90),
  category: z.string().min(2).max(60),
  cta_service: z.enum(CTA_SERVICES),
  target_keyword: z.string().min(3).max(80),
  angle: z.string().min(20).max(280),
  body: z.string().min(250),
  h2_recap: z.array(z.string()).min(3).max(6),
});

export type ArticleDraft = z.infer<typeof articleSchema>;

function stripCodeFences(text: string): string {
  return text
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();
}

function hasDashList(body: string): boolean {
  return body.split("\n").some((line) => /^\s*[-–—•]\s+/.test(line));
}

function cleanBody(body: string): string {
  return body
    .split("\n")
    .map((line) => line.replace(/^\s*[-–—•]\s+/, ""))
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function extractJsonObject(text: string): unknown {
  const cleaned = stripCodeFences(text);
  try {
    return JSON.parse(cleaned);
  } catch {
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start >= 0 && end > start) {
      return JSON.parse(cleaned.slice(start, end + 1));
    }
    throw new Error("Model did not return valid JSON");
  }
}

const SYSTEM_EN = `You are an editor for OPOPA Partners (EU–China industrial commercial development).
Write practical Insights for Asian manufacturers selling into Europe.
Rules:
1. Return ONLY a single JSON object. No markdown fences.
2. body must be plain paragraphs and H2 lines as questions (prefix with "## ").
3. NEVER use bullet lists or lines starting with -, –, —, or •.
4. Do not invent metrics, clients, case studies, or office locations.
5. Keep tone professional and concrete.
6. cta_service must be one of: ${CTA_SERVICES.join(" | ")}.
7. slug must be kebab-case English.
JSON keys: title, seo_title, seo_description, slug, category, cta_service, target_keyword, angle, body, h2_recap (array of 3-5 short phrases).`;

const SYSTEM_ZH = `你是 OPOPA Partners 的中文编辑（欧中工业市场拓展）。
为面向欧洲销售的亚洲制造企业撰写实用洞察文章。
规则：
1. 只返回一个 JSON 对象，不要 markdown 代码块。
2. body 用完整段落；小标题用问题形式，并以 "## " 开头。
3. 禁止项目符号列表，禁止以 -、–、—、• 开头的行。
4. 不要编造数据、客户案例或办公室地址。
5. cta_service 必须是：${CTA_SERVICES.join(" | ")}。
6. slug 使用英文 kebab-case（可与英文版相同）。
JSON 字段：title, seo_title, seo_description, slug, category, cta_service, target_keyword, angle, body, h2_recap。`;

async function generateOne(
  config: WorkerConfig,
  theme: ThemeCandidate,
  language: "en" | "zh-CN",
  enSlug?: string,
): Promise<ArticleDraft> {
  const system = language === "en" ? SYSTEM_EN : SYSTEM_ZH;
  const user =
    language === "en"
      ? `Theme title: ${theme.title}
Search intent: ${theme.intent}
Angle: ${theme.angle}
Preferred CTA: ${theme.cta}
Write a concise Insight (~450-650 words, 3-4 H2 questions) as JSON.`
      : `Translate and adapt this Insight theme for Simplified Chinese readers.
Theme title (EN hint): ${theme.title}
Intent: ${theme.intent}
Angle: ${theme.angle}
Preferred CTA: ${theme.cta}
Preferred slug: ${enSlug || slugify(theme.title)}
Write a concise Chinese Insight (3-4 H2 questions, similar depth to ~450-650 EN words) as JSON.`;

  const { content, modelUsed } = await ollamaChatWithFallback({
    baseUrl: config.OLLAMA_URL,
    model: config.OLLAMA_MODEL,
    fallbackModel: config.OLLAMA_FALLBACK_MODEL,
    messages: [
      { role: "system", content: system },
      { role: "user", content: user },
    ],
  });

  console.log(`[write] ${language} drafted with ${modelUsed}`);

  const parsed = articleSchema.parse(extractJsonObject(content));
  let body = cleanBody(parsed.body);
  if (hasDashList(body)) {
    body = cleanBody(body);
  }

  const slug = slugify(parsed.slug || enSlug || parsed.title);
  const cta = (CTA_SERVICES.includes(parsed.cta_service as CtaService)
    ? parsed.cta_service
    : theme.cta) as CtaService;

  return {
    ...parsed,
    body,
    slug,
    cta_service: cta,
    target_keyword: parsed.target_keyword || theme.intent,
    angle: parsed.angle || theme.angle,
  };
}

export async function writeArticles(
  config: WorkerConfig,
  theme: ThemeCandidate,
): Promise<{ en: ArticleDraft; zh: ArticleDraft }> {
  const en = await generateOne(config, theme, "en");
  const zh = await generateOne(config, theme, "zh-CN", en.slug);
  zh.slug = en.slug;
  zh.cta_service = en.cta_service;
  return { en, zh };
}

export function docBodyFromArticle(article: ArticleDraft): string {
  // Spreadsheet title is the page H1 — do not repeat H1 in the Doc.
  return `${article.body.trim()}\n`;
}
