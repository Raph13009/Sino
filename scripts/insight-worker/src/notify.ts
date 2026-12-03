import type { WorkerConfig } from "./config.js";
import type { ArticleDraft } from "./write.js";
import type { PublishResult } from "./publish.js";

function buildTeamHtml(input: {
  en: ArticleDraft;
  publish: PublishResult;
  publicCoverUrl: string;
}): string {
  const bullets = input.en.h2_recap
    .slice(0, 5)
    .map((b) => `<li>${escapeHtml(b)}</li>`)
    .join("");

  return `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8" /><title>A new article has been published</title></head>
<body style="margin:0;padding:0;background:#ebe7df;font-family:Georgia,'Times New Roman',serif;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#ebe7df;padding:32px 12px;">
    <tr><td align="center">
      <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background:#fafaf8;border:1px solid #d4cfc5;">
        <tr>
          <td style="background:#121417;padding:28px 36px 26px;">
            <img src="https://www.opopa-partners.com/brand/logo-dark.png" alt="OPOPA Partners" width="168" style="display:block;width:168px;max-width:50%;height:auto;border:0;" />
            <p style="margin:22px 0 0;font-family:Arial,Helvetica,sans-serif;font-size:12px;letter-spacing:0.1em;text-transform:uppercase;color:#b01e28;">Website update</p>
            <h1 style="margin:10px 0 0;font-family:Georgia,'Times New Roman',serif;font-size:26px;line-height:1.25;font-weight:normal;color:#fafaf8;">A new article has been published on the website</h1>
          </td>
        </tr>
        <tr><td style="height:4px;background:#b01e28;font-size:0;line-height:0;">&nbsp;</td></tr>
        <tr>
          <td style="padding:0;background:#121417;">
            <img src="${escapeAttr(input.publicCoverUrl)}" alt="" width="600" style="display:block;width:100%;max-width:600px;height:auto;border:0;" />
          </td>
        </tr>
        <tr>
          <td style="padding:32px 36px 8px;">
            <p style="margin:0;font-family:Arial,Helvetica,sans-serif;font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#5c6168;">New Insight</p>
            <p style="margin:12px 0 0;font-size:20px;line-height:1.35;color:#121417;">${escapeHtml(input.en.title)}</p>
            <p style="margin:16px 0 0;font-size:16px;line-height:1.55;color:#121417;">${escapeHtml(input.en.seo_description)}</p>
            <p style="margin:16px 0 0;font-size:15px;line-height:1.55;color:#5c6168;">${escapeHtml(input.en.angle)}</p>
          </td>
        </tr>
        <tr>
          <td style="padding:8px 36px 24px;">
            <p style="margin:0 0 10px;font-family:Arial,Helvetica,sans-serif;font-size:12px;letter-spacing:0.08em;text-transform:uppercase;color:#5c6168;">In this article</p>
            <ul style="margin:0;padding:0 0 0 18px;color:#121417;font-size:15px;line-height:1.6;">${bullets}</ul>
          </td>
        </tr>
        <tr>
          <td style="padding:0 36px 28px;">
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background:#f3f0e8;border:1px solid #d4cfc5;">
              <tr>
                <td style="padding:16px 20px;font-family:Arial,Helvetica,sans-serif;font-size:13px;color:#5c6168;line-height:1.5;">
                  <strong style="color:#121417;">Published</strong> ${escapeHtml(input.publish.publishedAt)}<br />
                  <strong style="color:#121417;">CTA service</strong> ${escapeHtml(input.en.cta_service)}<br />
                  <strong style="color:#121417;">Languages</strong> EN + zh-CN
                </td>
              </tr>
            </table>
          </td>
        </tr>
        <tr>
          <td style="padding:0 36px 36px;" align="left">
            <p style="margin:0;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:1.5;color:#5c6168;word-break:break-all;">
              EN: <a href="${escapeAttr(input.publish.enUrl)}" style="color:#b01e28;">${escapeHtml(input.publish.enUrl)}</a><br />
              ZH: <a href="${escapeAttr(input.publish.zhUrl)}" style="color:#b01e28;">${escapeHtml(input.publish.zhUrl)}</a>
            </p>
          </td>
        </tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function escapeAttr(value: string): string {
  return escapeHtml(value).replace(/'/g, "&#39;");
}

export async function sendTeamEmail(
  config: WorkerConfig,
  en: ArticleDraft,
  publish: PublishResult,
): Promise<string> {
  if (!config.RESEND_API_KEY) return "skipped (no RESEND_API_KEY)";
  if (config.DRY_RUN) return "skipped (dry run)";

  const publicCoverUrl = `${config.SITE_ORIGIN}/media/insights/${publish.coverFileId}`;
  const html = buildTeamHtml({ en, publish, publicCoverUrl });

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${config.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: config.RESEND_FROM_EMAIL,
      to: config.teamEmails,
      subject: "A new article has been published on the website",
      html,
    }),
  });

  if (!response.ok) {
    const text = await response.text();
    return `failed (${response.status}): ${text.slice(0, 200)}`;
  }
  return `sent to ${config.teamEmails.join(", ")}`;
}

export async function sendNewsletterBlast(
  config: WorkerConfig,
  en: ArticleDraft,
  publish: PublishResult,
): Promise<string> {
  if (!config.NEWSLETTER_BROADCAST_SECRET) {
    return "skipped (no NEWSLETTER_BROADCAST_SECRET)";
  }
  if (config.DRY_RUN) return "skipped (dry run)";

  const response = await fetch(
    `${config.SITE_ORIGIN}/api/newsletter/broadcast`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${config.NEWSLETTER_BROADCAST_SECRET}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        enTitle: en.title,
        seoDescription: en.seo_description,
        angle: en.angle,
        enUrl: publish.enUrl,
        zhUrl: publish.zhUrl,
        coverUrl: `${config.SITE_ORIGIN}/media/insights/${publish.coverFileId}`,
        ctaService: en.cta_service,
        publishedAt: publish.publishedAt,
        bullets: en.h2_recap.slice(0, 5),
      }),
    },
  );

  if (response.status === 501) return "skipped (broadcast not configured on site)";
  if (!response.ok) {
    const text = await response.text();
    return `failed (${response.status}): ${text.slice(0, 200)}`;
  }
  const data = (await response.json()) as { sent?: number; note?: string };
  if (typeof data.sent === "number") return `ok (sent=${data.sent})`;
  return data.note || "ok";
}
