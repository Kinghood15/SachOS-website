import { DEFAULT_LOCALE, LOCALES, type Locale } from './locales';
import en from './en.json';
import zh from './zh.json';
import ja from './ja.json';
import de from './de.json';
import fr from './fr.json';
import es from './es.json';
import ko from './ko.json';
import vi from './vi.json';

const DICTS: Record<Locale, Record<string, unknown>> = { en, zh, ja, de, fr, es, ko, vi };

function lookup(dict: Record<string, unknown>, key: string): string | undefined {
  const value = key.split('.').reduce<unknown>(
    (acc, part) => (acc && typeof acc === 'object' ? (acc as Record<string, unknown>)[part] : undefined),
    dict,
  );
  return typeof value === 'string' ? value : undefined;
}

export function useTranslations(locale: Locale) {
  return (key: string): string =>
    lookup(DICTS[locale] ?? {}, key) ?? lookup(DICTS[DEFAULT_LOCALE], key) ?? key;
}

export function getStaticLocalePaths() {
  return LOCALES.map((locale) => ({ params: { locale }, props: { locale } }));
}
