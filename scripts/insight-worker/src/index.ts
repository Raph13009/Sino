import { loadConfig } from "./config.js";
import { checkOllama } from "./ollama.js";
import { researchThemes } from "./research.js";
import { writeArticles } from "./write.js";
import {
  publishPair,
  revalidateInsights,
  waitForLiveUrls,
} from "./publish.js";
import { sendNewsletterBlast, sendTeamEmail } from "./notify.js";

async function main() {
  const started = Date.now();
  console.log("[insight-worker] starting autonomous publish run");

  const config = loadConfig();

  const ollama = await checkOllama(config.OLLAMA_URL);
  if (!ollama.ok) {
    throw new Error(
      `Ollama unreachable at ${config.OLLAMA_URL}: ${ollama.error}. Run scripts/bootstrap-ollama.sh on the Dokploy host.`,
    );
  }
  const hasModel =
    ollama.models.some((m) => m.startsWith(config.OLLAMA_MODEL)) ||
    ollama.models.some((m) => m.startsWith(config.OLLAMA_FALLBACK_MODEL));
  if (!hasModel) {
    throw new Error(
      `Ollama is up but missing ${config.OLLAMA_MODEL} (and fallback ${config.OLLAMA_FALLBACK_MODEL}). Models: ${ollama.models.join(", ") || "(none)"}. Run: ollama pull ${config.OLLAMA_MODEL}`,
    );
  }
  console.log(`[insight-worker] ollama ok — models: ${ollama.models.join(", ")}`);

  const research = await researchThemes(config);
  console.log("[insight-worker] theme source:", research.source);
  for (const theme of research.ranked) {
    console.log(
      `  ${theme.selected ? "SELECTED" : "alt"} — ${theme.title} (score ${theme.score}) — ${theme.why}`,
    );
  }

  const existingSlug = research.inventory.find(
    (row) =>
      (row.status || "").toLowerCase() === "published" &&
      (row.slug || "").toLowerCase() ===
        research.selected.title
          .toLowerCase()
          .replace(/[^\w\s-]/g, "")
          .trim()
          .replace(/[\s_]+/g, "-"),
  );
  if (existingSlug) {
    console.warn(
      "[insight-worker] selected theme closely matches an existing published row; write step will still mint a unique slug via model output + sheet append guard is slug-based after write.",
    );
  }

  const articles = await writeArticles(config, research.selected);

  const slugTaken = research.inventory.some(
    (row) =>
      (row.status || "").toLowerCase() === "published" &&
      (row.slug || "").toLowerCase() === articles.en.slug.toLowerCase(),
  );
  if (slugTaken) {
    articles.en.slug = `${articles.en.slug}-${new Date().toISOString().slice(5, 10).replace("-", "")}`;
    articles.zh.slug = articles.en.slug;
    console.warn(`[insight-worker] slug collision — using ${articles.en.slug}`);
  }

  const publish = await publishPair(config, articles.en, articles.zh);
  const revalidate = await revalidateInsights(config);
  console.log("[insight-worker] revalidate:", revalidate);

  let live = { en: 0, zh: 0 };
  if (!config.DRY_RUN) {
    live = await waitForLiveUrls(publish.enUrl, publish.zhUrl);
  }

  const teamEmail = await sendTeamEmail(config, articles.en, publish);
  const newsletter = await sendNewsletterBlast(config, articles.en, publish);

  const elapsedSec = Math.round((Date.now() - started) / 1000);
  console.log(`
=== Insight worker summary ===
Selected: ${research.selected.title}
Why: ${research.selected.why}
Source: ${research.source}
EN: ${publish.enUrl} (HTTP ${live.en || "n/a"})
ZH: ${publish.zhUrl} (HTTP ${live.zh || "n/a"})
Cover: ${publish.coverFileId}
Team email: ${teamEmail}
Newsletter: ${newsletter}
Elapsed: ${elapsedSec}s
Dry run: ${config.DRY_RUN ? "yes" : "no"}
`);

  if (!config.DRY_RUN && (live.en !== 200 || live.zh !== 200)) {
    console.warn(
      "[insight-worker] live URLs not both 200 yet — CMS cache may still be warming (retry in ~3 minutes).",
    );
  }
}

main().catch((error) => {
  console.error("[insight-worker] FAILED", error);
  process.exit(1);
});
