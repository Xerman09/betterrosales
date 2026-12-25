# Basic Municipality Rollout Phase Guide (Homepage Only — `index.html`)

Phased rollout checklist covering **100% of the BetterGov Municipal Homepage (`index.html`) sections only** — excluding separate subpages (`/about/`, `/government/`, `/budget/`, `/legislative/`, `/services/*.html`, `/tourism/`, `/quiz/`) so you can launch all **7 municipalities** as complete, feature-rich one-pager civic homepages first.

> **Core Rule (`AGENTS.md` #4):** Only publish real, verified public data (PSA Census 2020, DILG/COMELEC, DOF, MPDC, official LGU portals, OSM, live Open-Meteo & FX APIs). Never invent placeholder stats, contracts, phone numbers, emails, or portraits.

---

## Phase 0 — Repository, Security, SEO & Branding Shell

**Suggested Commit:** `chore(init): configure domain, security headers, SEO, and original LGU branding`

- [ ] **Domain & Hosting:** Set `CNAME` to `better<slug>.org` and keep `vercel.json` (`cleanUrls: true`, strict CSP without `'unsafe-inline'` in `script-src`, HSTS, COOP, `X-Frame-Options`).
- [ ] **PR Governance:** Configure `.github/CODEOWNERS`, `.github/workflows/pr-quality-gate.yml`, `scripts/verify-pr-gate.js`, and GitHub `main` branch ruleset (`1` approval + Code Owner review).
- [ ] **Original Emblem & Favicons:** Update `scripts/generate_<slug>_logo.js` with an **original geometric civic emblem** (never replicate the official LGU seal) and regenerate all SVG/ICO targets in `assets/images/logo/`.
- [ ] **SEO & Social Preview:** Update `<title>`, meta description, `geo.region`, `geo.position`, JSON-LD `GeoCoordinates` & `sameAs` in `index.html`, and replace `assets/images/banners/opengraph.png` (`1200×630`).

---

## Phase 1 — Top Bars, Navigation & Hero (`index.html` Top Fold)

**Suggested Commit:** `feat(home): configure top bars, live info bar, and municipal hero`

- [ ] **1. Critical-Only Advisory Banner (`assets/js/advisory-banner.js`, `data/advisories.json`):** Keep hidden unless an active `critical: true` PAGASA/MDRRMO/electric-coop warning is present.
- [ ] **2. Single-Row Emergency Hotline Carousel (`.hotline-bar`):** Replace with verified local **PNP**, **BFP**, **Municipal Hall**, **Hospital/RHU**, and **PDRRMO** `tel:` pills.
- [ ] **3. Header Navbar (`.site-header`):** Swap logo, keep single-row non-wrapping links (`.main-nav a { white-space: nowrap; }`), `Ctrl+K` global search (`assets/js/global-search.js`), and `EN / FIL / ILO` language switcher (`assets/js/translations.js`).
- [ ] **4. Real-Time Info Bar (`.info-bar`, `assets/js/info-bar.js`):** Update municipality `LAT` and `LON` for live Open-Meteo weather, live FX (`open.er-api.com`), and PHT date/time.
- [ ] **5. Hero Banner (`.home-hero-v2`):**
  - Replace town hall/landmark backdrop photo (`assets/images/banners/<slug>-landmark.jpg` via `.hero-landmark-bg`).
  - Update welcome headline, subtitle, quick service search box, and 2 primary CTAs.

---

## Phase 2 — Municipal Profile, Services & Transparency (`index.html` Upper-Mid)

**Suggested Commit:** `feat(home): add about stats, mayors timeline, services gateway, and transparency dashboard`

- [ ] **6. About the Municipality & 5-Card Quick Statistics (`.about-rosales-section`):**
  - Update municipal overview paragraph.
  - Populate all 5 verified official-source stat cards: **Population (PSA 2020)**, **Barangays (DILG)**, **Land Area (MPDC)**, **Income Class (DOF)**, and **Population Density**.
- [ ] **7. Chronological Mayors Historical Timeline (`#mayors-timeline`):**
  - Populate verified past and incumbent mayors by era inside `.mayors-timeline-grid`.
- [ ] **8. Municipal Hall Service Guide Strip (`.appointment-cta-section`):**
  - Update Municipal Hall office hours, walk-in guidance, and primary callout link.
- [ ] **9. Municipal Services & Citizen Guides Gateway (`#municipal-services-gateway`):**
  - Update core citizen service cards (Civil Registry, Business Permits, RPT/Treasury, Health, Social Services, Emergency Guide) and link to official LGU portals/Citizen's Charter.
- [ ] **10. Transparency: Budget, Contracts & Audit (`.transparency-dashboard-section`, `assets/js/transparency-dashboard.js`):**
  - Update KPI summary strip and tracked entities (LGU, local water district, barangays).
  - Update PhilGEPS & Top Awardees qualitative summary + official PhilGEPS portal link.
  - Update **DPWH Infrastructure** 2-pane interactive Leaflet map explorer (district number, coordinates, flood control / buildings / roadways areas).
  - Update **COA Reports** accordion links and coverage bar.

---

## Phase 3 — Maps, Weather, History & Landmarks (`index.html` Mid-Page)

**Suggested Commit:** `feat(home): add barangay explorer, GIS directory, weather radar, history, and landmarks`

- [ ] **11. Explore by Barangay (`#explore-by-barangay`, `data/<lgu>-barangays-map.json`, `assets/js/barangay-explorer.js`):**
  - Generate Voronoi-clipped SVG polygons for all official barangays inside the verified OSM municipal boundary.
  - Include verified **PSA 2020 population per barangay**, destination lists, Google Maps directions, and local barangay/school/landmark banner photos (`assets/images/landmarks/`).
- [ ] **12. Municipal Geospatial Directory (`#gis-directory`, `data/<lgu>-gis.json`, `assets/js/gis-explorer.js`):**
  - Load verified OSM municipal boundary polygon and categorized POIs (`Municipal Gov`, `Barangay`, `Health / Clinic`, `Schools`, `Landmarks`) with live search, category pills, layer toggles, fullscreen view, and Google Maps directions.
- [ ] **13. Weather & Interactive Map + Live Typhoon Radar (`.weather-map-section`, `assets/js/weather-map.js`, `assets/js/windy-radar.js`):**
  - Update center coordinates, ZIP code, OSM fallback `bbox`/`marker`, Google Maps link, and Windy radar coordinates (`Street Map | Live Typhoon Radar (Windy)` toggle).
- [ ] **14. Brief History Timeline (`.history-section`):**
  - Populate verified chronological founding and historical milestones of the municipality.
- [ ] **15. Landmarks & Points of Interest (`.landmarks-section`):**
  - Update featured split-layout heritage card, category filter pills, and photo-topped 3-column landmark cards with Google Maps links (`assets/images/landmarks/`).

---

## Phase 4 — News, Leadership, Hotlines, Footer & QA (`index.html` Lower Fold & Release)

**Suggested Commit:** `feat(home): add news, leadership, emergency directory, volunteer banner, and release QA`

- [ ] **16. Verified News Headlines (`#rosales-news-section`, `scripts/sync-<lgu>-news.js`, `data/news-headlines.json`, `assets/js/news-headlines.js`):**
  - Fetch and render 6 verified Google News RSS headlines for `<Municipality>, <Province>`.
- [ ] **17. Latest Updates / Official LGU Facebook Feed (`.home-fb-section`, `assets/js/fb-feed.js`):**
  - Point Facebook Page Plugin iframe, CTA button, and fallback link to the official LGU Facebook Page URL.
- [ ] **18. Government Leadership (`.home-leadership-section`):**
  - Update incumbent **Municipal Mayor** and **Vice Mayor** names, titles, official source attribution, and portraits (`assets/images/officials/`).
- [ ] **19. Emergency Hotlines Directory (`.hotlines-directory-section` — "Who to call"):**
  - Populate all 6 clickable `tel:` cards: **MDRRMO**, **BFP Fire**, **PNP Police**, **RHU / Hospital**, **Water District**, and **Electric Cooperative** (e.g., PANELCO III / TARELCO I/II).
- [ ] **20. Contact Information (`.section`):**
  - Update Municipal Hall address, ZIP code, trunkline phone, office hours, and official contact email.
- [ ] **21. Help Keep Portal Accurate CTA (`.quiz-cta-section`):**
  - Update municipality name and citizen correction/report callout.
- [ ] **22. Built by Volunteers Zero-Cost Banner (`#volunteer-zero-cost`):**
  - Update `"Cost to the people of <Municipality>: ₱0"` and Discord/GitHub links.
- [ ] **23. Footer, Modals, Anti-Bot & PWA Release Checks (`.site-footer`, `#vol-popup-overlay`, `assets/js/human-check.js`, `assets/js/accessibility-bar.js`, `sw.js`, `offline.html`):**
  - Confirm passive Web Crypto SHA-256 PoW anti-bot shield (`human-check.js`) is active (no math popup).
  - Update `offline.html` emergency hotlines, bump `CACHE_VERSION` in `sw.js`, and run `node scripts/sync-seo-domain.js https://better<slug>.org`.
  - Audit for `0` leftover `Rosales` / `Solano` / `Nueva Vizcaya` / `NUVELCO` strings.
  - Run `node scripts/verify-pr-gate.js` and verify `index.html` at `1280px` desktop & `375px` mobile (`0` console errors, `0` horizontal overflow).

---

## 7-Municipality Homepage Rollout Tracker

| # | Municipality | Province | Domain | Phase 0 (Shell) | Phase 1 (Top Fold) | Phase 2 (Profile & Transp.) | Phase 3 (Maps & Landmarks) | Phase 4 (News, Leaders & QA) |
| :---: | :--- | :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| 1 | *TBD* | | `better___.org` | [ ] | [ ] | [ ] | [ ] | [ ] |
| 2 | *TBD* | | `better___.org` | [ ] | [ ] | [ ] | [ ] | [ ] |
| 3 | *TBD* | | `better___.org` | [ ] | [ ] | [ ] | [ ] | [ ] |
| 4 | *TBD* | | `better___.org` | [ ] | [ ] | [ ] | [ ] | [ ] |
| 5 | *TBD* | | `better___.org` | [ ] | [ ] | [ ] | [ ] | [ ] |
| 6 | *TBD* | | `better___.org` | [ ] | [ ] | [ ] | [ ] | [ ] |
| 7 | *TBD* | | `better___.org` | [ ] | [ ] | [ ] | [ ] | [ ] |
