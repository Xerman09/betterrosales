# BetterLGU One-Pager Home Landing Page Blueprint

Fast-track guide for launching **basic eGov municipal landing pages** based on the verified `BetterRosales.org` homepage architecture ([MUNICIPALITY_ROLLOUT_LOG.md](./MUNICIPALITY_ROLLOUT_LOG.md) & [MUNICIPALITY_ROLLOUT_LOG_V2.md](./MUNICIPALITY_ROLLOUT_LOG_V2.md)).

Designed so you can ship **7 municipalities quickly** with 100% real, verified public data (`AGENTS.md` Rule #4) and zero synthetic placeholders, then layer Phase-2 modules (GIS, Voronoi Barangay Map, Full Transparency Dashboard, Subpages) after launch.

---

## 1. One-Pager Home Feature Inventory (Top-to-Bottom)

### Tier A — Day-1 Basic One-Pager MVP (Required for Launch)

| Order | Homepage Section | Key Files / Modules | What to Customize per Municipality |
| :--- | :--- | :--- | :--- |
| **0** | **SEO, Domain, Security & PWA Shell** | `CNAME`, `vercel.json`, `sw.js`, `manifest.webmanifest`, `assets/images/banners/opengraph.png`, `assets/js/human-check.js` | Set custom domain in `CNAME`, run `scripts/sync-seo-domain.js`, keep strict CSP (`vercel.json`) and passive Web Crypto PoW anti-bot shield (`human-check.js`). |
| **1** | **Top Advisory & Single-Row Emergency Hotline Bar** | `data/advisories.json`, `assets/js/advisory-banner.js`, `.hotline-carousel-viewport` | Keep advisory banner hidden unless `critical: true`; replace hotline carousel items with verified local PNP, BFP, Municipal Hall, Hospital/RHU, and PDRRMO numbers. |
| **2** | **Navbar, Original Emblem & Real-Time Info Bar** | `scripts/generate_<lgu>_logo.js`, `assets/js/info-bar.js`, `assets/js/translations.js` | Generate original geometric emblem + wordmark + favicons (never copy official LGU seal); update `LAT`/`LON` in `info-bar.js` for live Open-Meteo weather, live FX (`open.er-api.com`), and PHT clock. |
| **3** | **Hero Banner (`.home-hero-v2`)** | `index.html`, `assets/images/banners/<lgu>-landmark.jpg`, `assets/css/ui-enhancements.css` | Swap town hall/landmark backdrop photo (`.hero-landmark-bg`), welcome headline, subtitle, quick search box, and 2 primary CTAs. |
| **4** | **About & 5-Card Quick Statistics (`.about-rosales-section`)** | `index.html`, `assets/css/ui-enhancements.css` | Replace intro copy and all 5 verified stats with sources: **Population (PSA 2020)**, **Barangays (DILG)**, **Land Area (MPDC)**, **Income Class (DOF)**, and **Population Density**. |
| **5** | **Municipal Services Gateway (`#municipal-services-gateway`)** | `index.html`, `data/services.json` | Update core citizen service cards (Civil Registry, Business Permits, RPT/Treasury, Health, Social Services, Agriculture/Engineering) and links to official LGU portal/Citizen's Charter. |
| **6** | **Live Weather & Interactive Map (`.weather-map-section`)** | `assets/js/weather-map.js`, `assets/js/windy-radar.js` | Update municipality center coordinates (`lat`, `lon`), ZIP code, OSM fallback `bbox`/`marker`, Windy radar coordinates, and Google Maps link. |
| **7** | **Government Leadership (`.home-leadership-section`)** | `index.html`, `assets/images/officials/` | Replace incumbent **Municipal Mayor** and **Vice Mayor** names, titles, official LGU source attribution, and portraits. |
| **8** | **Emergency Hotlines Directory (`.hotlines-directory-section`)** | `index.html` | Replace all 6 clickable `tel:` cards: **MDRRMO**, **BFP Fire**, **PNP Police**, **RHU / Hospital**, **Water District**, and **Electric Cooperative** (e.g., PANELCO III / TARELCO I/II). |
| **9** | **Verified News Headlines & Official LGU Announcements (`#rosales-news-section`, `.home-fb-section`)** | `scripts/sync-<lgu>-news.js`, `data/news-headlines.json`, `assets/js/news-headlines.js`, `assets/js/fb-feed.js` | Point Google News RSS sync script to `"<Municipality> <Province>"` and point the Facebook Page embed/link to the official LGU Facebook Page URL. |
| **10** | **Zero-Cost Volunteer Banner (`#volunteer-zero-cost`) & Footer** | `index.html`, `assets/css/footer.css` | Update `"Cost to the people of <Municipality>: ₱0"`, municipal hall address/ZIP/trunkline, social links, and accessibility/privacy links. |

---

### Tier B — Phase-2 Homepage Modules (Add After the 7 Basic Landing Pages Are Live)

Add these once all 7 municipalities are live with Tier A:

1. **Transparency Dashboard (`.transparency-dashboard-section`)** — BLGF/COA/PhilGEPS links + interactive DPWH District project map (`assets/js/transparency-dashboard.js`).
2. **Explore by Barangay (`#explore-by-barangay`)** — Interactive Voronoi SVG barangay map with PSA 2020 population per barangay and local landmark photos (`data/<lgu>-barangays-map.json`, `assets/js/barangay-explorer.js`).
3. **Municipal GIS Directory (`#gis-directory`)** — Leaflet municipal boundary polygon + categorized OSM POIs (`data/<lgu>-gis.json`, `assets/js/gis-explorer.js`).
4. **History, Mayors Timeline, Landmarks Showcase & Heritage Quiz CTA** (`#mayors-timeline`, `.history-section`, `.landmarks-section`, `.quiz-cta-section`).

---

## 2. Per-Municipality Rapid Intake Sheet (Fill Before Generating Each Site)

Gather these verified items once per municipality (takes ~10–15 minutes):

```yaml
municipality: "<Municipality Name>"
province: "<Province Name>" # e.g., Pangasinan or Tarlac
domain: "https://better<slug>.org"
psgc_region_code: "PH-PAN" # PH-PAN (Pangasinan) or PH-TAR (Tarlac)
zip_code: "24XX"
coordinates:
  lat: 15.XXXX
  lon: 120.XXXX
quick_stats_verified:
  population_2020: "<PSA 2020 count>"
  barangays_count: "<DILG count>"
  land_area_km2: "<MPDC/PSA area>"
  income_class: "<DOF class>"
leadership:
  mayor: "Hon. <Full Name>"
  vice_mayor: "Hon. <Full Name>"
  source_url: "https://<official-lgu-site-or-dilg>"
hotlines:
  pnp: "<Verified PNP number>"
  bfp: "<Verified BFP number>"
  mdrrmo: "<Verified MDRRMO / PDRRMO number>"
  hall_trunkline: "<Verified Municipal Hall number>"
  rhu_hospital: "<Verified RHU / District Hospital number>"
  electric_coop: "<PANELCO III / TARELCO I / TARELCO II + number>"
  water_district: "<Local Water District + number>"
official_links:
  lgu_website: "https://<lgu>.gov.ph"
  lgu_facebook: "https://www.facebook.com/<official-page>"
assets_needed:
  hero_photo: "assets/images/banners/<slug>-landmark.jpg"
  mayor_photo: "assets/images/officials/mayor-<slug>.jpg"
  vice_mayor_photo: "assets/images/officials/vice-mayor-<slug>.jpg"
```

---

## 3. Seven-Municipality Year-End Sprint Tracker

| # | Municipality | Province | Target Domain | Intake Data Ready | Tier A One-Pager Live | PR Gate & Mobile QA |
| :---: | :--- | :--- | :--- | :---: | :---: | :---: |
| 1 | *TBD* | | `https://better___.org` | [ ] | [ ] | [ ] |
| 2 | *TBD* | | `https://better___.org` | [ ] | [ ] | [ ] |
| 3 | *TBD* | | `https://better___.org` | [ ] | [ ] | [ ] |
| 4 | *TBD* | | `https://better___.org` | [ ] | [ ] | [ ] |
| 5 | *TBD* | | `https://better___.org` | [ ] | [ ] | [ ] |
| 6 | *TBD* | | `https://better___.org` | [ ] | [ ] | [ ] |
| 7 | *TBD* | | `https://better___.org` | [ ] | [ ] | [ ] |

---

## 4. Fast Verification Checklist (Per Municipality Launch)

1. `node scripts/generate_<slug>_logo.js` — regenerated original emblem & favicons.
2. `node scripts/sync-seo-domain.js https://better<slug>.org` — synced canonical URLs, `og:url`, `og:image`, `sitemap.xml`, `robots.txt`.
3. `node scripts/verify-pr-gate.js` — `0` JSON/JS syntax errors, `0` unsafe `target="_blank"` links, `CNAME` matches domain.
4. Zero leftover references to `Rosales`, `Solano`, `Nueva Vizcaya`, or `NUVELCO` in `index.html`, `assets/js/`, and `data/`.
5. Visual check at `1280px` desktop and `375px` mobile (`0` console errors, `0` horizontal overflow).
