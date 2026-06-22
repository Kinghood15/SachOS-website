# SachOS Website Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a multi-page, 8-locale Astro marketing website for the SachOS macOS app, with a hero adapted from the approved source-prompt design (Nimbus Sans font, light photo background + grass overlay, staggered animations, a self-scaling dark macOS-window dashboard mockup).

**Architecture:** Static Astro site with Tailwind CSS 3. Astro i18n routing produces one tree per locale (`/en`, `/zh`, …). All copy comes from `src/i18n/<locale>.json` via a typed `t()` helper; structured content (features, pricing, screenshots) lives in `src/content/`. Everything renders to static HTML except one React island (`ScaledDashboard`) that uses a `ResizeObserver` to scale the fixed-896px mockup. Genuinely-logical units (the `t()` helper, locale utils, the scale computation) are built TDD with Vitest; UI is verified by `astro build` + a dev-server browser check.

**Tech Stack:** Astro 4, Tailwind CSS 3, `@astrojs/react` + React 18, `lucide-react`, Vitest, (optional) Playwright. Node 18+.

**Reference spec:** `docs/superpowers/specs/2026-06-22-sachos-website-design.md`
**Screenshot source:** `/Volumes/Mac/Cleaner-My-Mac/ui-audit/screenshots/FINAL_*.png`

---

## File Structure

```
astro.config.mjs              # astro + react integration + i18n (8 locales, prefixDefaultLocale)
tailwind.config.js            # font stack, content globs
package.json
vitest.config.ts
tsconfig.json
src/
  i18n/
    locales.ts                # LOCALES list, Locale type, default locale
    ui.ts                     # t() helper + getStaticLocalePaths()
    en.json zh.json ja.json de.json fr.json es.json ko.json vi.json
  content/
    features.ts               # 3 areas + items (title/blurb/screenshot keys)
    pricing.ts                # trial + paid tiers
    screenshots.ts            # screenshot key -> imported asset
  components/
    Logo.astro
    LocaleSwitcher.astro
    Navbar.astro
    ScaledDashboard.tsx       # React island (ResizeObserver)
    scale.ts                  # pure computeScale() (unit-tested)
    DashboardMockup.astro
    Hero.astro
    Header.astro  Footer.astro
    FeatureCard.astro  ScreenshotShowcase.astro
    PricingTable.astro  FaqAccordion.astro  CTASection.astro
  layouts/BaseLayout.astro
  pages/
    index.astro               # redirect / -> /en/
    [locale]/index.astro
    [locale]/features.astro
    [locale]/pricing.astro
    [locale]/download.astro
    [locale]/privacy.astro
  styles/global.css           # tailwind directives + keyframes + font-smoothing
  assets/screenshots/         # copied FINAL_*.png
tests/
  i18n.test.ts
  scale.test.ts
```

---

### Task 1: Scaffold Astro + Tailwind + React + Vitest

**Files:**
- Create: `package.json`, `astro.config.mjs`, `tailwind.config.js`, `tsconfig.json`, `vitest.config.ts`, `src/styles/global.css`, `.gitignore`

- [ ] **Step 1: Initialize project non-interactively**

Run:
```bash
cd /Volumes/Mac/SachOS-website
npm create astro@latest . -- --template minimal --no-install --no-git --skip-houston --yes
npm install
npx astro add tailwind react --yes
npm install -D vitest && npm install lucide-react
```
Expected: `astro.config.mjs` now includes `tailwind()` and `react()` integrations; `node_modules` present.

- [ ] **Step 2: Write `.gitignore`**

```
node_modules/
dist/
.astro/
.DS_Store
*.log
```

- [ ] **Step 3: Configure `astro.config.mjs` with i18n**

```js
import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import react from '@astrojs/react';

export default defineConfig({
  integrations: [tailwind(), react()],
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'zh', 'ja', 'de', 'fr', 'es', 'ko', 'vi'],
    routing: { prefixDefaultLocale: true },
  },
});
```

- [ ] **Step 4: Configure `tailwind.config.js`**

```js
/** @type {import('tailwindcss').Config} */
export default {
  content: ['./src/**/*.{astro,html,js,jsx,ts,tsx,md,mdx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Nimbus Sans TW01', 'Helvetica Neue', 'Helvetica', 'Arial', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
```

- [ ] **Step 5: Write `src/styles/global.css`**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

html {
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
  font-family: 'Nimbus Sans TW01', 'Helvetica Neue', Helvetica, Arial, sans-serif;
}

@keyframes fade-up   { from {opacity:0; transform:translateY(24px); filter:blur(6px);} to {opacity:1; transform:translateY(0); filter:blur(0);} }
@keyframes fade-down { from {opacity:0; transform:translateY(-16px);} to {opacity:1; transform:translateY(0);} }
@keyframes hero-rise { from {opacity:0; transform:translateY(64px) scale(0.97);} to {opacity:1; transform:translateY(0) scale(1);} }
.animate-fade-up   { animation: fade-up   0.9s cubic-bezier(0.22,1,0.36,1) both; }
.animate-fade-down { animation: fade-down 0.7s cubic-bezier(0.22,1,0.36,1) both; }
.animate-hero-rise { animation: hero-rise 1.1s cubic-bezier(0.22,1,0.36,1) both; }

