import { Resend } from "resend";
import type { Locale } from "@/i18n/config";
import {
  getFromAddress,
  getNotificationEmail,
  getResendApiKey,
} from "@/lib/contact/config";
import type { ContactPayload } from "@/lib/contact/schema";

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function firstName(name: string) {
  const trimmed = name.trim();
  const [first] = trimmed.split(/\s+/);
  return first || trimmed;
}

function formatOptional(value: string) {
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : "—";
}

function getResendClient() {
  const apiKey = getResendApiKey();
  if (!apiKey) return null;
  return new Resend(apiKey);
}

function notificationContent(payload: ContactPayload, locale: Locale) {
  const phone = formatOptional(payload.phone);
  const submittedAt = new Date().toISOString();
  const fields = [
    ["Name", payload.name],
    ["Company", payload.company],
    ["Work email", payload.email],
    ["Country", payload.country],
    ["Project", payload.projectType],
    ["Industry", payload.industry],
    ["Phone / WeChat", phone],
    ["Project / expansion need", payload.message],
    ["Locale", locale],
    ["Submitted", submittedAt],
  ] as const;

  const text = [
    "A new enquiry was submitted on the OPOPA website.",
    "",
    ...fields.map(([label, value]) => `${label}: ${value}`),
  ].join("\n");

  const rows = fields
    .map(
      ([label, value]) =>
        `<tr><th align="left" style="padding:6px 12px 6px 0;vertical-align:top;color:#30353b;font-weight:500;">${escapeHtml(label)}</th><td style="padding:6px 0;white-space:pre-wrap;">${escapeHtml(value)}</td></tr>`,
    )
    .join("");

  const html = `
    <p>A new enquiry was submitted on the OPOPA website.</p>
    <table style="border-collapse:collapse;font-size:15px;line-height:1.5;">${rows}</table>
  `;

  return { text, html };
}

export type EnquiryKind = "contact" | "expedition";

const expeditionConfirmation: Record<
  Locale,
  { subject: string; lines: (name: string) => string[]; sign: string }
> = {
  en: {
    subject: "Thank you for your request | OPOPA Partners",
    lines: (n) => [
      `Hi ${n},`,
      "Thank you for your interest in a learning expedition to China with OPOPA Partners.",
      "We have received your request and will reply with the next step on your objectives.",
    ],
    sign: "Best,",
  },
  fr: {
    subject: "Merci pour votre demande | OPOPA Partners",
    lines: (n) => [
      `Bonjour ${n},`,
      "Merci de votre intérêt pour une learning expedition en Chine avec OPOPA Partners.",
      "Nous avons bien reçu votre demande et vous répondons avec la prochaine étape sur vos objectifs.",
    ],
    sign: "Bien cordialement,",
  },
  zh: {
    subject: "感谢您的咨询 | OPOPA Partners",
    lines: (n) => [
      `您好 ${n}，`,
      "感谢您关注与 OPOPA Partners 合作的中国学习考察项目。",
      "我们已收到您的需求，并将就您的目标回复下一步。",
    ],
    sign: "此致，",
  },
};

function confirmationContent(
  payload: ContactPayload,
  locale: Locale,
  kind: EnquiryKind,
) {
  const name = firstName(payload.name);

  if (kind === "expedition") {
    const c = expeditionConfirmation[locale];
    const lines = c.lines(name);
    return {
      subject: c.subject,
      text: [...lines.flatMap((l) => [l, ""]), c.sign, "OPOPA Partners"].join("\n"),
      html:
        lines.map((l) => `<p>${escapeHtml(l)}</p>`).join("") +
        `<p>${c.sign}<br />OPOPA Partners</p>`,
    };
  }

  if (locale === "zh") {
    return {
      subject: "感谢您联系 OPOPA",
      text: [
        `您好 ${name}，`,
        "",
        "感谢您联系 OPOPA。",
        "",
        "我们已收到您的咨询，并将审阅您提供的信息。",
        "",
        "我们会回复并给出下一步。",
        "",
        "此致，",
        "OPOPA",
      ].join("\n"),
      html: `
        <p>您好 ${escapeHtml(name)}，</p>
        <p>感谢您联系 OPOPA。</p>
        <p>我们已收到您的咨询，并将审阅您提供的信息。</p>
        <p>我们会回复并给出下一步。</p>
        <p>此致，<br />OPOPA</p>
      `,
    };
  }

  if (locale === "fr") {
    return {
      subject: "Merci d'avoir contacté OPOPA",
      text: [
        `Bonjour ${name},`,
        "",
        "Merci d'avoir contacté OPOPA.",
        "",
        "Nous avons bien reçu votre demande et allons lire les informations que vous avez partagées.",
        "",
        "Nous répondons avec la prochaine étape.",
        "",
        "Bien cordialement,",
        "OPOPA",
      ].join("\n"),
      html: `
        <p>Bonjour ${escapeHtml(name)},</p>
        <p>Merci d'avoir contacté OPOPA.</p>
        <p>Nous avons bien reçu votre demande et allons lire les informations que vous avez partagées.</p>
        <p>Nous répondons avec la prochaine étape.</p>
        <p>Bien cordialement,<br />OPOPA</p>
      `,
    };
  }

  return {
    subject: "Thank you for contacting OPOPA",
    text: [
      `Hi ${name},`,
      "",
      "Thank you for contacting OPOPA.",
      "",
      "We have received your enquiry and will review the information you shared.",
      "",
      "We will reply with the next step.",
      "",
      "Best,",
      "OPOPA",
    ].join("\n"),
    html: `
      <p>Hi ${escapeHtml(name)},</p>
      <p>Thank you for contacting OPOPA.</p>
      <p>We have received your enquiry and will review the information you shared.</p>
      <p>We will reply with the next step.</p>
      <p>Best,<br />OPOPA</p>
    `,
  };
}

/**
 * Sends the internal notification and visitor confirmation.
 * Do not send submitted field values to analytics from this module.
 */
export async function sendContactEmails(
  payload: ContactPayload,
  locale: Locale,
  kind: EnquiryKind = "contact",
): Promise<{ ok: true } | { ok: false; reason: "missing_key" | "delivery" }> {
  const resend = getResendClient();
  if (!resend) {
    console.error("[contact] RESEND_API_KEY is not configured");
    return { ok: false, reason: "missing_key" };
  }

  const from = getFromAddress();
  const notifyTo = getNotificationEmail();
  const notification = notificationContent(payload, locale);
  const confirmation = confirmationContent(payload, locale, kind);

  const internal = await resend.emails.send({
    from,
    to: notifyTo,
    replyTo: payload.email,
    subject: `${kind === "expedition" ? "New expedition request" : "New OPOPA enquiry"}: ${payload.company}`,
    text: notification.text,
    html: notification.html,
  });

  if (internal.error) {
    console.error("[contact] failed to send internal notification", {
      name: internal.error.name,
    });
    return { ok: false, reason: "delivery" };
  }

  const visitor = await resend.emails.send({
    from,
    to: payload.email,
    replyTo: notifyTo,
    subject: confirmation.subject,
    text: confirmation.text,
    html: confirmation.html,
  });

  if (visitor.error) {
    console.error("[contact] failed to send visitor confirmation", {
      name: visitor.error.name,
    });
  }

  return { ok: true };
}
