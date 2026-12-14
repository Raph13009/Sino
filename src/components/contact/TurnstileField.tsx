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
  "error-callback"?: (errorCode?: string) => void;
  "expired-callback"?: () => void;
  "timeout-callback"?: () => void;
};

type TurnstileApi = {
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
const MAX_AUTO_REMOUNTS = 2;

/**
 * Explicit Turnstile widget in Managed mode.
 * Do not call turnstile.ready() — Next.js Script loads api.js with async/defer.
 *
 * Note: Chrome DevTools device emulation + open Console commonly trigger
 * Cloudflare error 600010 ("bot behavior"). Real browsers without DevTools work.
 */
export function TurnstileField({
  action,
  resetSignal = 0,
  onTokenChange,
  className,
}: TurnstileFieldProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const widgetIdRef = useRef<TurnstileWidgetId | null>(null);
  const remountsRef = useRef(0);
  const [token, setToken] = useState("");
  const [scriptReady, setScriptReady] = useState(() =>
    typeof window !== "undefined" ? Boolean(window.turnstile) : false,
  );
  const [failed, setFailed] = useState(false);
  const [mountKey, setMountKey] = useState(0);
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
    let retryTimer: ReturnType<typeof setTimeout> | undefined;

    const clearWidget = () => {
      if (widgetIdRef.current !== null && window.turnstile) {
        try {
          window.turnstile.remove(widgetIdRef.current);
        } catch {
          // Widget may already be gone after a React remount.
        }
        widgetIdRef.current = null;
      }
    };

    const scheduleRemount = () => {
      if (cancelled) return;
      if (remountsRef.current >= MAX_AUTO_REMOUNTS) {
        setFailed(true);
        return;
      }
      remountsRef.current += 1;
      retryTimer = setTimeout(() => {
        if (cancelled) return;
        clearWidget();
        setMountKey((n) => n + 1);
      }, 1200);
    };

    try {
      clearWidget();
      widgetIdRef.current = window.turnstile.render(containerRef.current, {
        sitekey: SITE_KEY,
        action,
        appearance: "always",
        theme: "light",
        size: "normal",
        retry: "auto",
        "retry-interval": 8000,
        callback: (value) => {
          if (cancelled) return;
          remountsRef.current = 0;
          setFailed(false);
          setToken(value);
        },
        "error-callback": () => {
          if (cancelled) return;
          setToken("");
          scheduleRemount();
        },
        "expired-callback": () => {
          if (cancelled) return;
          setToken("");
        },
        "timeout-callback": () => {
          if (cancelled) return;
          setToken("");
          scheduleRemount();
        },
      });
    } catch {
      setToken("");
      scheduleRemount();
    }

    return () => {
      cancelled = true;
      if (retryTimer) clearTimeout(retryTimer);
      clearWidget();
    };
  }, [action, scriptReady, mountKey]);

  useEffect(() => {
    if (resetSignal === 0) return;
    remountsRef.current = 0;
    const timer = setTimeout(() => {
      setFailed(false);
      setToken("");
      setMountKey((n) => n + 1);
    }, 0);
    return () => clearTimeout(timer);
  }, [resetSignal]);

  function handleManualRetry() {
    remountsRef.current = 0;
    setFailed(false);
    setToken("");
    setMountKey((n) => n + 1);
  }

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
        <div className="mt-2 space-y-2">
          <p className="text-sm text-accent" role="alert">
            Security check failed. Close developer tools if open, then retry.
          </p>
          <button
            type="button"
            onClick={handleManualRetry}
            className="text-sm underline hover:text-accent"
          >
            Retry security check
          </button>
        </div>
      ) : null}
    </div>
  );
}

export function hasTurnstileSiteKey() {
  return Boolean(SITE_KEY);
}
