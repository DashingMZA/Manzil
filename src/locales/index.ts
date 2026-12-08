import en from "./en.json";
import ur from "./ur.json";
import ar from "./ar.json";
import bn from "./bn.json";
import de from "./de.json";
import fa from "./fa.json";
import fr from "./fr.json";
import hi from "./hi.json";
import it from "./it.json";
import ja from "./ja.json";
import pa from "./pa.json";
import pnb from "./pnb.json";
import bal from "./bal.json";
import ps from "./ps.json";
import sd from "./sd.json";
import vi from "./vi.json";
import zh from "./zh.json";

export const locales = {
  en,
  ur,
  ar,
  bn,
  de,
  fa,
  fr,
  hi,
  it,
  ja,
  pa,
  pnb,
  bal,
  ps,
  sd,
  vi,
  zh,
} as const;

export type LocaleCode = keyof typeof locales;

export const LOCALE_CODES = Object.keys(locales) as LocaleCode[];

/** Scripts written right-to-left. */
export const RTL_LOCALES = new Set<LocaleCode>([
  "ur",
  "ar",
  "fa",
  "pnb",
  "bal",
  "ps",
  "sd",
]);

/** Each language's name in its own script — for the dropdown. */
export const LOCALE_NAMES: Record<LocaleCode, string> = {
  en: "English",
  ur: "اردو",
  ar: "العربية",
  bn: "বাংলা",
  de: "Deutsch",
  fa: "فارسی",
  fr: "Français",
  hi: "हिन्दी",
  it: "Italiano",
  ja: "日本語",
  pa: "ਪੰਜਾਬੀ",
  pnb: "پنجابی",
  bal: "بلوچی",
  ps: "پښتو",
  sd: "سنڌي",
  vi: "Tiếng Việt",
  zh: "中文",
};

export function isLocaleCode(value: string): value is LocaleCode {
  return value in locales;
}
