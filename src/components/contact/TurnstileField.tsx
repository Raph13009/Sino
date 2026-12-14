"use client";

import Script from "next/script";
import { useEffect, useId, useRef, useState } from "react";
import type { TurnstileAction } from "@/lib/contact/turnstile-types";

type TurnstileWidgetId = string;

type TurnstileRenderOptions = {
  sitekey: string;
  action: string;
  appearance?: "always" | "execute" | "interaction-only";
  theme?: "light" | "dark" | "auto";
  size?: "normal" | "flexible" | "compact";
  callback?: (token: string) => void;
  "error-callback"?: () => void;
  "expired-callback"?: () => void;
  "timeout-callback"?: () => void;
};

type TurnstileApi = {
  render: (
    container: HTMLElement,
    options: TurnstileRenderOptions,
  ) => TurnstileWidgetId;
  reset: (widgetId: TurnstileWidgetId) => void;
  remove: (widgetId: TurnstileWidgetId) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

type TurnstileFieldProps = {
  action: TurnstileAction;
  /** Bump to force a widget reset after a failed or successful same-page submit. */
  resetSignal?: number;
  onTokenChange?: (token: string) => void;
  className?: string;
};

const SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY?.trim() ?? "";

/**
 * Explicit Turnstile widget. Managed mode with interaction-only appearance
 * stays out of the way for most humans and only surfaces a challenge when needed.
 */
export function TurnstileField({
  action,
  resetSignal = 0,
  onTokenChange,
  className,
}: TurnstileFieldProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<TurnstileWidgetId | null>(null);
  const [token, setToken] = useState("");
  const [scriptReady, setScriptReady] = useState(() =>
    typeof window !== "undefined" ? Boolean(window.turnstile) : false,
  );
  const reactId = useId();

  useEffect(() => {
    onTokenChange?.(token);
  }, [token, onTokenChange]);

  useEffect(() => {
    if (!SITE_KEY || !scriptReady || !containerRef.current || !window.turnstile) {
      return;
    }

    if (widgetIdRef.current !== null) {
      return;
    }

    widgetIdRef.current = window.turnstile.render(containerRef.current, {
      sitekey: SITE_KEY,
      action,
      appearance: "interaction-only",
      theme: "light",
      size: "flexible",
      callback: (value) => setToken(value),
      "error-callback": () => setToken(""),
      "expired-callback": () => setToken(""),
      "timeout-callback": () => setToken(""),
    });

    return () => {
      if (widgetIdRef.current !== null && window.turnstile) {
        window.turnstile.remove(widgetIdRef.current);
        widgetIdRef.current = null;
      }
    };
  }, [action, scriptReady]);

  useEffect(() => {
    if (resetSignal === 0) return;
    if (widgetIdRef.current === null || !window.turnstile) return;
    window.turnstile.reset(widgetIdRef.current);
    setToken("");
  }, [resetSignal]);

  if (!SITE_KEY) {
    return null;
  }

  return (
    <div className={className}>
      <Script
        src="https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
        strategy="afterInteractive"
        onReady={() => setScriptReady(true)}
      />
      <div
        ref={containerRef}
        id={`cf-turnstile-${reactId.replace(/:/g, "")}`}
        className="min-h-0"
      />
      <input type="hidden" name="cf-turnstile-response" value={token} />
    </div>
  );
}

export function hasTurnstileSiteKey() {
  return Boolean(SITE_KEY);
}
