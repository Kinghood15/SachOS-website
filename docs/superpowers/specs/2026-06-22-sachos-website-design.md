# SachOS Website — Design Spec

**Date:** 2026-06-22
**Status:** Approved (pending final spec review)

## 1. Product context

SachOS (internal app name "Cleaner My Mac") is a **paid native macOS app** — a real-time
system monitor + optimizer with a "Liquid Glass" UI. 22 screens across Monitoring,
Storage & App Management, and Hardware Deep Dive. Swift 6 / SwiftUI. macOS 15+.
Key differentiators: real-time hardware insight, one-click cleaning, **native, private,
zero telemetry**.

**Not open-source.** Do not reference GitHub/open-source on the marketing site.

**Goal of this project:** a multi-page, multi-language marketing website that showcases
the app, drives **free-trial downloads**, and supports a **paid purchase**.

## 2. Tech stack

- **Astro + Tailwind CSS 3**, static output. Deployable to Vercel/Netlify/Cloudflare Pages.
- **Icons:** Lucide icon set (same icons referenced in the source prompt): ChevronDown,
  Menu, X, ArrowUp, Sparkles, PanelLeft, ChevronLeft/Right, Monitor, RotateCw, Share, Plus,
  Copy, Compass, Layers, ListTodo, Grid.
- **i18n:** Astro routing with locale prefix. Locales (8): `en` (default), `zh`, `ja`,
  `de`, `fr`, `es`, `ko`, `vi`. All copy lives in `src/i18n/<locale>.json`; structured
  data (features, pricing, screenshots) lives in `src/content/` and renders for every locale.
- **Interactive bits:** the scaled dashboard mockup needs a `ResizeObserver`. Implemented
  as an **Astro React island** (`client:visible`) so the rest of the site stays static HTML.

## 3. Visual direction (hybrid: source-prompt style + SachOS content)

The hero adopts the **light, airy aesthetic** of the source prompt (light background photo,
grass overlay, `text-gray-900` on light glass), with the **dark SachOS app window** as the
hero centerpiece. The dark "Liquid Glass" feel of the product comes through the app
mockups/screenshots, which recur across the site.

### Fonts
- Load **"Nimbus Sans TW01"** in the base layout `<head>` from:
  `https://db.onlinewebfonts.com/c/bb5de19d87c09a95216dc6ccd96e37c6?family=Nimbus+Sans+TW01`
- Font stack (set in `tailwind.config.js` and base CSS):
  `'Nimbus Sans TW01', 'Helvetica Neue', Helvetica, Arial, sans-serif`
- `html { -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale; }`

### Hero assets (kept from source prompt)
- **Background image** (cover, centered, inline `style`):
  `https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260611_133301_d5f2a94a-b22e-4e4a-a6b6-eacdddf1f5b0.png&w=1280&q=85`
- **Grass overlay PNG** (`pointer-events-none absolute bottom-0 left-0 z-10 w-full select-none`):
  `https://res.cloudinary.com/dy5er7kv5/image/upload/q_auto/f_auto/v1781191264/grass_eam204.png`
- These are placeholders inherited from the liked design and may be swapped later for
  SachOS-branded art. Keep for v1.

### Logo
- Reuse the source prompt's geometric SVG mark as the **SachOS** brand mark.
  `currentColor` fill, viewBox `0 0 256 256`, paths:
  `M 144 256 L 27.598 256 L 144 139.598 Z M 256 207.5 L 200 256 L 200 56 L 0 56 L 48 0 L 256 0 Z M 0 204.402 L 0 112 L 92.402 112 Z`

## 4. Site map (multi-page)

| Page | Route | Purpose |
|------|-------|---------|
| **Home** | `/[locale]/` | Hero (per section 5) + feature highlights + screenshot showcase + differentiators (native, private, zero telemetry) + final CTA. |
| **Features** | `/[locale]/features` | Three areas mirroring the app: Monitoring, Storage & App Management, Hardware Deep Dive, each with screenshots + copy. |
| **Pricing** | `/[locale]/pricing` | Free trial vs paid license comparison table + purchase FAQ. Buy button = placeholder link. |
| **Download** | `/[locale]/download` | Download DMG button (placeholder link), system requirements (macOS 15+, Apple Silicon/Intel), install + Full Disk Access steps. |
| **Privacy** | `/[locale]/privacy` | Zero-telemetry messaging, no account required for monitoring. |

All pages share `Header` (logo + nav + `LocaleSwitcher`) and `Footer`, and the
font/animation system.

## 5. Home hero (adapted from source prompt to SachOS)

Full-viewport section: `relative min-h-[100svh] overflow-hidden bg-cover bg-center flex
flex-col`, background image via inline style, grass overlay at `z-10`.

### Navbar (`animate-fade-down relative z-20`)
- Flex row: logo left, nav links center, CTA + hamburger right.
- Padding `px-5 sm:px-8 lg:px-10`, `py-4 sm:py-5`. Logo `text-gray-900`, icon
  `w-5 h-5 sm:w-6 sm:h-6`.
