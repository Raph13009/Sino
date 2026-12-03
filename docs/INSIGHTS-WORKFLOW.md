# Insights CMS workflow

Insights are published from Google Drive. Editors do **not** need Git, Cursor, or a deploy to publish an article.

Public URLs stay on the existing Insights IA:

- English (canonical, unprefixed): `/insights`, `/insights/[slug]`
- Simplified Chinese: `/zh/insights`, `/zh/insights/[slug]`
- `/blog` redirects to `/insights`

`translation_group` is never part of the URL. It only links translations.

## How editors publish

1. Create a Google Doc in the Blog CMS **Articles** folder.
2. Format with native Google Docs styles:
   - **Title** (the webpage uses the spreadsheet `title` as the single `<h1>`; the Doc title is not rendered again)
   - **Heading 2** / **Heading 3**
   - Normal paragraphs, bold, italic, links, bullets, numbered lists
3. Upload the cover image into the Drive **Images** folder (JPG, PNG or WebP).
4. Copy the Drive sharing URL (`https://drive.google.com/file/d/FILE_ID/view?...`) into `cover_image_url`.
5. Add a row on the **Blog Index** tab of **OPOPA Blog Index**.
6. Fill SEO fields (`seo_title`, `seo_description`, `slug`, `category`, `author`, dates).
7. Set `language` to `en` or `zh-CN`.
8. For a translation pair, reuse the same `translation_group` on both rows.
9. Set `status` to **Published**.

Within about **10 minutes** (or immediately after calling the optional revalidate endpoint) the article appears on OPOPA.

Only `Published` rows are public, indexable, or listed in the sitemap. Draft / Review / Archived never get article URLs.

## Chinese translations

One Google Doc and one CMS row per language.

English:

- `language = en`
- `translation_group = example-001`
- `slug = chinese-industrial-companies-enter-europe`

Chinese:

- `language = zh-CN`
- `translation_group = example-001`
- `slug` may match the English slug or differ

The site locale remains `zh` with HTML `lang="zh-Hans"` and URLs under `/zh/...`. The language switcher on an article jumps to the published counterpart in the same `translation_group`. If none exists, it falls back to the Insights homepage.

hreflang is reciprocal and only includes Published translations.

## Spreadsheet columns

`status`, `language`, `translation_group`, `title`, `slug`, `seo_title`, `seo_description`, `category`, `author`, `published_at`, `updated_at`, `target_keyword`, `doc_url`, `cover_image_url`, `cta_service`, `featured`

`target_keyword` is editorial only. It is never output as meta keywords or schema spam.

`cta_service` still maps to existing service routes for reverse links on service pages. It does not control the article footer CTA, which always goes to Contact.

| CMS value | Related-service lookup |
| --- | --- |
| Market Entry | `/services/european-market-entry` |
| Sales Outsourcing | `/services/european-sales-representation` |
| Sales Coaching | `/services/european-sales-representation` |
| AI Sales Automation | `/services/sales-ai-automation` |
| None | none |

Sales coaching is not a separate public service. The CMS value remains so existing rows keep a destination; it resolves to European Sales Representation, where coaching is a supporting module.

## Environment setup

Required on Vercel (Production, and Preview if you want Insights there):

```bash
GOOGLE_CLIENT_EMAIL=
GOOGLE_PRIVATE_KEY=
GOOGLE_BLOG_SHEET_ID=1w2TMVQK-SzSqGgo7VinOrZ89vDQb-25GWOPmEeyRj54
```

Optional:

```bash
GOOGLE_PROJECT_ID=
INSIGHTS_REVALIDATE_SECRET=
```

`GOOGLE_PRIVATE_KEY` is the service-account private key, including `-----BEGIN PRIVATE KEY-----` / `-----END PRIVATE KEY-----`. In Vercel, keep the `\n` escape sequences.

Do not prefix these with `NEXT_PUBLIC_`. Google APIs run server-side only.

## Google Drive permission (required)

1. Create a Google Cloud project (free) and enable:
   - Google Sheets API
   - Google Docs API
   - Google Drive API
2. Create a **service account** (no Google Workspace needed).
3. Download the JSON key. Use `client_email` and `private_key` as env vars.
4. Share these Drive items with the service account email (`...@....iam.gserviceaccount.com`):
   - the **OPOPA Blog Index** spreadsheet as **Editor** (Insights CMS read + newsletter signup writes to the `Newsletter` tab)
   - the CMS folder that contains **Articles** and **Images** as **Viewer** (sharing the parent folder is enough)
5. Set `NEWSLETTER_BROADCAST_SECRET` on Vercel so publish skills can `POST /api/newsletter/broadcast` to email active newsletter subscribers when a new Insight goes live.

Editors can keep using a normal Gmail account. They never use the service account.

## Optional instant publish

```bash
curl -X POST https://www.opopa-partners.com/api/insights/revalidate \
  -H "Authorization: Bearer $INSIGHTS_REVALIDATE_SECRET"
```

Otherwise wait for the ~3-minute cache window.

## Caching

- CMS index and article bodies: ~3 minutes
- Cover images: keyed by Drive file ID, optimized variants cached ~30 days at the CDN (`stale-while-revalidate` up to a year)
- Changing `cover_image_url` to a new Drive file creates a new cache key and appears with the CMS window
- If Google is temporarily unavailable, previously cached pages and images keep serving

## Autopublish Dokploy (Ollama local)

Scheduled Insight publishing no longer uses Cursor Automations (token cost). It runs as **one** Dokploy Compose service in project **BoostAI** with **local Ollama**.

Code: [`scripts/insight-worker/`](../scripts/insight-worker/README.md)

| Item | Value |
|------|--------|
| Dokploy | BoostAI → production → compose **`opopa-insight-worker`** (single stack) |
| Schedule | `OPOPA Insight MonWedFri` — `0 9 * * 1,3,5` Europe/Paris |
| Command | `node dist/index.js` inside service `insight-worker` |
| LLM | Ollama in the same compose — **`qwen2.5:3b`** (7b/14b OOM on this host) |
| CMS write | SA with **Editor** on Blog Index + Articles + Images |
| Notify | Resend team email + optional `POST /api/newsletter/broadcast` |

Do **not** create extra compose apps for retries. Redeploy the same `opopa-insight-worker` only. Avoid spamming **Run manually** while a schedule job is already `running` (CPU Ollama is slow).

One-shot publish (local or host):

```bash
cd scripts/insight-worker
cp .env.example .env   # fill secrets
npm install
npm run publish-once
```

Cursor Automation **Blog-3/w** has been deleted (cutover done).