@media (prefers-reduced-motion: reduce) {
  .animate-fade-up, .animate-fade-down, .animate-hero-rise { animation: none; }
}
```

- [ ] **Step 6: Write `vitest.config.ts`**

```ts
import { defineConfig } from 'vitest/config';
export default defineConfig({ test: { environment: 'node', include: ['tests/**/*.test.ts'] } });
```

- [ ] **Step 7: Verify build**

Run: `npx astro build`
Expected: build succeeds (the default minimal page builds).

- [ ] **Step 8: Commit**

```bash
git add -A && git commit -m "chore: scaffold astro + tailwind + react + vitest"
```

---

### Task 2: Locale list + i18n `t()` helper (TDD)

**Files:**
- Create: `src/i18n/locales.ts`, `src/i18n/en.json`, `src/i18n/ui.ts`, `tests/i18n.test.ts`

- [ ] **Step 1: Write the failing test** — `tests/i18n.test.ts`

```ts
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
```

- [ ] **Step 2: Run test, verify it fails**

Run: `npx vitest run tests/i18n.test.ts`
Expected: FAIL (modules not found).

- [ ] **Step 3: Write `src/i18n/locales.ts`**

```ts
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
```

- [ ] **Step 4: Write `src/i18n/en.json` (full English copy)**

```json
{
  "nav": { "features": "Features", "pricing": "Pricing", "download": "Download" },
  "hero": {
    "line1": "See everything.",
    "line2": "Clean anything.",
    "trial": "Free 7-day trial — no account needed",
    "desc1": "Real-time CPU, memory, GPU & thermal insight — plus a one-click cleaner.",
    "desc2": "Native, private, zero telemetry.",
    "ctaPrimary": "Download Trial",
    "ctaSecondary": "See Features"
  },
  "home": {
    "diffTitle": "Why SachOS",
    "diffNative": "Native Swift 6",
    "diffNativeBody": "Built with SwiftUI for macOS 15. Fast, light, and right at home on your Mac.",
    "diffPrivate": "Private by default",
    "diffPrivateBody": "No account required for monitoring. Your data never leaves your Mac.",
    "diffTelemetry": "Zero telemetry",
    "diffTelemetryBody": "Analytics are opt-in and off by default. We don't watch you.",
    "showcaseTitle": "22 screens of real-time insight",
    "finalCtaTitle": "Take control of your Mac.",
    "finalCtaBody": "Download the free trial today.",
    "finalCta": "Download Trial"
  },
  "features": {
    "title": "Everything your Mac is doing — and how to fix it",
    "monitoring": "Monitoring",
    "storage": "Storage & App Management",
    "hardware": "Hardware Deep Dive"
  },
  "pricing": {
    "title": "Simple pricing",
    "subtitle": "Try free for 7 days. Buy once when you're ready.",
    "perpetual": "one-time",
    "cta": "Buy SachOS",
    "trialCta": "Start free trial",
    "faqTitle": "Questions",
    "faqQ1": "Do I need an account?",
    "faqA1": "No. Monitoring works with no account. A license key unlocks the paid version.",
    "faqQ2": "Is there a refund?",
    "faqA2": "Yes — if SachOS isn't for you within 14 days, contact us for a refund."
  },
  "download": {
    "title": "Download SachOS",
    "subtitle": "For macOS 15 (Sequoia) or later. Apple Silicon & Intel.",
    "button": "Download .dmg",
    "reqTitle": "Requirements",
    "req1": "macOS 15 (Sequoia) or later",
    "req2": "Apple Silicon or Intel Mac",
    "req3": "~60 MB free disk space",
    "stepsTitle": "After downloading",
    "step1": "Open the .dmg and drag SachOS to Applications.",
    "step2": "Launch SachOS. Grant Full Disk Access when prompted to enable file scanning.",
    "step3": "That's it — monitoring starts immediately."
  },
  "privacy": {
    "title": "Your Mac stays yours",
    "body1": "SachOS monitors your hardware locally. No cloud, no account, no tracking.",
    "body2": "All analytics categories are opt-in and off unless you explicitly enable them.",
    "body3": "File access uses Full Disk Access, granted once. SachOS never silently re-prompts."
  },
  "footer": { "rights": "All rights reserved.", "tagline": "Real-time macOS system monitor & optimizer." }
}
```

- [ ] **Step 5: Write `src/i18n/ui.ts`**

```ts
import { DEFAULT_LOCALE, type Locale } from './locales';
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
```

- [ ] **Step 6: Create stub locale files** so `ui.ts` imports resolve. For each of `zh, ja, de, fr, es, ko, vi` create `src/i18n/<loc>.json` as a copy of `en.json` (flag for later translation):

```bash
cd /Volumes/Mac/SachOS-website/src/i18n
for L in zh ja de fr es ko vi; do cp en.json "$L.json"; done
```

- [ ] **Step 7: Run tests, verify pass**

Run: `npx vitest run tests/i18n.test.ts`
Expected: PASS (4 passing).

- [ ] **Step 8: Commit**

```bash
git add -A && git commit -m "feat(i18n): locale list + t() helper with en copy and stubs"
```

---

### Task 3: `getStaticLocalePaths()` + root redirect

**Files:**
- Modify: `src/i18n/ui.ts` (append helper)
- Create: `src/pages/index.astro`

- [ ] **Step 1: Append path helper to `src/i18n/ui.ts`**

```ts
import { LOCALES } from './locales';

export function getStaticLocalePaths() {
  return LOCALES.map((locale) => ({ params: { locale }, props: { locale } }));
}
```

- [ ] **Step 2: Write `src/pages/index.astro` (redirect `/` → `/en/`)**

```astro
---
return Astro.redirect('/en/');
---
```

- [ ] **Step 3: Commit**

```bash
git add -A && git commit -m "feat(i18n): static locale paths + root redirect"
```

---

### Task 4: BaseLayout (font, meta, html lang)

**Files:**
- Create: `src/layouts/BaseLayout.astro`

- [ ] **Step 1: Write `src/layouts/BaseLayout.astro`**

```astro
---
import '../styles/global.css';
import type { Locale } from '../i18n/locales';
interface Props { locale: Locale; title: string; description?: string; }
const { locale, title, description = '' } = Astro.props;
---
<!doctype html>
<html lang={locale}>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>{title}</title>
    <meta name="description" content={description} />
    <link rel="stylesheet" href="https://db.onlinewebfonts.com/c/bb5de19d87c09a95216dc6ccd96e37c6?family=Nimbus+Sans+TW01" />
  </head>
  <body class="font-sans antialiased">
    <slot />
  </body>
</html>
```

- [ ] **Step 2: Commit**

```bash
git add -A && git commit -m "feat: BaseLayout with Nimbus font + meta"
```

---

### Task 5: Logo component

**Files:**
- Create: `src/components/Logo.astro`

- [ ] **Step 1: Write `src/components/Logo.astro`**

```astro
---
interface Props { class?: string; }
const { class: className = 'w-6 h-6' } = Astro.props;
---
<svg viewBox="0 0 256 256" fill="currentColor" class={className} aria-hidden="true">
  <path d="M 144 256 L 27.598 256 L 144 139.598 Z M 256 207.5 L 200 256 L 200 56 L 0 56 L 48 0 L 256 0 Z M 0 204.402 L 0 112 L 92.402 112 Z" />
</svg>
```

- [ ] **Step 2: Commit**

```bash
git add -A && git commit -m "feat: SachOS SVG logo component"
```

---

### Task 6: LocaleSwitcher

**Files:**
- Create: `src/components/LocaleSwitcher.astro`

- [ ] **Step 1: Write `src/components/LocaleSwitcher.astro`** (preserves current path across locales)

```astro
---
import { LOCALES, LOCALE_LABELS, type Locale } from '../i18n/locales';
interface Props { locale: Locale; }
const { locale } = Astro.props;
const rest = Astro.url.pathname.replace(/^\/[a-z]{2}(?=\/|$)/, '') || '/';
---
<label class="relative inline-flex items-center text-[13px] text-gray-700">
  <select
    class="appearance-none bg-transparent pr-5 outline-none cursor-pointer hover:text-gray-900"
    onchange="location.href=this.value"
    aria-label="Language"
  >
    {LOCALES.map((l) => (
      <option value={`/${l}${rest === '/' ? '/' : rest}`} selected={l === locale}>
        {LOCALE_LABELS[l]}
      </option>
    ))}
  </select>
