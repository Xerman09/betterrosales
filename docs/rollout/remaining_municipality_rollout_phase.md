# Remaining Municipality Rollout Phase Guide (Detailed Full Multi-Page Portal)

Detailed technical replication playbook continuing directly from [basic_municipality_rollout_phase.md](./basic_municipality_rollout_phase.md) (**Phases 0–4: Homepage `index.html` only**). Use **Phases 5–13** below to build out every remaining subpage, JSON dataset, interactive calculator, transparency/statistics/legislative hub, tourism/heritage module, legal/error page, and cross-site verification check.

> **Mandatory Standards (`AGENTS.md`):**
> 1. **Real, Verified Data Only (Rule #4):** Never invent statistics, budgets, contract totals, project amounts, phone numbers, emails, or portraits. When granular datasets (e.g., PhilGEPS contract totals or DPWH allocations) are unavailable, publish qualitative summaries with direct links to the official source portals.
> 2. **Civic UI/UX Craft (`.agents/skills/civic-ui-ux/SKILL.md`):** Left-aligned card hierarchy, `1px solid #e2e8f0` hairline borders, `font-variant-numeric: tabular-nums` on numbers, Bootstrap Icons (`bi-*`) instead of raw emojis, interactive split layouts, and graceful image/map fallbacks.
> 3. **Strict Security & CSP:** Zero inline `<script>` tags and zero inline `onclick` attributes across public HTML pages — extract page scripts into `assets/js/inline/*.js` and enforce `rel="noopener noreferrer"` on all `target="_blank"` anchors.
> 4. **Multilingual Requirement (`EN` + `FIL` + Local Dialect):** Every portal must have working **English (`EN`)** and **Filipino (`FIL`)** translations across all pages, plus a 3rd language button tailored to the municipality's own regional dialect (e.g., **Ilocano `ILO`** for Rosales/Villasis/Sto. Tomas/Ilocano-speaking Tarlac towns, or **Kapampangan `PAM`** / **Pangasinan `PAG`** depending on the LGU).
> 5. **Document Every Change:** Log updates in `CHANGELOG.md` and `docs/rollout/MUNICIPALITY_ROLLOUT_LOG_V2.md`, and run `node scripts/verify-pr-gate.js` before committing.

---

## Provincial & Utility Quick Reference (Customization Inputs)

Before starting Phases 5–13, keep these province-specific values ready:

| Province | ISO / Geo Code | DRRMO / Provincial Source | Electric Cooperative | Provincial Capitol / SP Portal |
| :--- | :--- | :--- | :--- | :--- |
| **Pangasinan** *(Rosales, Villasis, Sto. Tomas)* | `PH-PAN` | PDRRMO Pangasinan (`0918 934 5754`) | PANELCO III | `pangasinan.gov.ph` / Sangguniang Panlalawigan |
| **Tarlac** *(Province + 18 LGUs)* | `PH-TAR` | PDRRMO Tarlac | TARELCO I / TARELCO II *(verify per town)* | `tarlac.gov.ph` / Sangguniang Panlalawigan |

---

## Phase 5 — About Page (`about/index.html`)

**Goal:** Deliver a complete municipal profile page with verified demographics, geography, cultural heritage, historical timeline, and landmark showcase.  
**Suggested Commit:** `feat(about): localize municipal profile, history timeline, and heritage cards`

- **SEO & Metadata:** Update `<title>`, `meta[name="description"]`, canonical/OG URLs, and `geo.region` / `geo.position`.
- **Municipal Profile KPI Strip (`.about-kpi-grid`):** Populate 5 verified cards with official sources:
  1. **Population** — PSA Census 2020
  2. **Barangays** — DILG / PSA PSGC
  3. **Land Area** — MPDC / PSA (`km²`)
  4. **Income Class** — DOF Bureau of Local Government Finance
  5. **Founding / Charter Date** — Official LGU historical record
- **Geography & Strategic Corridor:** Describe verified highways, river basins, neighboring towns, and expressway/rail corridors.
- **Cultural & Heritage Highlights:** Document verified local festivals, patronal fiestas, notable historical/literary figures, and OTOP crafts.
- **Chronological Historical Timeline:** Vertical timeline rail (`founding era → American/Commonwealth → post-war → modern progress`).
- **Landmark Cards & Heritage Quiz CTA:** Update `.landmark-card` items (with verified photos in `assets/images/landmarks/`) and point the CTA button to `/quiz/`.

---

## Phase 6 — Government Directory (`government/index.html` & `government/officials.html`)

**Goal:** Deliver a dedicated, authoritative, and searchable municipal government directory covering the Executive Branch, Sangguniang Bayan, Municipal Department Offices, and all Barangays.  
**Suggested Commits:**
- `feat(government): localize executive branch, Sangguniang Bayan, and department offices`
- `feat(government): populate full barangay directory with PSA 2020 population and correction form`

- **Data & Scripts:** `government/index.html`, `government/officials.html`, `data/officials.json`, `assets/js/officials.js`, `assets/js/inline/government-index.js`.
- **6.1 Executive Branch:**
  - Update incumbent **Municipal Mayor** and **Vice Mayor** cards (full name, honorific, official term, office address, verified LGU source badge, and studio portraits in `assets/images/officials/`).
- **6.2 Sangguniang Bayan (`.sb-grid`):**
  - Maintain 2-column horizontal cards with seat numbers (`01`–`10` or municipal total), circular portraits (`assets/images/officials/sb-*.svg` or verified `.jpg`), committee chairmanships, and `Legislation →` links to `/legislative/`.
  - Preserve interactive **Role Filter Pills** (`All`, `Regular`, `Ex-Officio` for ABC / Liga ng mga Barangay & SK Federation Presidents) and live name search input.
- **6.3 Municipal Department Offices (9+ Core Offices):**
  - Update office emblems (`assets/images/offices/*.svg`: `lcro`, `mto`, `assessor`, `mpdo`, `meo`, `mswdo`, `mho`, `mdrrmo`, `peso`), acronym pills, department head names (only if verified from official LGU directory), room/building locations, verified trunklines/hotlines, and `View Services →` links to `../service-details/<office>.html`.
- **6.4 Complete Barangay Directory (`#barangays`):**
  - List every official PSA barangay (`<article class="brgy-dir-card" data-brgy-name="..." data-brgy-group="barangay|poblacion" data-brgy-letter="...">`).
  - Include verified **PSA 2020 Population** inside `<p class="brgy-pop"><i class="bi bi-people-fill" aria-hidden="true"></i> Pop. X,XXX (PSA 2020)</p>`.
  - Include verified **Punong Barangay** names sourced from `https://dilg.gov.ph/barangay-officials-directory` (leave as `"Directory verification in progress"` or link to DILG portal if unverified — never fabricate names).
  - Verify each card's Google Maps query link (`Barangay <Name>, <Municipality>, <Province>`).
- **6.5 Directory Correction Form (`#feedback-form`):**
  - Ensure `.js-feedback-form` includes the 1-click SHA-256 PoW robot widget (`#fb-robot-check-gov`, `.fb-robot-label`) and hidden `_honey` honeypot, powered by `assets/js/feedback-form.js` + `assets/js/human-check.js`.

---

## Phase 7 — Services Hub, Interactive Calculators & 22 Service-Detail Pages

**Goal:** Give citizens step-by-step Citizen's Charter requirements, statutory tax/benefit estimators, downloadable forms, and emergency preparedness guides.  
**Suggested Commits:**
- `feat(services): localize service finder wizard and 10 category pages`
- `feat(calculators): configure business tax, RPT/Cedula, benefits, emergency, and forms hubs`
- `feat(service-details): localize all 22 municipal office and procedure pages`

### 7.1 Services Hub & "What Do I Need?" Wizard (`services/index.html`)
- **Files:** `services/index.html`, `assets/js/service-wizard.js`, `data/services.json`, `assets/js/services-validator.js`.
- Update the 7 citizen goal pathways in `service-wizard.js` (e.g., Civil Registry/Certificates, Business Permit, Real Property Tax/Land, Social Welfare/Financial Aid, Emergency/Public Safety, Building/Engineering Permits, Agriculture/Livelihood) to point directly to the municipality's hall building, office acronyms, checklists, and calculators.
- Keep `data/services.json` strictly aligned to `{ id, title, category, department, requirements[], fees[], processingTime, url }`.

### 7.2 Ten Service Category Pages (`services/*.html`)
Update municipal name, province, official online portal URL (e.g., `<lgu>.gov.ph`), trunkline phone, and local market/facility names in:
1. `services/certificates.html` (Birth, Marriage, Death, CENOMAR / PSA & LCRO guidance)
2. `services/business.html` (New & Renewal Business Permits, BPLO, DTI/SEC/BIR prerequisites)
3. `services/tax-payments.html` (Real Property Tax, Community Tax Certificate / Cedula, MTO — link to `rpt-estimator.html` and `business-tax-estimator.html`)
4. `services/social-services.html` (MSWDO, AICS, Senior/PWD/Solo Parent IDs — link to `benefits-guide.html`)
5. `services/health.html` (Rural Health Unit / Municipal Health Office, PhilHealth Konsulta, immunizations)
6. `services/agriculture.html` (MAO, RSBSA registration, seed/fertilizer subsidies, livestock)
7. `services/infrastructure.html` (MEO, Building/Occupancy/Fencing Permits, MPDO Zoning Clearance)
8. `services/education.html` (Municipal Scholarship programs, DepEd district coordination, ALS)
9. `services/public-safety.html` (PNP, BFP, MDRRMO, verified local electric & water utilities — remove any leftover Solano/NUVELCO/Nueva Vizcaya numbers; link to `emergency-guide.html`)
10. `services/environment.html` (MENRO, solid waste collection, tree-cutting/environmental clearances)

### 7.3 Five Interactive Citizen Utility Hubs & Statutory Calculators
1. **Business Tax Estimator (`services/business-tax-estimator.html`, `assets/js/business-tax-estimator.js`):**
   - Verify local business tax brackets against the municipality's Revenue Code (or label clearly as RA 7160 statutory reference estimate if local Revenue Code schedule is pending).
2. **Real Property Tax (Amilyar) & Cedula Estimator (`services/rpt-estimator.html`, `assets/js/rpt-estimator.js`):**
   - Dual-tab RA 7160 statutory calculator (Sec. 218 assessment levels, Sec. 233(a) 1% Basic RPT + Sec. 235 1% SEF, Sec. 250–251 quarterly/prompt-payment discount; Sec. 157 Individual & Sec. 158 Corporate Cedula). Update MTO payment location copy.
3. **Senior Citizen, PWD & Solo Parent Benefits Guide & Calculator (`services/benefits-guide.html`, `assets/js/benefits-calculator.js`):**
   - RA 9994 / RA 10754 statutory 20% discount + 12% VAT-exemption calculator (including BIR RR 7-2010 group dining split) + RA 11861 Solo Parent benefits linked to local MSWDO and RHU.
4. **Typhoon, Flood & Emergency Preparedness Hub (`services/emergency-guide.html`, `assets/js/emergency-guide.js`, `assets/js/windy-radar.js`):**
   - Replace local river basin / flood-prone barangay hazard notes (e.g., Agno River / Tarlac River).
   - Replace all 24/7 dispatch cards with verified local MDRRMO, PNP, BFP, RHU/Hospital, Electric Coop, and Water District `tel:` numbers.
   - Center the Windy Typhoon Radar embed on the municipality's `lat`/`lon` (`Wind`, `Rain`, `Clouds`, `Pressure`, `Temp` toggles).
   - Retain DOST-PAGASA Wind Signals (#1–#5), Rainfall Warning tabs, PAGASA/NOAH/PHIVOLCS links, and `localStorage`-persisted 72-Hour Family Go-Bag checklist.
5. **Official Forms & National Portals Hub (`services/forms.html`, `assets/js/forms-hub.js`):**
   - Retain searchable directory of 15 verified national portals (PSAHelpline, PSA, DTI BNRS, BIR, BLGF, PhilHealth, Pag-IBIG, SSS, eFOI, COA, PhilGEPS) and localize LGU printable checklist links.

### 7.4 Twenty-Two Detailed Office & Procedure Pages (`service-details/*.html`)
- **Interactive Checklists & External Scripts:** `assets/js/service-checklist.js` + `assets/js/inline/service-details-*.js` (keep zero inline `<script>` / `onclick`).
- **Audit Every File for:** Municipal Hall name & street address, Province name, ZIP code, Municipal trunkline, Electric/Water provider, and Market/Slaughterhouse name:
  - **Civil Registry (5):** `birth-certificate.html`, `marriage-certificate.html`, `death-certificate.html`, `civil-registrar.html`, `municipal-civil-registrar.html`
  - **Business, Tax & Property (6):** `business-permits-licensing.html`, `property-declaration.html`, `municipal-assessor.html`, `municipal-treasurer.html`, `tricycle-franchising.html`, `seedo-public-market.html` / `seedo-slaughterhouse.html`
  - **Social & Admin Offices (6):** `mswdo.html`, `mswdo-services.html`, `general-services.html`, `municipal-general-services.html`, `human-resource-management.html`, `municipal-accounting.html`
  - **Planning, Budget, Engineering & Agriculture (4):** `municipal-budget.html`, `municipal-planning.html`, `municipal-engineering.html`, `municipal-agriculture.html`

---

## Phase 8 — Budget & Fiscal Transparency (`budget/index.html`)

**Goal:** Publish verified municipal fiscal appropriations, statutory funds, procurement links, DPWH district projects, and COA audit reports.  
**Suggested Commit:** `feat(budget): add verified LGU fiscal transparency, statutory funds, and DPWH district map`

- **Files:** `budget/index.html`, `data/fiscal_transparency.json`, `data/dpwh-projects.json`, `assets/js/transparency-2025.js`, `assets/js/dpwh-projects.js`, `assets/js/sre-formatter.js`.
- **Anchored Sections (Required for the 6-link Transparency Navbar Dropdown):**
  1. `#ari-dependencies` — **ARI (NTA) and Dependencies** (BLGF SRE portal link + verified NTA share if published)
  2. `#receipts-expenditures` — **Receipts and Expenditures** (verified annual/supplemental budgets backed by Sangguniang Panlalawigan review resolutions; zero fabricated chart arrays)
  3. `#drrm-funds` — **DRRM Funds** (statutory 5% LDRRMF summary & utilization links)
  4. `#sef-funds` — **Special Education Funds** (1% SEF statutory overview & School Board links)
  5. `#procurement` — **Procurement** (PhilGEPS & LGU BAC Invitation to Bid / Award Notices links)
  6. `#dpwh-projects` — **DPWH Projects** (District Engineering Office number, verified project corridors on Leaflet map, Flood Control / Buildings / Roadways filter pills)
- **COA Reports Section:** Link to official COA Annual Audit Reports for the Municipality, Local Water District, and Barangays.

---

## Phase 9 — Municipal Statistics (`statistics/index.html`)

**Goal:** Publish verified PSA 2020 demographic profiles, municipal KPIs, and direct official statistical portal links with zero synthetic charts.  
**Suggested Commit:** `feat(statistics): add verified PSA 2020 demographics and official statistical portal links`

- **Files:** `statistics/index.html`, `data/demographics.json`, `assets/js/statistics-new.js`.
- Replace `data/demographics.json` with the verified PSA 2020 barangay list and population breakdown.
- Update KPI cards (`Population`, `Barangays`, `Land Area`, `Income Class`, `Density`) with `tabular-nums` and link directly to **PSA PSGC**, **BLGF SRE**, and **DTI CMCI** official municipality pages.
- Remove any legacy Chart.js placeholder datasets that lack verified official JSON numbers.

---

## Phase 10 — Legislative Portal (`legislative/index.html`, `ordinance-framework.html`, `resolution-framework.html`)

**Goal:** Provide a searchable, filterable archive of verified Municipal Ordinances, Sangguniang Bayan / Panlalawigan Resolutions, and Municipal Executive Orders.  
**Suggested Commit:** `feat(legislative): add verified ordinances, resolutions, and executive orders`

- **Files:** `legislative/index.html`, `legislative/ordinance-framework.html`, `legislative/resolution-framework.html`, `data/ordinances.json`, `data/resolutions.json`, `data/executive-orders.json`, `assets/js/ordinances.js`, `assets/js/resolutions.js`, `assets/js/executive-orders.js`, `assets/js/inline/legislative-index.js`.
- Populate verified **Municipal Ordinances**, **Sangguniang Bayan / Panlalawigan Resolutions**, and **Executive Orders** using consistent fields (`number`, `series`, `title`, `dateApproved`, `category`, `summary`, `source`, `pdfUrl`).
- Keep `#executive-orders` section active and filterable on `legislative/index.html`, and localize ordinance/resolution framework guides.

---

## Phase 11 — Tourism Directory, Place Detail Pages, Heritage Quiz & News Portal

**Goal:** Showcase verified local destinations, delicacies/cottage products, civic heritage, and official municipal news.  
**Suggested Commits:**
- `feat(tourism): add verified destinations, delicacies, and place detail pages`
- `feat(quiz): add 10-question verified municipal heritage quiz`
- `feat(news): configure news hub, Google News RSS sync, and local news editor`

### 11.1 Tourism Directory & Separate Place Detail Pages (`tourism/index.html`, `tourism/place.html`)
- **Files:** `data/tourism.json`, `assets/js/tourism.js`, `assets/js/tourism-place.js`.
- **Categories (`categories[]` in `data/tourism.json`):**
  - `resorts` (Resorts & Eco-Parks), `dining` (Cafes & Dining), `lodging` (Hotels & Lodging), `heritage` (Cultural & Heritage Sites), `commercial` (Commercial & Retail Hubs), `activities` (Activities & Recreation), and `products` (**Delicacies & Local Products** — OTOP food, produce, and local crafts).
- **Place Entry Schema (`places[]`):**
  `{ id, name, category, categoryLabel, barangay, description, details, highlights[], gettingThere, source, image, mapsUrl }`
- Store verified destination photos in `assets/images/landmarks/<slug>.jpg` (`../assets/images/landmarks/<slug>.jpg` in `data/tourism.json`).
- Verify every directory card links to `place.html?id=<slug>` and renders full background, highlights checklist, getting-there guide, Google Maps link, and up to 3 related spots.

### 11.2 Municipal Heritage Quiz (`quiz/index.html`, `assets/js/heritage-quiz.js`)
- Author **10 verified multiple-choice questions** covering founding history, PSA 2020 demographics, local landmarks, OTOP delicacies, geography, and civic heritage.
- Include an official source attribution line on every answer explanation and retain `localStorage` personal-best score tracking.

### 11.3 News Portal & Local Curation (`news/index.html`, `admin/news-editor.html`)
- **Files:** `data/news.json`, `data/news-headlines.json`, `assets/js/news.js`, `assets/js/news-headlines.js`, `assets/js/fb-feed.js`, `scripts/sync-<slug>-news.js`, `scripts/sync-facebook.js`.
- Render **12 verified Google News headlines** on `news/index.html` alongside official LGU announcements (`data/news.json`) and the official LGU Facebook Page embed.
- Keep `admin/news-editor.html` local-only (never expose credentials or server write endpoints in static hosting) for drafting XSS-safe `data/news.json` entries.

---

## Phase 12 — Contact, FAQ, Legal, Accessibility, Sitemap & Error Pages

**Goal:** Complete all citizen feedback channels, legal notices, accessibility statements, and offline/error fallbacks.  
**Suggested Commit:** `feat(pages): localize contact form, FAQ, legal, accessibility, sitemap, and error pages`

- [ ] **Contact & Feedback (`contact/index.html`, `assets/js/feedback-form.js`):**
  - Update Municipal Hall address, trunkline, office hours, official contact email, and `CONFIG.TARGET_EMAIL` / `CONFIG.ENDPOINT` in `assets/js/feedback-form.js`.
  - Verify the 1-click SHA-256 PoW anti-bot widget (`#fb-robot-check` / `.fb-robot-label`), `_honey` honeypot, `>= 1000ms` dwell check, and Highlight-to-Report query/session prefill (`?reportText=...`).
  - Optional: Add `<meta name="cf-turnstile-sitekey" content="<SITEKEY>" />` to automatically upgrade to Cloudflare Turnstile.
- [ ] **FAQ (`faq/index.html`, `assets/js/inline/faq-toggle.js`):**
  - Localize municipal FAQs (office hours, permits, RPT deadlines, emergency numbers, open-source volunteer disclaimer) and keep accordion clicks wired in `assets/js/inline/faq-toggle.js` (zero inline `onclick`).
- [ ] **Accessibility, Privacy, Terms & Sitemap (`accessibility/index.html`, `privacy/index.html`, `terms/index.html`, `sitemap/index.html`):**
  - Update municipality name, domain (`better<slug>.org`), contact email, and full HTML sitemap hierarchy linking every active page.
- [ ] **Error & Offline Pages (`403.html`, `404.html`, `500.html`, `offline.html`):**
  - Localize branding and home/search recovery links.
  - Update `offline.html` with **6 verified one-tap `tel:` emergency & utility hotline cards** plus `911` for typhoon/blackout resilience.

---

## Phase 13 — Cross-Site Sync, i18n, Security, Search Index & Final QA

**Goal:** Guarantee zero broken links, zero leftover template strings, strict CSP compliance, and clean desktop/mobile rendering across the entire portal.  
**Suggested Commit:** `chore(release): sync nav/search/i18n across all subpages, bump SW, and pass full-portal QA`

### 13.1 Global Chrome & Navigation Parity
- Sync across **every** HTML page (`/` and all subdirectories):
  - Single-row emergency hotline carousel (`.hotline-carousel-viewport` / `.hotline-track`)
  - 6-link **Transparency** dropdown menu (`budget/#ari-dependencies`, `#receipts-expenditures`, `#drrm-funds`, `#sef-funds`, `#procurement`, `#dpwh-projects`)
  - **Tourism** top-nav link (`/tourism/`)
  - Official LGU Facebook URL in footers and JSON-LD `sameAs`
  - `assets/css/ui-enhancements.css` `<link>` tag

### 13.2 Global Search (`assets/js/global-search.js`) & Trilingual i18n (`assets/js/translations.js`)
- Register all pages, barangays, services, calculators, ordinances, resolutions, executive orders, tourism categories, and heritage quiz in `assets/js/global-search.js` (`Ctrl+K`).
- **Verify Working `EN` + `FIL` + Local Dialect (`assets/js/translations.js`):**
  - **English (`EN`) & Filipino (`FIL`):** Mandatory on every municipality — test switching `EN ↔ FIL` across all pages (navbar, hero, stats, government cards, services, budget, legislative, tourism, contact, footer) to ensure natural Filipino phrasing with zero broken article pairs (`sa ang`, `ng ang`, `ang ang`, `sa sa`) and zero navbar wrapping.
  - **Local Regional Dialect (3rd Language Button):** Configure for the municipality's own spoken dialect — e.g., **Ilocano (`ILO`)** for Ilocano-speaking areas (verify zero Tagalog bleed words like `pamamagitan`/`lahat`/`anumang` and zero doubled articles `ti ti`/`iti ti`), or **Pangasinan (`PAG`)** / **Kapampangan (`PAM`)** where applicable.
  - Update municipality-specific hero titles, hotline labels, PDRRMO/electric coop names, and DPWH project labels in all 3 language dictionaries, and confirm zero leftover Solano/Rosales/NUVELCO strings.

### 13.3 Build, SEO, Service Worker & Automated Verification Commands
1. **Verify Static Build Staging (`scripts/vercel-build.js`):** Confirm `dirs` includes `about`, `accessibility`, `assets`, `budget`, `contact`, `data`, `faq`, `government`, `legislative`, `news`, `privacy`, `quiz`, `service-details`, `services`, `sitemap`, `statistics`, `terms`, `tourism`.
2. **Bump Service Worker (`sw.js`):** Increment `CACHE_VERSION` (e.g., `'v50'` → `'v51'`) and confirm `PRECACHE_URLS` includes `/assets/js/human-check.js`, `/assets/js/accessibility-bar.js`, and `/assets/js/service-checklist.js`.
3. **Sync Domain SEO & Sitemap:**
   ```powershell
   node scripts/sync-seo-domain.js https://better<slug>.org
   ```
4. **Leftover Template String Audit (PowerShell):**
   ```powershell
   git grep -n -i -E "solano|nuevavizcaya|nueva vizcaya|nuvelco|\(078\)" -- *.html */*.html assets/js/ data/
   ```
   *(If cloning from Rosales, also grep for `rosales|pangasinan|panelco|\(075\)` on Tarlac portals.)*
5. **Run Automated PR Quality & Security Gate:**
   ```powershell
   node scripts/verify-pr-gate.js
   ```
   *(Must report `PASSED` with `0` JSON/JS syntax errors, `0` secret patterns, `0` unsafe `target="_blank"` anchors, and valid `CNAME`.)*
6. **Desktop & Mobile Visual Smoke Test (`1280px` & `375px`):**
   - Check `/`, `/about/`, `/government/`, `/services/`, `/budget/`, `/legislative/`, `/tourism/`, `/tourism/place.html?id=<first-id>`, `/quiz/`, `/news/`, and `/contact/`.
   - Confirm `0` console/page errors, `0` broken images, and `0px` horizontal overflow at `375px` mobile width.
7. **Optional Knowledge Graph Index:** Run `graphify` locally after full rollout to generate `graphify-out/` for low-token maintenance in future sessions.