- Desktop links (hidden `<md`): `text-[13px] text-gray-700` hover `text-gray-900`, `gap-8`.
  Items (SachOS): "Features" (with `ChevronDown` `w-3.5 h-3.5`), "Pricing", "Download".
- CTA button: `bg-gray-900 text-white text-[13px] font-medium px-4 sm:px-5 py-2 rounded-full
  hover:bg-gray-800` → label "Download".
- Hamburger (`md:hidden`): `w-9 h-9 rounded-full text-gray-900 hover:bg-gray-900/10`,
  toggles `Menu`/`X` (`w-5 h-5`).
- Mobile dropdown: `absolute left-4 right-4 top-full rounded-2xl bg-white/80 backdrop-blur-xl
  ring-1 ring-gray-200 px-5 py-3 animate-fade-up`. Links `text-[15px] text-gray-700
  hover:text-gray-900 border-b border-gray-200 last:border-b-0`. Also contains `LocaleSwitcher`.

### Hero content (centered, `text-center`)
- Flex spacer above: `flex-1 min-h-8 sm:min-h-12 lg:min-h-16 shrink-0`.
- **Headline (h1)**: `text-gray-900 font-normal leading-[1.05] tracking-tight`, sizes
  `text-[40px] min-[400px]:text-[44px] sm:text-6xl lg:text-7xl xl:text-[80px]`. Two staggered
  `animate-fade-up` lines:
  - Line 1: "See everything." (no delay)
  - Line 2: "Clean anything." (`[animation-delay:100ms]`)
- **Trial pill** (replaces the source "search bar", kept as a styled pill):
  `animate-fade-up [animation-delay:220ms] mt-5 sm:mt-6 w-full max-w-xl`. Pill:
  `flex items-center gap-3 rounded-full bg-white/60 backdrop-blur-md ring-1 ring-gray-200
  pl-5 pr-1.5 py-1.5`. Left label (static text, not an input):
  "Free 7-day trial — no account needed" `flex-1 text-sm sm:text-base text-gray-700`.
  Right button: `w-9 h-9 sm:w-10 sm:h-10 rounded-full bg-gray-900 text-white hover:scale-105
  active:scale-95 transition-transform shrink-0` with a `Download` icon
  (`w-4 h-4 sm:w-[18px]`), links to Download page.
- **Description**: `animate-fade-up [animation-delay:340ms] mt-4 sm:mt-5 text-gray-600
  text-sm sm:text-base lg:text-lg leading-relaxed max-w-md`. Copy:
  "Real-time CPU, memory, GPU & thermal insight — plus a one-click cleaner.<br>Native,
  private, [Sparkles] zero telemetry." `Sparkles` `inline w-4 h-4 -mt-1`.
- **CTA buttons**: `animate-fade-up [animation-delay:460ms] mt-4 sm:mt-5 flex flex-wrap
  items-center justify-center gap-3`.
  - Primary: `bg-gray-900 text-white text-sm font-medium px-6 py-2.5 rounded-full
    hover:bg-gray-800 hover:shadow-lg transition-all` → "Download Trial".
  - Secondary: `text-gray-700 text-sm font-medium px-6 py-2.5 rounded-full ring-1
    ring-gray-300 hover:bg-gray-100 transition-colors` → "See Features".

### Dashboard mockup → SachOS app window (below content)
- Spacer: `flex-1 min-h-10 sm:min-h-12 lg:min-h-16 shrink-0`.
- Container: `animate-hero-rise [animation-delay:620ms] relative z-0 w-[92%] sm:w-[84%]
  lg:w-[72%] max-w-4xl mx-auto shrink-0 -mb-10 sm:-mb-20 lg:-mb-32`.
- **ScaledDashboard** island: renders the mockup at fixed design width **896px**, scales via
  CSS `transform: scale()` (transformOrigin `top left`) using a `ResizeObserver`; outer height
  = `inner.offsetHeight * scale`.
- **Chrome = native macOS window** (not browser): outer `rounded-t-2xl overflow-hidden
  bg-[#1a1a1c] shadow-[0_-20px_80px_rgba(0,0,0,0.35)] ring-1 ring-white/10 text-left`. Title
  bar `bg-[#242427] border-b border-white/5 px-4 py-2.5` with three traffic lights
  (`#ff5f57`, `#febc2e`, `#28c840`) and window title "SachOS" centered (`Monitor` icon +
  text). Drop the browser URL bar and Share/Plus/Copy browser affordances — it is a desktop app.
- **Sidebar (22%)**: `border-r border-white/5 bg-[#1e1e21] px-3 py-3.5`. SachOS logo
  `w-4 h-4 text-white/70`. Nav items mirroring the real app overview:
  Overview, CPU, Memory, GPU, Battery, Thermal, Disk Cleaner, Uninstaller, Startup,
  Benchmark, Network — `text-[10px] text-white/60`, active item highlighted.