</label>
```

- [ ] **Step 2: Commit**

```bash
git add -A && git commit -m "feat: LocaleSwitcher preserving current path"
```

---

### Task 7: Navbar (desktop + mobile drawer)

**Files:**
- Create: `src/components/Navbar.astro`

- [ ] **Step 1: Write `src/components/Navbar.astro`**

```astro
---
import Logo from './Logo.astro';
import LocaleSwitcher from './LocaleSwitcher.astro';
import { useTranslations } from '../i18n/ui';
import type { Locale } from '../i18n/locales';
interface Props { locale: Locale; }
const { locale } = Astro.props;
const t = useTranslations(locale);
const base = `/${locale}`;
---
<nav class="animate-fade-down relative z-20">
  <div class="flex items-center justify-between px-5 sm:px-8 lg:px-10 py-4 sm:py-5">
    <a href={`${base}/`} class="text-gray-900" aria-label="SachOS home">
      <Logo class="w-5 h-5 sm:w-6 sm:h-6" />
    </a>

    <div class="hidden md:flex items-center gap-8 text-[13px] text-gray-700">
      <a href={`${base}/features`} class="inline-flex items-center gap-1 hover:text-gray-900">
        {t('nav.features')}
        <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m6 9 6 6 6-6"/></svg>
      </a>
      <a href={`${base}/pricing`} class="hover:text-gray-900">{t('nav.pricing')}</a>
      <a href={`${base}/download`} class="hover:text-gray-900">{t('nav.download')}</a>
    </div>

    <div class="flex items-center gap-3">
      <div class="hidden md:block"><LocaleSwitcher locale={locale} /></div>
      <a href={`${base}/download`} class="bg-gray-900 text-white text-[13px] font-medium px-4 sm:px-5 py-2 rounded-full hover:bg-gray-800">
        {t('nav.download')}
      </a>
      <button id="navToggle" class="md:hidden w-9 h-9 rounded-full text-gray-900 hover:bg-gray-900/10 inline-flex items-center justify-center" aria-label="Menu" aria-expanded="false">
        <svg id="iconMenu" class="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M4 6h16M4 12h16M4 18h16"/></svg>
        <svg id="iconClose" class="w-5 h-5 hidden" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6 6 18M6 6l12 12"/></svg>
      </button>
    </div>
  </div>

  <div id="mobileMenu" class="hidden absolute left-4 right-4 top-full rounded-2xl bg-white/80 backdrop-blur-xl ring-1 ring-gray-200 px-5 py-3 animate-fade-up">
    <a href={`${base}/features`} class="block py-2 text-[15px] text-gray-700 hover:text-gray-900 border-b border-gray-200">{t('nav.features')}</a>
    <a href={`${base}/pricing`} class="block py-2 text-[15px] text-gray-700 hover:text-gray-900 border-b border-gray-200">{t('nav.pricing')}</a>
    <a href={`${base}/download`} class="block py-2 text-[15px] text-gray-700 hover:text-gray-900 border-b border-gray-200">{t('nav.download')}</a>
    <div class="py-2"><LocaleSwitcher locale={locale} /></div>
  </div>
</nav>

<script>
  const toggle = document.getElementById('navToggle');
  const menu = document.getElementById('mobileMenu');
  const iconMenu = document.getElementById('iconMenu');
  const iconClose = document.getElementById('iconClose');
  toggle?.addEventListener('click', () => {
    const open = menu?.classList.toggle('hidden') === false;
    iconMenu?.classList.toggle('hidden', open);
    iconClose?.classList.toggle('hidden', !open);
    toggle.setAttribute('aria-expanded', String(open));
  });
</script>
```

- [ ] **Step 2: Commit**

```bash
git add -A && git commit -m "feat: Navbar with mobile drawer"
```

---

### Task 8: `computeScale()` pure function (TDD)

**Files:**
- Create: `src/components/scale.ts`, `tests/scale.test.ts`

- [ ] **Step 1: Write failing test** — `tests/scale.test.ts`

```ts
import { describe, it, expect } from 'vitest';
import { computeScale } from '../src/components/scale';

