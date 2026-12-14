"use server";

import { headers } from "next/headers";
import { z } from "zod";
import { getExpeditionCopy } from "@/content/expeditions";
import { isLocale, type Locale } from "@/i18n/config";
import { sendContactEmails } from "@/lib/contact/email";
import {
  allowContactAttempt,
  beginSubmission,
  endSubmission,
  getClientIp,
  markSubmitted,
  submissionKey,
  wasRecentlySubmitted,
} from "@/lib/contact/rate-limit";
import { verifyTurnstileToken } from "@/lib/contact/turnstile";

export type ExpeditionFormState = {
  status: "idle" | "success" | "error";
  message?: string;
  errors?: Record<string, string>;
  revision?: number;
};

const requestTypes = ["design", "itinerary", "discuss"] as const;

export async function submitExpeditionForm(
  _prev: ExpeditionFormState,
  formData: FormData,
): Promise<ExpeditionFormState> {
  const localeRaw = String(formData.get("locale") ?? "en");
  const locale: Locale = isLocale(localeRaw) ? localeRaw : "en";
  const copy = getExpeditionCopy(locale).form;
  const get = (key: string) => String(formData.get(key) ?? "").trim();
  const fail = (errors?: Record<string, string>): ExpeditionFormState => ({
    status: "error",
    message: copy.errors.generic,
    errors,
    revision: Date.now(),
  });

  const headerList = await headers();
  const ip = getClientIp(headerList);
  if (!allowContactAttempt(ip)) return fail();
  if (get("website")) return { status: "success" }; // honeypot

  const turnstileOk = await verifyTurnstileToken({
    token: formData.get("cf-turnstile-response"),
    action: "expedition",
    remoteip: ip,
  });
  if (!turnstileOk) return fail();

  const required = z.string().min(2, copy.errors.required).max(300);
  const schema = z.object({
    request: z.enum(requestTypes),
    name: required,
    company: required,
    role: z.string().max(160),
    email: z.string().max(254).email(copy.errors.email),
    country: required,
    interest: z.string().max(160),
    groupSize: z.string().max(40),
    timing: z.string().max(60),
    message: z.string().min(20, copy.errors.required).max(5000),
  });

  const parsed = schema.safeParse({
    request: get("request"),
    name: get("name"),
    company: get("company"),
    role: get("role"),
    email: get("email"),
    country: get("country"),
    interest: get("interest"),
    groupSize: get("groupSize"),
    timing: get("timing"),
    message: get("message"),
  });
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      const key = String(issue.path[0]);
      if (!errors[key]) errors[key] = issue.message;
    }
    return fail(errors);
  }

  const d = parsed.data;
  const key = submissionKey(ip, d.email);
  if (wasRecentlySubmitted(key)) return { status: "success" };
  if (!beginSubmission(key)) return fail();

  try {
    // Reuse the contact mailer: details are folded into the message body.
    const message = [
      `Request: ${copy.requests[d.request]}`,
      `Role: ${d.role || "—"}`,
      `Programme: ${d.interest || "—"}`,
      `Group size: ${d.groupSize || "—"}`,
      `Timing: ${d.timing || "—"}`,
      "",
      d.message,
    ].join("\n");

    const result = await sendContactEmails(
      {
        name: d.name,
        company: d.company,
        email: d.email,
        country: d.country,
        projectType: "Delegation to China",
        industry: "Learning expedition",
        phone: "",
        message,
      },
      locale,
      "expedition",
    );
    if (!result.ok) return fail();
    markSubmitted(key);
    return { status: "success" };
  } catch {
    return fail();
  } finally {
    endSubmission(key);
  }
}
