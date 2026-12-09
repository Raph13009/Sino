"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLocale } from "@/components/i18n/LocaleProvider";
import {
  getAlternatePath,
  getLocaleFromPathname,
  localeHtmlLang,
  localeLabels,
  locales,
  type Locale,
} from "@/i18n/config";
import { cn } from "@/lib/utils";

type LanguageSwitcherProps = {
  className?: string;
  onNavigate?: () => void;
  inverted?: boolean;
};

export function LanguageSwitcher({
  className,
  onNavigate,
  inverted = false,
}: LanguageSwitcherProps) {
  const pathname = usePathname() || "/";
  const activeLocale = getLocaleFromPathname(pathname);
  const { insightAlternates } = useLocale();
  const mappedAlternate = insightAlternates[pathname];
  const isInsightArticle = /^(\/(fr|zh))?\/insights\/[^/]+$/.test(
    pathname.replace(/\/$/, ""),
  );
  const visibleLocales = locales.filter(
    (locale) => !(locale === "fr" && isInsightArticle),
  );

  return (
    <div
      className={cn(
        "inline-flex items-center gap-2 text-[0.8125rem] font-medium tracking-[0.08em]",
        className,
      )}
      role="navigation"
      aria-label="Language"
    >
      {visibleLocales.map((locale, index) => {
        const mappedLocale = activeLocale === "en" ? "zh" : "en";
        // Insight articles only exist in en/zh: use their mapped counterpart.
        const useMapped =
          Boolean(mappedAlternate) &&
          (activeLocale === "en" || activeLocale === "zh") &&
          locale === mappedLocale;
        return (
          <span key={locale} className="inline-flex items-center gap-2">
            {index > 0 ? (
              <span
                className={cn(
                  "select-none",
                  inverted ? "text-white-warm/35" : "text-border-dark",
                )}
                aria-hidden
              >
                /
              </span>
            ) : null}
            <LocaleControl
              locale={locale}
              label={localeLabels[locale]}
              href={
                useMapped ? mappedAlternate : getAlternatePath(pathname, locale)
              }
              active={activeLocale === locale}
              onNavigate={onNavigate}
              inverted={inverted}
            />
          </span>
        );
      })}
    </div>
  );
}

const switchLabels: Record<Locale, string> = {
  en: "Switch to English",
  fr: "Passer en français",
  zh: "切换到简体中文",
};

function LocaleControl({
  locale,
  label,
  href,
  active,
  onNavigate,
  inverted = false,
}: {
  locale: Locale;
  label: string;
  href: string;
  active: boolean;
  onNavigate?: () => void;
  inverted?: boolean;
}) {
  const classes = cn(
    "transition-colors duration-200",
    inverted
      ? active
        ? "text-white-warm"
        : "text-white-warm/55 hover:text-white-warm"
      : active
        ? "text-ink"
        : "text-charcoal hover:text-accent",
  );

  if (active) {
    return (
      <span className={classes} aria-current="true">
        {label}
      </span>
    );
  }

  return (
    <Link
      href={href}
      className={classes}
      hrefLang={localeHtmlLang[locale]}
      lang={localeHtmlLang[locale]}
      aria-label={switchLabels[locale]}
      onClick={onNavigate}
    >
      {label}
    </Link>
  );
}
