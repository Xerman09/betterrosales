# Basic Municipality Rollout Phase Guide

Phased execution playbook for launching a **Basic One-Pager eGov Municipal Landing Page** across multiple LGUs quickly (built for the 7-municipality year-end sprint) before expanding into full multi-page portals.

> **Core Rule (`AGENTS.md` #4):** Only publish real, verified public data (PSA Census 2020, DILG/COMELEC, DOF, MPDC, official LGU portals, live Open-Meteo & FX APIs). Never invent placeholder stats, phone numbers, emails, or portraits.

---

## Phase 0 — Repository, Security & Branding Setup

**Goal:** Lock down the repository, configure the domain, and generate original civic branding.  
**Suggested Commit:** `chore(init): configure domain, security headers, and original LGU branding`

- [ ] **Domain & Hosting:** Update `CNAME` to `better<slug>.org` and verify `vercel.json` (`cleanUrls: true`, strict CSP, HSTS, COOP, `X-Frame-Options`).
- [ ] **PR Governance:** Configure `.github/CODEOWNERS`, `.github/workflows/pr-quality-gate.yml`, `scripts/verify-pr-gate.js`, and GitHub `main` branch ruleset (`1` approval + Code Owner review).
- [ ] **Original Emblem & Favicons:** Update `scripts/generate_<slug>_logo.js` with an **original geometric civic emblem** (never replicate the official LGU seal) and regenerate all SVG/ICO logo targets (`assets/images/logo/`).
- [ ] **Social Preview:** Replace `assets/images/banners/opengraph.png` (`1200×630`) for Messenger/Facebook/X link previews.

---

## Phase 1 — Global Header, Hotlines & Real-Time Civic Bar

**Goal:** Ensure every visitor immediately sees verified emergency numbers, live local weather, FX rates, and Philippine Standard Time.  
**Suggested Commit:** `feat(chrome): configure emergency hotline carousel and live civic info bar`

- [ ] **Critical-Only Advisory Banner:** Keep `data/advisories.json` empty or `critical: false` unless there is an active PAGASA/MDRRMO/electric-coop warning (`assets/js/advisory-banner.js`).
- [ ] **Single-Row Emergency Hotline Carousel:** Replace numbers in `.hotline-carousel-viewport` with verified local **PNP**, **BFP**, **Municipal Hall**, **Hospital/RHU**, and **PDRRMO** contacts.
- [ ] **Navbar & Trilingual Toggle:** Keep single-row non-wrapping links (`.main-nav a { white-space: nowrap; }`) and update municipality-specific hero/banner keys in `assets/js/translations.js` (`EN / FIL / ILO`).
- [ ] **Live Info Bar (`assets/js/info-bar.js`):** Update municipality `LAT` and `LON` for live Open-Meteo weather alongside `open.er-api.com` FX and PHT clock.

---

## Phase 2 — Basic One-Pager Homepage (`index.html`)

**Goal:** Ship a complete, citizen-first municipal landing page with verified local information.  
**Suggested Commits:** Split into 1–3 focused commits (`feat(home): ...`, `feat(leadership): ...`, `feat(news): ...`).

- [ ] **Hero Section (`.home-hero-v2`):**
  - Replace `assets/images/banners/<slug>-landmark.jpg` (town hall or iconic landmark).
  - Update welcome title, subtitle, quick service search placeholder, and 2 primary CTAs.
- [ ] **About & 5-Card Quick Statistics (`.about-rosales-section`):**
  - Replace municipal overview paragraph.
  - Populate all 5 verified stat cards with official source footers:
    1. **Population** (PSA Census 2020)
    2. **Barangays** (DILG / PSA)
    3. **Land Area** (MPDC / PSA)
    4. **Income Class** (DOF)
    5. **Population Density** (computed from verified PSA population & area)
- [ ] **Municipal Services Gateway (`#municipal-services-gateway`):**
  - Update core service cards (Civil Registry, Business Permits, Real Property Tax, Health, Social Services, Agriculture/Engineering) linking to the LGU's official Citizen's Charter or portal.
- [ ] **Live Weather & Interactive Map (`.weather-map-section`):**
  - Update municipality center coordinates (`lat`, `lon`), ZIP code, OSM fallback `bbox`/`marker`, Windy radar center (`assets/js/windy-radar.js`), and Google Maps link (`assets/js/weather-map.js`).
- [ ] **Government Leadership (`.home-leadership-section`):**
  - Update incumbent **Municipal Mayor** and **Vice Mayor** names, official source attribution, and verified portraits (`assets/images/officials/`).
- [ ] **Emergency Hotlines Directory (`.hotlines-directory-section`):**
  - Populate all 6 clickable `tel:` cards: **MDRRMO**, **BFP**, **PNP**, **RHU / Hospital**, **Water District**, and **Electric Cooperative** (e.g., PANELCO III / TARELCO I / TARELCO II).
- [ ] **Verified News & Official LGU Announcements (`#rosales-news-section`, `.home-fb-section`):**
  - Run `scripts/sync-<slug>-news.js` to populate `data/news-headlines.json` with verified Google News RSS headlines for `<Municipality>, <Province>`.
  - Point Facebook Page embed & CTA link to the official LGU Facebook Page URL.
- [ ] **Zero-Cost Volunteer Banner (`#volunteer-zero-cost`) & Footer:**
  - Update `"Cost to the people of <Municipality>: ₱0"`, municipal hall address, ZIP code, trunkline, and social links.

---

## Phase 3 — Anti-Bot, Offline PWA, SEO & Pre-Launch QA

**Goal:** Verify performance, accessibility, security, and zero leftover template strings before publishing.  
**Suggested Commit:** `chore(release): sync SEO domain, bump service worker, and pass launch QA`

- [ ] **Zero-Hassle Real Anti-Bot Shield:** Confirm `assets/js/human-check.js` (passive Web Crypto SHA-256 PoW + 1-click form guard) is active with no blocking math popup.
- [ ] **Offline Emergency Card & Service Worker:** Update `offline.html` with the municipality's 6 one-tap emergency `tel:` numbers and bump `CACHE_VERSION` in `sw.js`.
- [ ] **SEO & Domain Sync:** Run `node scripts/sync-seo-domain.js https://better<slug>.org` to update canonicals, `og:url`, `og:image`, `sitemap.xml`, and `robots.txt`.
- [ ] **Leftover String Audit:** Search codebase to confirm `0` leftover references to `Rosales`, `Solano`, `Nueva Vizcaya`, `NUVELCO`, or wrong ZIP/area codes.
- [ ] **Automated Gate & Visual Check:**
  - Run `node scripts/verify-pr-gate.js` (`0` JSON/JS errors, `0` unsafe `target="_blank"`, `CNAME` verified).
  - Verify `/` at `1280px` desktop and `375px` mobile (`0` console errors, `0` horizontal overflow).

---

## Phase 4 — Post-MVP Expansion (After All 7 Basic Landing Pages Are Live)

Defer these until all 7 municipalities have completed Phases 0–3:

1. **Transparency Dashboard** (PhilGEPS, DPWH District interactive map, COA Reports accordion, `budget/index.html`)
2. **Explore by Barangay** (Voronoi SVG barangay map + PSA 2020 population per barangay + local photos)
3. **Municipal GIS Directory** (Leaflet OSM boundary + categorized POIs)
4. **Full Government & Legislative Portals** (Sangguniang Bayan directory, 9 department pages, Ordinances, Resolutions, Executive Orders)
5. **Tourism Directory, Delicacies & Heritage Quiz** (`/tourism/`, `/tourism/place.html`, `/quiz/`)

---

## 7-Municipality Rollout Phase Tracker

| # | Municipality | Province | Domain | Phase 0 (Setup) | Phase 1 (Chrome) | Phase 2 (One-Pager) | Phase 3 (QA & Live) |
| :---: | :--- | :--- | :--- | :---: | :---: | :---: | :---: |
| 1 | *TBD* | | `better___.org` | [ ] | [ ] | [ ] | [ ] |
| 2 | *TBD* | | `better___.org` | [ ] | [ ] | [ ] | [ ] |
| 3 | *TBD* | | `better___.org` | [ ] | [ ] | [ ] | [ ] |
| 4 | *TBD* | | `better___.org` | [ ] | [ ] | [ ] | [ ] |
| 5 | *TBD* | | `better___.org` | [ ] | [ ] | [ ] | [ ] |
| 6 | *TBD* | | `better___.org` | [ ] | [ ] | [ ] | [ ] |
| 7 | *TBD* | | `better___.org` | [ ] | [ ] | [ ] | [ ] |
