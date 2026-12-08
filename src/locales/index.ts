import ar from "./ar.json";
import bal from "./bal.json";
import bn from "./bn.json";
import de from "./de.json";
import en from "./en.json";
import fa from "./fa.json";
import fr from "./fr.json";
import hi from "./hi.json";
import it from "./it.json";
import ja from "./ja.json";
import pa from "./pa.json";
import pnb from "./pnb.json";
import ps from "./ps.json";
import sd from "./sd.json";
import ur from "./ur.json";
import vi from "./vi.json";
import zh from "./zh.json";

export const locales = {
  ar,
  bal,
  bn,
  de,
  en,
  fa,
  fr,
  hi,
  it,
  ja,
  pa,
  pnb,
  ps,
  sd,
  ur,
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
  ar: "العربية",
  bal: "بلوچی",
  bn: "বাংলা",
  de: "Deutsch",
  en: "English",
  fa: "فارسی",
  fr: "Français",
  hi: "हिन्दी",
  it: "Italiano",
  ja: "日本語",
  pa: "ਪੰਜਾਬੀ",
  pnb: "پنجابی",
  ps: "پښتو",
  sd: "سنڌي",
  ur: "اردو",
  vi: "Tiếng Việt",
  zh: "中文",
};

export function isLocaleCode(value: string): value is LocaleCode {
  return value in locales;
}