- **Main content** recreates the real **Overview** screen (ref:
  `Cleaner-My-Mac/ui-audit/screenshots/FINAL_01-overview.png`):
  - System-info strip: "Mac17,2 · 10-core · 16 GB RAM · macOS 26.3".
  - **Metric cards grid** with circular SVG gauges + status pills:
    CPU 23% (Good), Memory 95% / 15.3 of 16 GB (Critical, red), GPU 8% (Good),
    Thermal 0° / Fan 0 RPM (Good), Battery 100% / Health 1% / Cycles 115.
  - Gauge ring colors match app: green `#28c840`, red `#ff5f57`, blue accent. Card bg
    `bg-white/[0.03] ring-1 ring-white/5`. Values `text-white`, labels `text-white/35`.

> Implementation note: the mockup is **recreated in HTML/Tailwind/SVG** (crisp at any scale,
> on-theme) rather than embedding the PNG. The PNG is the visual reference.

## 6. Components

`BaseLayout`, `Header`, `Footer`, `LocaleSwitcher`, `Logo`, `Hero`, `Navbar`,
`ScaledDashboard` (React island), `DashboardMockup`, `FeatureCard`, `ScreenshotShowcase`,
`PricingTable`, `CTASection`, `FaqAccordion`.

## 7. Data model

- `src/i18n/<locale>.json` — every UI string keyed by path.
- `src/content/features.ts` — the three areas + their feature items (title, blurb,
  screenshot ref).
- `src/content/pricing.ts` — trial + paid tier(s): name, price (placeholder), feature list,
  CTA target.
- `src/content/screenshots.ts` — maps screenshot keys to imported optimized assets
  (sourced from `Cleaner-My-Mac/ui-audit/screenshots/FINAL_*.png`, copied into
  `src/assets/screenshots/`).

## 8. Animations (base CSS)

```css
@keyframes fade-up   { from {opacity:0; transform:translateY(24px); filter:blur(6px);} to {opacity:1; transform:translateY(0); filter:blur(0);} }
@keyframes fade-down { from {opacity:0; transform:translateY(-16px);} to {opacity:1; transform:translateY(0);} }
@keyframes hero-rise { from {opacity:0; transform:translateY(64px) scale(0.97);} to {opacity:1; transform:translateY(0) scale(1);} }
.animate-fade-up   { animation: fade-up   0.9s cubic-bezier(0.22,1,0.36,1) both; }
.animate-fade-down { animation: fade-down 0.7s cubic-bezier(0.22,1,0.36,1) both; }
.animate-hero-rise { animation: hero-rise 1.1s cubic-bezier(0.22,1,0.36,1) both; }
```
Staggered delays via Tailwind arbitrary `[animation-delay:Xms]`. **Respect
`prefers-reduced-motion: reduce`** — disable all three.

## 9. Responsive summary

| Element | <640 | 640+ | 768+ | 1024+ | 1280+ |
|---|---|---|---|---|---|
| Headline | 40/44px@400 | 60px | — | 70px | 80px |
| Nav links | hidden (hamburger) | — | visible | — | — |
| Trial pill width | full | — | — | — | max-w-xl |
| Dashboard width | 92% | 84% | — | 72% | — |
| Dashboard bottom overlap | -mb-10 | -mb-20 | — | -mb-32 | — |

## 10. File structure (initial)

```
src/
  layouts/BaseLayout.astro
  pages/[locale]/index.astro      # Home (hero)
  pages/[locale]/features.astro
  pages/[locale]/pricing.astro
  pages/[locale]/download.astro
  pages/[locale]/privacy.astro
  components/
    Header.astro  Footer.astro  Navbar.astro  Logo.astro
    Hero.astro  ScaledDashboard.tsx  DashboardMockup.astro
    FeatureCard.astro  ScreenshotShowcase.astro  PricingTable.astro
    CTASection.astro  FaqAccordion.astro  LocaleSwitcher.astro
  i18n/  en.json zh.json ja.json de.json fr.json es.json ko.json vi.json
  content/  features.ts pricing.ts screenshots.ts
  assets/screenshots/  FINAL_*.png (copied)
  styles/global.css   # Tailwind directives + keyframes + font-smoothing
tailwind.config.js
astro.config.mjs      # i18n config + react integration
public/  # static assets
```

## 11. Quality / done criteria

- `astro build` passes with no errors; all 8 locales generate.
- Hero matches the source-prompt layout, spacing, and animation behavior (adapted copy).
- Dashboard mockup scales correctly via ResizeObserver at all breakpoints.
- `prefers-reduced-motion` disables animations.
- Lighthouse: good SEO/Perf/A11y on Home.
- No broken internal links; LocaleSwitcher preserves current page.
- (Optional) Playwright visual check of the Home hero at mobile + desktop.

## 12. Placeholders to be supplied later

- DMG download URL, Buy/checkout URL, concrete prices per tier.
- Final translated copy for the 8 locales (v1 may ship `en` complete + others stubbed
  from `en` and flagged for translation).
- Optional SachOS-branded replacements for the background photo and grass overlay.
