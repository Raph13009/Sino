import type { WorkerConfig, CtaService } from "./config.js";
import { FALLBACK_THEMES } from "./config.js";
import {
  createGoogleClient,
  fetchBlogIndex,
  queryGa4Landings,
  queryGsc,
  type SheetRow,
} from "./google.js";

export type ThemeCandidate = {
  title: string;
  intent: string;
  angle: string;
  cta: CtaService;
  score: number;
  why: string;
  selected?: boolean;
};

function utcDate(daysAgo: number): string {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - daysAgo);
  return d.toISOString().slice(0, 10);
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80);
}

function isBrandQuery(query: string): boolean {
  const q = query.toLowerCase();
  return q.includes("opopa") || q.includes("欧博派");
}

function alreadyCovered(rows: SheetRow[], title: string, intent: string): boolean {
  const hay = `${title} ${intent}`.toLowerCase();
  return rows.some((row) => {
    if ((row.status || "").toLowerCase() !== "published") return false;
    const existing = `${row.title || ""} ${row.slug || ""} ${row.target_keyword || ""}`.toLowerCase();
    const titleWords = hay.split(/\s+/).filter((w) => w.length > 4).slice(0, 4);
    const hits = titleWords.filter((w) => existing.includes(w)).length;
    return hits >= 3;
  });
}

export async function researchThemes(config: WorkerConfig): Promise<{
  inventory: SheetRow[];
  ranked: ThemeCandidate[];
  selected: ThemeCandidate;
  source: "gsc+ga" | "gsc" | "fallback";
}> {
  const client = createGoogleClient(config);
  const inventory = await fetchBlogIndex(client, config);
  const publishedSlugs = new Set(
    inventory
      .filter((r) => (r.status || "").toLowerCase() === "published")
      .map((r) => (r.slug || "").toLowerCase()),
  );

  let source: "gsc+ga" | "gsc" | "fallback" = "fallback";
  const ranked: ThemeCandidate[] = [];

  if (!config.SKIP_ANALYTICS) {
    try {
      const end = utcDate(2);
      const start14 = utcDate(16);
      const start28 = utcDate(30);
      const [rows14, rows28] = await Promise.all([
        queryGsc(client, config, start14, end, ["query"]),
        queryGsc(client, config, start28, end, ["query"]),
      ]);
      source = "gsc";

      const merged = new Map<
        string,
        { clicks: number; impressions: number; position: number }
      >();
      for (const row of [...rows28, ...rows14]) {
        const key = (row.keys[0] || "").toLowerCase().trim();
        if (!key || isBrandQuery(key)) continue;
        const prev = merged.get(key);
        if (!prev || row.impressions > prev.impressions) {
          merged.set(key, {
            clicks: row.clicks,
            impressions: row.impressions,
            position: row.position,
          });
        }
      }

      const scored = [...merged.entries()]
        .map(([query, stats]) => {
          const ctrGap =
            stats.impressions >= 20 &&
            stats.clicks === 0 &&
            stats.position >= 1 &&
            stats.position <= 15;
          const volumeGap = stats.impressions >= 40 && stats.position > 10;
          let score = 0;
          const reasons: string[] = [];
          if (ctrGap) {
            score += 50;
            reasons.push(
              `CTR gap: ${stats.impressions} impr, 0 clicks, pos ${stats.position.toFixed(1)}`,
            );
          }
          if (volumeGap) {
            score += 30;
            reasons.push(
              `Volume gap: ${stats.impressions} impr at pos ${stats.position.toFixed(1)}`,
            );
          }
          score += Math.min(20, Math.floor(stats.impressions / 10));

          const opopaFit =
            /europe|european|france|distributor|market entry|sales|bess|charger|industrial|manufactur|export/i.test(
              query,
            );
          if (opopaFit) score += 25;
          else score -= 10;

          const title = query
            .split(/\s+/)
            .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
            .join(" ");

          return {
            title: title.slice(0, 90),
            intent: query,
            angle: `Search demand around “${query}” with room for a practical OPOPA Insight.`,
            cta: (/sales|represent|distributor/i.test(query)
              ? "Sales Outsourcing"
              : "Market Entry") as CtaService,
            score,
            why: reasons.join("; ") || `Impressions ${stats.impressions}`,
          } satisfies ThemeCandidate;
        })
        .filter((t) => t.score > 20)
        .filter((t) => !alreadyCovered(inventory, t.title, t.intent))
        .filter((t) => !publishedSlugs.has(slugify(t.title)))
        .sort((a, b) => b.score - a.score)
        .slice(0, 8);

      ranked.push(...scored);

      try {
        await queryGa4Landings(client, config, start14, end);
        source = "gsc+ga";
      } catch (error) {
        console.warn(
          "[research] GA4 unavailable, continuing with GSC only:",
          error instanceof Error ? error.message : error,
        );
      }
    } catch (error) {
      console.warn(
        "[research] Analytics unavailable, using fallback themes:",
        error instanceof Error ? error.message : error,
      );
      source = "fallback";
    }
  }

  if (ranked.length < 3) {
    for (const theme of FALLBACK_THEMES) {
      if (alreadyCovered(inventory, theme.title, theme.intent)) continue;
      if (publishedSlugs.has(slugify(theme.title))) continue;
      ranked.push({
        title: theme.title,
        intent: theme.intent,
        angle: theme.angle,
        cta: theme.cta,
        score: 40,
        why: "Fallback OPOPA theme rotation (analytics unavailable or thin)",
      });
      if (ranked.length >= 6) break;
    }
  }

  if (ranked.length === 0) {
    throw new Error(
      "No theme candidates left. All fallback themes appear published. Add new FALLBACK_THEMES or clear duplicates.",
    );
  }

  const top3 = ranked.slice(0, 3).map((t, i) => ({
    ...t,
    selected: i === 0,
  }));
  const selected = top3[0];

  return { inventory, ranked: top3, selected, source };
}

export { slugify };