describe('computeScale', () => {
  const DESIGN = 896;
  it('returns 1 when container is wider than design', () => {
    expect(computeScale(1000, DESIGN)).toBe(1);
  });
  it('scales down proportionally when narrower', () => {
    expect(computeScale(448, DESIGN)).toBeCloseTo(0.5, 5);
  });
  it('never returns 0 for a zero/negative container', () => {
    expect(computeScale(0, DESIGN)).toBe(1);
  });
});
```

- [ ] **Step 2: Run test, verify fails**

Run: `npx vitest run tests/scale.test.ts`
Expected: FAIL (module not found).

- [ ] **Step 3: Write `src/components/scale.ts`**

```ts
export function computeScale(containerWidth: number, designWidth: number): number {
  if (containerWidth <= 0 || designWidth <= 0) return 1;
  return Math.min(1, containerWidth / designWidth);
}
```

- [ ] **Step 4: Run test, verify pass**

Run: `npx vitest run tests/scale.test.ts`
Expected: PASS (3 passing).

- [ ] **Step 5: Commit**

```bash
git add -A && git commit -m "feat: computeScale pure helper for dashboard scaling"
```

---

### Task 9: DashboardMockup (dark macOS window, recreated Overview)

**Files:**
- Create: `src/components/DashboardMockup.astro`

- [ ] **Step 1: Write `src/components/DashboardMockup.astro`** (fixed 896px design width; gauges via SVG)

```astro
---
const nav = ['Overview','CPU','Memory','GPU','Battery','Thermal','Disk Cleaner','Uninstaller','Startup','Benchmark','Network'];
const cards = [
  { label: 'CPU', value: '23%', note: 'CPU', status: 'Good', color: '#28c840', pct: 23 },
  { label: 'Memory', value: '95%', note: '15.3 / 16 GB', status: 'Critical', color: '#ff5f57', pct: 95 },
  { label: 'GPU', value: '8%', note: 'VRAM 0% · Render 8%', status: 'Good', color: '#28c840', pct: 8 },
  { label: 'Thermal', value: '0°', note: 'Fan 0 RPM · GPU 0°', status: 'Good', color: '#3b82f6', pct: 5 },
];
const ring = (pct: number) => {
  const r = 26, c = 2 * Math.PI * r, off = c * (1 - pct / 100);
  return { r, c, off };
};
---
<div style="width:896px" class="rounded-t-2xl overflow-hidden bg-[#1a1a1c] shadow-[0_-20px_80px_rgba(0,0,0,0.35)] ring-1 ring-white/10 text-left">
  <div class="bg-[#242427] border-b border-white/5 px-4 py-2.5 flex items-center gap-2">
    <span class="w-2.5 h-2.5 rounded-full" style="background:#ff5f57"></span>
    <span class="w-2.5 h-2.5 rounded-full" style="background:#febc2e"></span>
    <span class="w-2.5 h-2.5 rounded-full" style="background:#28c840"></span>
    <div class="flex-1 flex justify-center">
      <div class="inline-flex items-center gap-1.5 text-[11px] text-white/60">
        <svg class="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>
        SachOS
      </div>
    </div>
  </div>

  <div class="flex">
    <aside class="w-[22%] border-r border-white/5 bg-[#1e1e21] px-3 py-3.5">
      <div class="flex items-center gap-2 mb-3 text-white/70">
        <svg viewBox="0 0 256 256" fill="currentColor" class="w-4 h-4"><path d="M 144 256 L 27.598 256 L 144 139.598 Z M 256 207.5 L 200 256 L 200 56 L 0 56 L 48 0 L 256 0 Z M 0 204.402 L 0 112 L 92.402 112 Z"/></svg>
        <span class="text-[11px] font-medium text-white/80">Cleaner My Mac</span>
      </div>
      <nav class="space-y-1">
        {nav.map((item, i) => (
          <div class={`px-2 py-1.5 rounded-md text-[10px] ${i === 0 ? 'bg-white/10 text-white' : 'text-white/60'}`}>{item}</div>
        ))}
      </nav>
    </aside>

    <main class="flex-1 p-4">
      <h3 class="text-white text-sm font-medium mb-3">Overview</h3>
      <div class="rounded-lg bg-white/[0.03] ring-1 ring-white/5 px-3 py-2 mb-3 text-[10px] text-white/60">
        Mac17,2 · 10-core · 16 GB RAM · macOS 26.3
      </div>
      <div class="grid grid-cols-2 gap-3 mb-3">
        {cards.map((card) => {
          const g = ring(card.pct);
          return (
            <div class="rounded-xl bg-white/[0.03] ring-1 ring-white/5 p-3 flex items-center gap-3">
              <svg width="64" height="64" viewBox="0 0 64 64">
                <circle cx="32" cy="32" r={g.r} fill="none" stroke="#ffffff14" stroke-width="6"/>
                <circle cx="32" cy="32" r={g.r} fill="none" stroke={card.color} stroke-width="6" stroke-linecap="round"
                  stroke-dasharray={g.c} stroke-dashoffset={g.off} transform="rotate(-90 32 32)"/>
                <text x="32" y="36" text-anchor="middle" fill="#fff" font-size="12">{card.value}</text>
              </svg>
              <div>
                <div class="flex items-center gap-2">
                  <span class="text-[11px] text-white/80">{card.label}</span>
                  <span class="text-[8px]" style={`color:${card.color}`}>{card.status}</span>
                </div>
                <div class="text-[9px] text-white/40 mt-0.5">{card.note}</div>
              </div>
            </div>
          );
        })}
      </div>
      <div class="rounded-xl bg-white/[0.03] ring-1 ring-white/5 p-3 flex items-center gap-3">
        <svg width="64" height="64" viewBox="0 0 64 64">
          <circle cx="32" cy="32" r="26" fill="none" stroke="#ffffff14" stroke-width="6"/>
          <circle cx="32" cy="32" r="26" fill="none" stroke="#28c840" stroke-width="6" stroke-linecap="round" stroke-dasharray={2*Math.PI*26} stroke-dashoffset="0" transform="rotate(-90 32 32)"/>
          <text x="32" y="36" text-anchor="middle" fill="#fff" font-size="11">100%</text>
        </svg>
        <div class="text-[9px] text-white/50 grid grid-cols-3 gap-x-6 gap-y-0.5">
          <span>Health <span class="text-[#28c840]">1%</span></span>
          <span>Cycles <span class="text-white/80">115</span></span>
          <span>Draw <span class="text-white/80">0 mA</span></span>
        </div>
      </div>
    </main>
  </div>
</div>
```

- [ ] **Step 2: Commit**

```bash
git add -A && git commit -m "feat: dark macOS-window dashboard mockup recreating Overview"
```

---

### Task 10: ScaledDashboard React island

**Files:**
- Create: `src/components/ScaledDashboard.tsx`

- [ ] **Step 1: Write `src/components/ScaledDashboard.tsx`**

The island receives the mockup as a pre-rendered HTML string (`html` prop) and scales it.

```tsx
import { useEffect, useRef, useState } from 'react';
import { computeScale } from './scale';

const DESIGN_WIDTH = 896;

