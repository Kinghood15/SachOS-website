import { describe, it, expect } from 'vitest';
import { LOCALES, DEFAULT_LOCALE, isLocale } from '../src/i18n/locales';
import { useTranslations } from '../src/i18n/ui';

describe('locales', () => {
  it('has 8 locales with en default', () => {
    expect(LOCALES).toEqual(['en', 'zh', 'ja', 'de', 'fr', 'es', 'ko', 'vi']);
    expect(DEFAULT_LOCALE).toBe('en');
  });
  it('isLocale guards unknown values', () => {
    expect(isLocale('en')).toBe(true);
    expect(isLocale('xx')).toBe(false);
  });
});

describe('useTranslations', () => {
  it('resolves a dotted key for a locale', () => {
    const t = useTranslations('en');
    expect(t('nav.features')).toBe('Features');
  });
  it('falls back to en for missing locale data', () => {
    const t = useTranslations('zh');
    expect(t('nav.features')).toBe('Features');
  });
  it('returns the key itself when missing entirely', () => {
    const t = useTranslations('en');
    expect(t('nope.missing')).toBe('nope.missing');
  });
});
