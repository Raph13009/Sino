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
  retry?: "auto" | "never";
  "retry-interval"?: number;
  callback?: (token: string) => void;
  "error-callback"?: () => void;
  "expired-callback"?: () => void;
  "timeout-callback"?: () => void;
};

type TurnstileApi = {
  ready: (callback: () => void) => void;
  render: (
    container: HTMLElement | string,
    options: TurnstileRenderOptions,
  ) => TurnstileWidgetId;
  reset: (widgetId?: TurnstileWidgetId) => void;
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
 * Explicit Turnstile widget in Managed mode.
 * Uses appearance "always" so the challenge UI is reliable on mobile Safari /
 * DevTools emulation (interaction-only + flexible can fail with "No available adapters").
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
  const [failed, setFailed] = useState(false);
  const reactId = useId();
  const containerId = `cf-turnstile-${reactId.replace(/:/g, "")}`;

  useEffect(() => {
    onTokenChange?.(token);
  }, [token, onTokenChange]);

  useEffect(() => {
    if (!SITE_KEY || !scriptReady || !containerRef.current || !window.turnstile) {
      return;
    }

    let cancelled = false;

    const mount = () => {
      if (cancelled || !containerRef.current || !window.turnstile) return;
      if (widgetIdRef.current !== null) return;

      try {
        widgetIdRef.current = window.turnstile.render(containerRef.current, {
          sitekey: SITE_KEY,
          action,
          appearance: "always",
          theme: "light",
          size: "normal",
          retry: "auto",
          "retry-interval": 8000,
          callback: (value) => {
            setFailed(false);
            setToken(value);
          },
          "error-callback": () => {
            setFailed(true);
            setToken("");
          },
          "expired-callback": () => setToken(""),
          "timeout-callback": () => {
            setFailed(true);
            setToken("");
          },
        });
        setFailed(false);
      } catch {
        setFailed(true);
        setToken("");
      }
    };

    // Prefer turnstile.ready so adapters are registered before render.
    if (typeof window.turnstile.ready === "function") {
      window.turnstile.ready(mount);
    } else {
      mount();
    }

    return () => {
      cancelled = true;
      if (widgetIdRef.current !== null && window.turnstile) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {
          // Widget may already be gone after a React remount.
        }
        widgetIdRef.current = null;
      }
    };
  }, [action, scriptReady]);

  useEffect(() => {
    if (resetSignal === 0) return;
    if (widgetIdRef.current === null || !window.turnstile) return;
    try {
      window.turnstile.reset(widgetIdRef.current);
    } catch {
      // Ignore reset races after remount.
    }
    setToken("");
    setFailed(false);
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
        onError={() => setFailed(true)}
      />
      <div
        ref={containerRef}
        id={containerId}
        className="min-h-[65px]"
        aria-live="polite"
      />
      <input type="hidden" name="cf-turnstile-response" value={token} />
      {failed ? (
        <p className="mt-2 text-sm text-accent" role="alert">
          Security check failed to load. Please refresh the page and try again.
        </p>
      ) : null}
    </div>
  );
}

export function hasTurnstileSiteKey() {
  return Boolean(SITE_KEY);
}
