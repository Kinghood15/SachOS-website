export const LOCALES = ['en', 'zh', 'ja', 'de', 'fr', 'es', 'ko', 'vi'] as const;
export type Locale = (typeof LOCALES)[number];
export const DEFAULT_LOCALE: Locale = 'en';
export function isLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}
export const LOCALE_LABELS: Record<Locale, string> = {
  en: 'English', zh: '简体中文', ja: '日本語', de: 'Deutsch',
  fr: 'Français', es: 'Español', ko: '한국어', vi: 'Tiếng Việt',
};
