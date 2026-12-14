import "server-only";

import type { TurnstileAction } from "@/lib/contact/turnstile-types";

export type { TurnstileAction };

const SITEVERIFY_URL =
  "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const MAX_TOKEN_LENGTH = 2048;

type SiteverifyResult = {
  success?: boolean;
  action?: string;
  hostname?: string;
  "error-codes"?: string[];
};

function expectedHostnames(): Set<string> {
  return new Set(
    (process.env.TURNSTILE_HOSTNAMES ?? "")
      .split(",")
      .map((hostname) => hostname.trim().toLowerCase())
      .filter(Boolean),
  );
}

/**
 * Canonical Cloudflare Turnstile Siteverify gate.
 * Fail closed on missing config, network errors, invalid/expired/replayed tokens.
 */
export async function verifyTurnstileToken(options: {
  token: unknown;
  action: TurnstileAction;
  remoteip?: string;
}): Promise<boolean> {
  const secret = process.env.TURNSTILE_SECRET?.trim();
  const hostnames = expectedHostnames();

  if (!secret || hostnames.size === 0) {
    console.error("[turnstile] missing TURNSTILE_SECRET or TURNSTILE_HOSTNAMES");
    return false;
  }

  const { token, action, remoteip } = options;
  if (
    typeof token !== "string" ||
    token.length === 0 ||
    token.length > MAX_TOKEN_LENGTH
  ) {
    return false;
  }

  let result: SiteverifyResult;
  try {
    const body = new URLSearchParams({
      secret,
      response: token,
    });
    if (remoteip && remoteip !== "unknown") {
      body.set("remoteip", remoteip);
    }

    const response = await fetch(SITEVERIFY_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body,
      signal: AbortSignal.timeout(10_000),
      cache: "no-store",
    });

    if (!response.ok) {
      console.error("[turnstile] siteverify HTTP", response.status);
      return false;
    }

    result = (await response.json()) as SiteverifyResult;
  } catch (error) {
    console.error("[turnstile] siteverify failed", {
      name: error instanceof Error ? error.name : "Error",
    });
    return false;
  }

  if (result.success !== true) {
    return false;
  }

  if (result.action !== action) {
    return false;
  }

  const hostname = result.hostname?.trim().toLowerCase();
  if (!hostname || !hostnames.has(hostname)) {
    return false;
  }

  return true;
}