export default function ScaledDashboard({ html }: { html: string }) {
  const outerRef = useRef<HTMLDivElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(1);
  const [height, setHeight] = useState<number | undefined>(undefined);

  useEffect(() => {
    const outer = outerRef.current;
    const inner = innerRef.current;
    if (!outer || !inner) return;
    const update = () => {
      const s = computeScale(outer.clientWidth, DESIGN_WIDTH);
      setScale(s);
      setHeight(inner.offsetHeight * s);
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(outer);
    return () => ro.disconnect();
  }, [html]);

  return (
    <div ref={outerRef} style={{ height }}>
      <div
        ref={innerRef}
        style={{ width: DESIGN_WIDTH, transform: `scale(${scale})`, transformOrigin: 'top left' }}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add -A && git commit -m "feat: ScaledDashboard React island with ResizeObserver"
```

---

### Task 11: Hero component (assembles navbar + content + scaled dashboard + grass)

**Files:**
- Create: `src/components/Hero.astro`

- [ ] **Step 1: Write `src/components/Hero.astro`**

The mockup is rendered to an HTML string via Astro's Container API and passed to the island.

```astro
---
import Navbar from './Navbar.astro';
import DashboardMockup from './DashboardMockup.astro';
import ScaledDashboard from './ScaledDashboard.tsx';
import { useTranslations } from '../i18n/ui';
import type { Locale } from '../i18n/locales';
import { experimental_AstroContainer as AstroContainer } from 'astro/container';

interface Props { locale: Locale; }
const { locale } = Astro.props;
const t = useTranslations(locale);
const base = `/${locale}`;

const BG = 'https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260611_133301_d5f2a94a-b22e-4e4a-a6b6-eacdddf1f5b0.png&w=1280&q=85';
const GRASS = 'https://res.cloudinary.com/dy5er7kv5/image/upload/q_auto/f_auto/v1781191264/grass_eam204.png';

const container = await AstroContainer.create();
const mockupHtml = await container.renderToString(DashboardMockup);
---
<section class="relative min-h-[100svh] overflow-hidden bg-cover bg-center flex flex-col" style={`background-image:url('${BG}')`}>
  <Navbar locale={locale} />

  <div class="flex-1 min-h-8 sm:min-h-12 lg:min-h-16 shrink-0"></div>

  <div class="relative z-20 flex flex-col items-center text-center px-5">
    <h1 class="text-gray-900 font-normal leading-[1.05] tracking-tight text-[40px] min-[400px]:text-[44px] sm:text-6xl lg:text-7xl xl:text-[80px]">
      <span class="block animate-fade-up">{t('hero.line1')}</span>
      <span class="block animate-fade-up [animation-delay:100ms]">{t('hero.line2')}</span>
    </h1>

    <div class="animate-fade-up [animation-delay:220ms] mt-5 sm:mt-6 w-full max-w-xl">
      <a href={`${base}/download`} class="flex items-center gap-3 rounded-full bg-white/60 backdrop-blur-md ring-1 ring-gray-200 pl-5 pr-1.5 py-1.5">
        <span class="flex-1 text-left text-sm sm:text-base text-gray-700">{t('hero.trial')}</span>
        <span class="w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-gray-900 text-white hover:scale-105 active:scale-95 transition-transform shrink-0 inline-flex items-center justify-center">
          <svg class="w-4 h-4 sm:w-[18px] sm:h-[18px]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 3v14M5 12l7 7 7-7"/></svg>
        </span>
      </a>
    </div>

    <p class="animate-fade-up [animation-delay:340ms] mt-4 sm:mt-5 text-gray-600 text-sm sm:text-base lg:text-lg leading-relaxed max-w-md">
      {t('hero.desc1')}<br />
      {t('hero.desc2')}
      <svg class="inline w-4 h-4 -mt-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m12 3 1.9 5.8L20 10l-5.1 2.2L13 18l-2-5.8L6 10l5.1-1.2z"/></svg>
    </p>

    <div class="animate-fade-up [animation-delay:460ms] mt-4 sm:mt-5 flex flex-wrap items-center justify-center gap-3">
      <a href={`${base}/download`} class="bg-gray-900 text-white text-sm font-medium px-6 py-2.5 rounded-full hover:bg-gray-800 hover:shadow-lg transition-all">{t('hero.ctaPrimary')}</a>
      <a href={`${base}/features`} class="text-gray-700 text-sm font-medium px-6 py-2.5 rounded-full ring-1 ring-gray-300 hover:bg-gray-100 transition-colors">{t('hero.ctaSecondary')}</a>
    </div>
  </div>

  <div class="flex-1 min-h-10 sm:min-h-12 lg:min-h-16 shrink-0"></div>

  <div class="animate-hero-rise [animation-delay:620ms] relative z-0 w-[92%] sm:w-[84%] lg:w-[72%] max-w-4xl mx-auto shrink-0 -mb-10 sm:-mb-20 lg:-mb-32">
    <ScaledDashboard client:visible html={mockupHtml} />
  </div>

  <img src={GRASS} alt="" class="pointer-events-none absolute bottom-0 left-0 z-10 w-full select-none" />
</section>
```

- [ ] **Step 2: Verify hero builds & renders**

Run: `npx astro build` then `npx astro preview &` and open `http://localhost:4321/en/` (after Home is wired in Task 14).
Expected: hero renders with background, headline animates, dashboard scales, grass at bottom.

> **Fallback if `experimental_AstroContainer` is unavailable in the installed Astro version:** convert `DashboardMockup.astro` to `DashboardMockup.tsx` (same markup as JSX) and import it directly as a child inside `ScaledDashboard.tsx` instead of passing an HTML string. Update `ScaledDashboard` to render `{children}` in the inner div and drop the `html` prop.

- [ ] **Step 3: Commit**

```bash
git add -A && git commit -m "feat: Hero section assembling navbar, content, scaled dashboard, grass"
```

---

### Task 12: Header, Footer, CTASection shared components

**Files:**
- Create: `src/components/Header.astro`, `src/components/Footer.astro`, `src/components/CTASection.astro`

- [ ] **Step 1: Write `src/components/Header.astro`**

```astro
---
import Navbar from './Navbar.astro';
import type { Locale } from '../i18n/locales';
interface Props { locale: Locale; }
const { locale } = Astro.props;
---
<header class="bg-white border-b border-gray-100">
  <Navbar locale={locale} />
</header>
```

- [ ] **Step 2: Write `src/components/Footer.astro`**

```astro
---
import Logo from './Logo.astro';
import { useTranslations } from '../i18n/ui';
import type { Locale } from '../i18n/locales';
interface Props { locale: Locale; }
const { locale } = Astro.props;
const t = useTranslations(locale);
const year = new Date().getFullYear();
---
<footer class="bg-white border-t border-gray-100 px-5 sm:px-8 lg:px-10 py-10">
  <div class="max-w-5xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-gray-600 text-sm">
    <div class="flex items-center gap-2 text-gray-900">
      <Logo class="w-5 h-5" /><span class="font-medium">SachOS</span>
    </div>
    <p>{t('footer.tagline')}</p>
    <p>© {year} SachOS. {t('footer.rights')}</p>
  </div>
</footer>
```

- [ ] **Step 3: Write `src/components/CTASection.astro`**

```astro
---
import { useTranslations } from '../i18n/ui';
import type { Locale } from '../i18n/locales';
interface Props { locale: Locale; }
const { locale } = Astro.props;
const t = useTranslations(locale);
const base = `/${locale}`;
---
<section class="bg-gray-900 text-white px-5 py-20 text-center">
  <h2 class="text-3xl sm:text-4xl font-normal tracking-tight">{t('home.finalCtaTitle')}</h2>
  <p class="mt-3 text-white/70">{t('home.finalCtaBody')}</p>
  <a href={`${base}/download`} class="inline-block mt-6 bg-white text-gray-900 text-sm font-medium px-6 py-2.5 rounded-full hover:bg-gray-100">{t('home.finalCta')}</a>
</section>
```

- [ ] **Step 4: Commit**

```bash
git add -A && git commit -m "feat: Header, Footer, CTASection shared components"
```

---

### Task 13: Content data + screenshots + ScreenshotShowcase + FeatureCard

**Files:**
- Create: `src/content/screenshots.ts`, `src/content/features.ts`, `src/components/FeatureCard.astro`, `src/components/ScreenshotShowcase.astro`
- Copy assets into: `src/assets/screenshots/`

- [ ] **Step 1: Copy screenshots**

```bash
mkdir -p /Volumes/Mac/SachOS-website/src/assets/screenshots
cp /Volumes/Mac/Cleaner-My-Mac/ui-audit/screenshots/FINAL_0{1,2,3,4,5,6,7,8,9}-*.png /Volumes/Mac/SachOS-website/src/assets/screenshots/ 2>/dev/null
cp /Volumes/Mac/Cleaner-My-Mac/ui-audit/screenshots/FINAL_1{1,3}-*.png /Volumes/Mac/SachOS-website/src/assets/screenshots/ 2>/dev/null
ls /Volumes/Mac/SachOS-website/src/assets/screenshots/
```
Expected: several `FINAL_*.png` files listed.

- [ ] **Step 2: Write `src/content/screenshots.ts`**

```ts
import overview from '../assets/screenshots/FINAL_01-overview.png';
import cpu from '../assets/screenshots/FINAL_02-cpu.png';
import memory from '../assets/screenshots/FINAL_03-memory.png';
import gpu from '../assets/screenshots/FINAL_04-gpu.png';
import battery from '../assets/screenshots/FINAL_05-battery.png';
import thermal from '../assets/screenshots/FINAL_06-thermal.png';
import diskCleaner from '../assets/screenshots/FINAL_07-diskCleaner.png';
import uninstaller from '../assets/screenshots/FINAL_08-uninstaller.png';
import startup from '../assets/screenshots/FINAL_09-startup.png';
import driveHealth from '../assets/screenshots/FINAL_11-driveHealth.png';
import network from '../assets/screenshots/FINAL_13-network.png';

export const SHOTS = {
  overview, cpu, memory, gpu, battery, thermal,
  diskCleaner, uninstaller, startup, driveHealth, network,
} as const;
export type ShotKey = keyof typeof SHOTS;
```

- [ ] **Step 3: Write `src/content/features.ts`**

```ts
import type { ShotKey } from './screenshots';

export interface FeatureArea { key: 'monitoring' | 'storage' | 'hardware'; shots: ShotKey[]; }

export const AREAS: FeatureArea[] = [
  { key: 'monitoring', shots: ['overview', 'cpu', 'memory', 'gpu', 'battery', 'thermal', 'network'] },
  { key: 'storage', shots: ['diskCleaner', 'uninstaller', 'startup'] },
  { key: 'hardware', shots: ['driveHealth'] },
];
```

- [ ] **Step 4: Write `src/components/FeatureCard.astro`**

```astro
---
import { Image } from 'astro:assets';
import { SHOTS, type ShotKey } from '../content/screenshots';
interface Props { shot: ShotKey; caption: string; }
const { shot, caption } = Astro.props;
---
<figure class="rounded-2xl overflow-hidden ring-1 ring-gray-200 bg-gray-50">
  <Image src={SHOTS[shot]} alt={caption} class="w-full h-auto" loading="lazy" />
  <figcaption class="px-4 py-3 text-sm text-gray-600">{caption}</figcaption>
</figure>
```

- [ ] **Step 5: Write `src/components/ScreenshotShowcase.astro`**

```astro
---
import { Image } from 'astro:assets';
import { SHOTS } from '../content/screenshots';
import { useTranslations } from '../i18n/ui';
import type { Locale } from '../i18n/locales';
interface Props { locale: Locale; }
const { locale } = Astro.props;
const t = useTranslations(locale);
const keys = ['overview','cpu','memory','gpu','diskCleaner','network'] as const;
---
<section class="bg-white px-5 sm:px-8 lg:px-10 py-20">
  <h2 class="text-center text-3xl sm:text-4xl font-normal tracking-tight text-gray-900 mb-10">{t('home.showcaseTitle')}</h2>
  <div class="max-w-5xl mx-auto grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
    {keys.map((k) => (
      <div class="rounded-2xl overflow-hidden ring-1 ring-gray-200">
        <Image src={SHOTS[k]} alt={k} class="w-full h-auto" loading="lazy" />
      </div>
    ))}
  </div>
</section>
```

- [ ] **Step 6: Verify build**

Run: `npx astro build`
Expected: image imports resolve, build passes.

- [ ] **Step 7: Commit**

```bash
git add -A && git commit -m "feat: screenshots + features data + showcase/feature components"
```

---

### Task 14: Home page

**Files:**
- Create: `src/pages/[locale]/index.astro`

- [ ] **Step 1: Write `src/pages/[locale]/index.astro`**

```astro
---
import BaseLayout from '../../layouts/BaseLayout.astro';
import Hero from '../../components/Hero.astro';
import ScreenshotShowcase from '../../components/ScreenshotShowcase.astro';
import CTASection from '../../components/CTASection.astro';
import Footer from '../../components/Footer.astro';
import { useTranslations, getStaticLocalePaths } from '../../i18n/ui';
import type { Locale } from '../../i18n/locales';

export function getStaticPaths() { return getStaticLocalePaths(); }
const { locale } = Astro.props as { locale: Locale };
const t = useTranslations(locale);
---
<BaseLayout locale={locale} title="SachOS — Real-time macOS monitor & optimizer" description={t('footer.tagline')}>
  <Hero locale={locale} />

  <section class="bg-white px-5 sm:px-8 lg:px-10 py-24">
    <h2 class="text-center text-3xl sm:text-4xl font-normal tracking-tight text-gray-900 mb-12">{t('home.diffTitle')}</h2>
    <div class="max-w-4xl mx-auto grid sm:grid-cols-3 gap-8 text-center">
      <div><h3 class="text-lg font-medium text-gray-900">{t('home.diffNative')}</h3><p class="mt-2 text-gray-600 text-sm">{t('home.diffNativeBody')}</p></div>
      <div><h3 class="text-lg font-medium text-gray-900">{t('home.diffPrivate')}</h3><p class="mt-2 text-gray-600 text-sm">{t('home.diffPrivateBody')}</p></div>
      <div><h3 class="text-lg font-medium text-gray-900">{t('home.diffTelemetry')}</h3><p class="mt-2 text-gray-600 text-sm">{t('home.diffTelemetryBody')}</p></div>
    </div>
  </section>

  <ScreenshotShowcase locale={locale} />
  <CTASection locale={locale} />
  <Footer locale={locale} />
</BaseLayout>
```

- [ ] **Step 2: Verify**

Run: `npx astro build && npx astro preview &` then open `http://localhost:4321/en/` and `/vi/`.
Expected: full home page renders in both locales; nav switches locale.

- [ ] **Step 3: Commit**

```bash
git add -A && git commit -m "feat: Home page wiring hero + differentiators + showcase + CTA"
```

---

### Task 15: Features page

**Files:**
- Create: `src/pages/[locale]/features.astro`

- [ ] **Step 1: Write `src/pages/[locale]/features.astro`**

```astro
---
import BaseLayout from '../../layouts/BaseLayout.astro';
import Header from '../../components/Header.astro';
import Footer from '../../components/Footer.astro';
import FeatureCard from '../../components/FeatureCard.astro';
import CTASection from '../../components/CTASection.astro';
import { AREAS } from '../../content/features';
import { useTranslations, getStaticLocalePaths } from '../../i18n/ui';
import type { Locale } from '../../i18n/locales';

export function getStaticPaths() { return getStaticLocalePaths(); }
const { locale } = Astro.props as { locale: Locale };
const t = useTranslations(locale);
---
<BaseLayout locale={locale} title="Features — SachOS" description={t('features.title')}>
  <Header locale={locale} />
  <main class="bg-white px-5 sm:px-8 lg:px-10 py-16">
    <h1 class="text-center text-4xl sm:text-5xl font-normal tracking-tight text-gray-900 max-w-2xl mx-auto">{t('features.title')}</h1>
    {AREAS.map((area) => (
      <section class="max-w-5xl mx-auto mt-16">
        <h2 class="text-2xl font-medium text-gray-900 mb-6">{t(`features.${area.key}`)}</h2>
        <div class="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {area.shots.map((shot) => <FeatureCard shot={shot} caption={shot} />)}
        </div>
      </section>
    ))}
  </main>
  <CTASection locale={locale} />
  <Footer locale={locale} />
</BaseLayout>
```

- [ ] **Step 2: Verify**

Run: `npx astro build`
Expected: `/en/features` etc. generate.

- [ ] **Step 3: Commit**

```bash
git add -A && git commit -m "feat: Features page with three areas"
```

---

### Task 16: Pricing page + PricingTable + FaqAccordion + pricing data

**Files:**
- Create: `src/content/pricing.ts`, `src/components/PricingTable.astro`, `src/components/FaqAccordion.astro`, `src/pages/[locale]/pricing.astro`

- [ ] **Step 1: Write `src/content/pricing.ts`**

```ts
export interface Tier {
  id: 'trial' | 'pro';
  priceUsd: number | null; // null = free trial; placeholder price for pro
  highlight: boolean;
  features: string[];
}
export const TIERS: Tier[] = [
  { id: 'trial', priceUsd: null, highlight: false, features: ['All monitoring screens', 'Disk Cleaner', '7 days, no account'] },
  { id: 'pro', priceUsd: 29, highlight: true, features: ['Everything in trial', 'Unlimited use', 'Free updates', 'Priority support'] },
];
```

- [ ] **Step 2: Write `src/components/PricingTable.astro`**

```astro
---
import { TIERS } from '../content/pricing';
import { useTranslations } from '../i18n/ui';
import type { Locale } from '../i18n/locales';
interface Props { locale: Locale; }
const { locale } = Astro.props;
const t = useTranslations(locale);
const base = `/${locale}`;
const BUY_URL = '#'; // placeholder
---
<div class="max-w-3xl mx-auto grid sm:grid-cols-2 gap-6">
  {TIERS.map((tier) => (
    <div class={`rounded-2xl p-8 ring-1 ${tier.highlight ? 'ring-gray-900 bg-gray-900 text-white' : 'ring-gray-200 bg-white text-gray-900'}`}>
      <h3 class="text-lg font-medium capitalize">{tier.id}</h3>
      <p class="mt-3 text-3xl font-normal">
        {tier.priceUsd === null ? 'Free' : `$${tier.priceUsd}`}
        {tier.priceUsd !== null && <span class={`text-sm ${tier.highlight ? 'text-white/60' : 'text-gray-500'}`}> {t('pricing.perpetual')}</span>}
      </p>
      <ul class={`mt-6 space-y-2 text-sm ${tier.highlight ? 'text-white/80' : 'text-gray-600'}`}>
        {tier.features.map((f) => <li>• {f}</li>)}
      </ul>
      <a href={tier.id === 'trial' ? `${base}/download` : BUY_URL}
         class={`mt-8 inline-block rounded-full px-6 py-2.5 text-sm font-medium ${tier.highlight ? 'bg-white text-gray-900 hover:bg-gray-100' : 'bg-gray-900 text-white hover:bg-gray-800'}`}>
        {tier.id === 'trial' ? t('pricing.trialCta') : t('pricing.cta')}
      </a>
    </div>
  ))}
</div>
```

- [ ] **Step 3: Write `src/components/FaqAccordion.astro`**

```astro
---
import { useTranslations } from '../i18n/ui';
import type { Locale } from '../i18n/locales';
interface Props { locale: Locale; }
const { locale } = Astro.props;
const t = useTranslations(locale);
const qa = [['pricing.faqQ1','pricing.faqA1'], ['pricing.faqQ2','pricing.faqA2']];
---
<div class="max-w-2xl mx-auto mt-16">
  <h2 class="text-2xl font-medium text-gray-900 mb-4 text-center">{t('pricing.faqTitle')}</h2>
  {qa.map(([q, a]) => (
    <details class="border-b border-gray-200 py-4">
      <summary class="cursor-pointer text-gray-900 font-medium">{t(q)}</summary>
      <p class="mt-2 text-gray-600 text-sm">{t(a)}</p>
    </details>
  ))}
</div>
```

- [ ] **Step 4: Write `src/pages/[locale]/pricing.astro`**

```astro
---
import BaseLayout from '../../layouts/BaseLayout.astro';
import Header from '../../components/Header.astro';
import Footer from '../../components/Footer.astro';
import PricingTable from '../../components/PricingTable.astro';
import FaqAccordion from '../../components/FaqAccordion.astro';
import { useTranslations, getStaticLocalePaths } from '../../i18n/ui';
import type { Locale } from '../../i18n/locales';

export function getStaticPaths() { return getStaticLocalePaths(); }
const { locale } = Astro.props as { locale: Locale };
const t = useTranslations(locale);
---
<BaseLayout locale={locale} title="Pricing — SachOS" description={t('pricing.subtitle')}>
  <Header locale={locale} />
  <main class="bg-white px-5 py-16">
    <h1 class="text-center text-4xl sm:text-5xl font-normal tracking-tight text-gray-900">{t('pricing.title')}</h1>
    <p class="text-center text-gray-600 mt-3 mb-12">{t('pricing.subtitle')}</p>
    <PricingTable locale={locale} />
    <FaqAccordion locale={locale} />
  </main>
  <Footer locale={locale} />
</BaseLayout>
```

- [ ] **Step 5: Verify & commit**

Run: `npx astro build`
Expected: pricing pages generate.
```bash
git add -A && git commit -m "feat: Pricing page with tiers + FAQ"
```

---

### Task 17: Download page

**Files:**
- Create: `src/pages/[locale]/download.astro`

- [ ] **Step 1: Write `src/pages/[locale]/download.astro`**

```astro
---
import BaseLayout from '../../layouts/BaseLayout.astro';
import Header from '../../components/Header.astro';
import Footer from '../../components/Footer.astro';
import { useTranslations, getStaticLocalePaths } from '../../i18n/ui';
import type { Locale } from '../../i18n/locales';

export function getStaticPaths() { return getStaticLocalePaths(); }
const { locale } = Astro.props as { locale: Locale };
const t = useTranslations(locale);
const DMG_URL = '#'; // placeholder — replace with real .dmg link
---
<BaseLayout locale={locale} title="Download — SachOS" description={t('download.subtitle')}>
  <Header locale={locale} />
  <main class="bg-white px-5 py-20 text-center">
    <h1 class="text-4xl sm:text-5xl font-normal tracking-tight text-gray-900">{t('download.title')}</h1>
    <p class="text-gray-600 mt-3">{t('download.subtitle')}</p>
    <a href={DMG_URL} class="inline-block mt-8 bg-gray-900 text-white text-sm font-medium px-8 py-3 rounded-full hover:bg-gray-800">{t('download.button')}</a>

    <div class="max-w-xl mx-auto mt-16 text-left grid sm:grid-cols-2 gap-10">
      <div>
        <h2 class="font-medium text-gray-900 mb-3">{t('download.reqTitle')}</h2>
        <ul class="text-gray-600 text-sm space-y-1"><li>• {t('download.req1')}</li><li>• {t('download.req2')}</li><li>• {t('download.req3')}</li></ul>
      </div>
      <div>
        <h2 class="font-medium text-gray-900 mb-3">{t('download.stepsTitle')}</h2>
        <ol class="text-gray-600 text-sm space-y-1 list-decimal list-inside"><li>{t('download.step1')}</li><li>{t('download.step2')}</li><li>{t('download.step3')}</li></ol>
      </div>
    </div>
  </main>
  <Footer locale={locale} />
</BaseLayout>
```

- [ ] **Step 2: Verify & commit**

Run: `npx astro build`
```bash
git add -A && git commit -m "feat: Download page with requirements + steps"
```

---

### Task 18: Privacy page

**Files:**
- Create: `src/pages/[locale]/privacy.astro`

- [ ] **Step 1: Write `src/pages/[locale]/privacy.astro`**

```astro
---
import BaseLayout from '../../layouts/BaseLayout.astro';
import Header from '../../components/Header.astro';
import Footer from '../../components/Footer.astro';
import { useTranslations, getStaticLocalePaths } from '../../i18n/ui';
import type { Locale } from '../../i18n/locales';

export function getStaticPaths() { return getStaticLocalePaths(); }
const { locale } = Astro.props as { locale: Locale };
const t = useTranslations(locale);
---
<BaseLayout locale={locale} title="Privacy — SachOS" description={t('privacy.body1')}>
  <Header locale={locale} />
  <main class="bg-white px-5 py-20 max-w-2xl mx-auto">
    <h1 class="text-4xl sm:text-5xl font-normal tracking-tight text-gray-900">{t('privacy.title')}</h1>
    <div class="mt-8 space-y-4 text-gray-600">
      <p>{t('privacy.body1')}</p>
      <p>{t('privacy.body2')}</p>
      <p>{t('privacy.body3')}</p>
    </div>
  </main>
  <Footer locale={locale} />
</BaseLayout>
```

- [ ] **Step 2: Verify & commit**

Run: `npx astro build`
```bash
git add -A && git commit -m "feat: Privacy page"
```

---

### Task 19: Full build + reduced-motion + link sanity + final commit

**Files:** none new (verification task)

- [ ] **Step 1: Run unit tests**

Run: `npx vitest run`
Expected: all tests pass (i18n + scale).

- [ ] **Step 2: Full build all locales**

Run: `npx astro build`
Expected: success; `dist/` contains `en, zh, ja, de, fr, es, ko, vi` trees × 5 pages each + root redirect.

- [ ] **Step 3: Manual browser verification**

Run: `npx astro preview &`
Check at `http://localhost:4321/en/`:
- Hero background + grass render; headline & dashboard animate in.
- Resize the window narrow → dashboard scales down, no horizontal overflow.
- Mobile width → hamburger opens drawer; LocaleSwitcher changes locale and stays on same page.
- Enable "Reduce motion" in OS → animations are disabled.
Expected: all true.

- [ ] **Step 4: Final commit**

```bash
git add -A && git commit -m "chore: SachOS website v1 — build green across 8 locales"
```

---

## Self-Review Notes

- **Spec coverage:** Tech stack (T1), i18n 8 locales + t() (T2), routing/redirect (T3), font/meta (T4), logo (T5), locale switcher (T6), navbar+drawer (T7), scale logic (T8), dashboard mockup (T9), ScaledDashboard island (T10), hero w/ bg+grass+animations (T11), header/footer/CTA (T12), screenshots+features data+showcase (T13), Home (T14), Features (T15), Pricing (T16), Download (T17), Privacy (T18), build+reduced-motion verification (T19). All 5 pages + hero spec covered.
- **Known risk / fallback:** documented inline in Task 11 Step 2 for `experimental_AstroContainer`.
- **Intentional external-input placeholders (not plan gaps):** `DMG_URL`, `BUY_URL`, pro price `$29`, and non-`en` locale JSON (stubbed from `en`). All flagged in spec §12.
- **Type consistency:** `Locale` from `locales.ts`; `useTranslations`/`getStaticLocalePaths` from `ui.ts`; `SHOTS`/`ShotKey` from `screenshots.ts`; `computeScale(container, design)` consistent T8↔T10.
