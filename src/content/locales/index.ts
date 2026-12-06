import type { Locale } from "@/i18n/config";
import { en, type Dictionary } from "./en";
import { fr } from "./fr";
import { zh } from "./zh";

const dictionaries: Record<Locale, Dictionary> = {
  en,
  fr,
  zh,
};

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale] ?? en;
}

export type { Dictionary };
