import ar from "./ar.json";
import bn from "./bn.json";
import de from "./de.json";
import en from "./en.json";
import fa from "./fa.json";
import fr from "./fr.json";
import hi from "./hi.json";
import it from "./it.json";
import ja from "./ja.json";
import ur from "./ur.json";
import vi from "./vi.json";
import zh from "./zh.json";

export const locales = { en, ur, de, ar, hi, bn, fa, fr, it, ja, zh, vi } as const;

export type LocaleCode = keyof typeof locales;

export const LOCALE_CODES = Object.keys(locales) as LocaleCode[];

/** Scripts written right-to-left. */
export const RTL_LOCALES = new Set<LocaleCode>(["ur", "ar", "fa"]);

/** Each language's name in its own script — for the dropdown. */
export const LOCALE_NAMES: Record<LocaleCode, string> = {
  en: "English",
  ur: "اردو",
  de: "Deutsch",
  ar: "العربية",
  hi: "हिन्दी",
  bn: "বাংলা",
  fa: "فارسی",
  fr: "Français",
  it: "Italiano",
  ja: "日本語",
  zh: "中文",
  vi: "Tiếng Việt",
};

export function isLocaleCode(value: string): value is LocaleCode {
  return value in locales;
}
