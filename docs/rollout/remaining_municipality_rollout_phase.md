# Remaining Municipality Rollout Phase Guide (Full Multi-Page Portal)

Companion phased checklist to [basic_municipality_rollout_phase.md](./basic_municipality_rollout_phase.md) (Phases 0–4: Homepage `index.html` only). Follow **Phases 5–10** below to roll out all remaining subpages, interactive calculators, transparency/legislative portals, tourism pages, legal/error pages, and full-portal QA after the basic homepage is live.

> **Core Rule (`AGENTS.md` #4):** Only publish real, verified public data (PSA Census 2020, DILG/COMELEC, DOF, BLGF, COA, MPDC, official LGU portals). Never invent placeholder statistics, contract amounts, phone numbers, emails, or portraits.

---

## Phase 5 — About Page & Full Government Directory

**Suggested Commit:** `feat(government): add about page, executive/SB directory, offices, and barangay roster`

- [ ] **About Page (`about/index.html`):**
  - Populate verified municipal profile stats (PSA 2020 population, barangays, land area, income class, founding date), geography, cultural/heritage highlights, historical timeline, landmark cards, and Heritage Quiz CTA.
- [ ] **Government & Officials Directory (`government/index.html`, `government/officials.html`, `data/officials.json`, `assets/js/officials.js`):**
  - Update **Executive Branch** (Mayor & Vice Mayor portrait cards with official LGU source).
  - Update **Sangguniang Bayan** 2-column horizontal cards (`01`–`10` seat numbers, role filter pills `All / Regular / Ex-Officio`, live search, circular portraits `assets/images/officials/sb-*.svg`, and `Legislation →` links).
  - Update **Municipal Department Offices** (agency-style emblems `assets/images/offices/*.svg`, heads of office, locations, verified trunklines/hotlines, and links to `service-details/*.html`).
  - Update **Complete Barangay Directory (`#barangays`)** with all official barangays, verified **PSA 2020 population (`.brgy-pop`)**, verified Punong Barangay names (DILG directory), alphabetical/group filters, and Google Maps links.
  - Wire the **Directory Correction Form (`#feedback-form`)** with the 1-click SHA-256 PoW anti-bot widget (`.fb-robot-label` + `_honey` honeypot).

---

## Phase 6 — Services Hub, Citizen Calculators & 22 Service-Detail Pages

**Suggested Commit:** `feat(services): add service finder wizard, citizen calculators, and LGU service details`

- [ ] **Services Directory & "What Do I Need?" Wizard (`services/index.html`, `assets/js/service-wizard.js`, `data/services.json`):**
  - Map citizen life-event goals to the target municipality's verified offices, checklists, and online portals.
- [ ] **10 Service Category Pages (`services/*.html`):**
  - Localize `certificates.html`, `business.html`, `tax-payments.html`, `social-services.html`, `health.html`, `agriculture.html`, `infrastructure.html`, `education.html`, `public-safety.html`, and `environment.html` (replace official LGU portal URL, trunkline, and local office/utility names).
- [ ] **5 Interactive Citizen Utility Hubs & Statutory Calculators:**
  - `services/business-tax-estimator.html` (`assets/js/business-tax-estimator.js`) — local business tax estimator.
  - `services/rpt-estimator.html` (`assets/js/rpt-estimator.js`) — RA 7160 Real Property Tax (Amilyar) & Cedula estimator.
  - `services/benefits-guide.html` (`assets/js/benefits-calculator.js`) — RA 9994 / RA 10754 / RA 11861 Senior, PWD & Solo Parent 20% discount + VAT-exemption calculator linked to local MSWDO & RHU.
  - `services/emergency-guide.html` (`assets/js/emergency-guide.js`, `assets/js/windy-radar.js`) — local river/hazard context, verified 24/7 dispatch cards, DOST-PAGASA Wind/Rainfall tabs, live Windy radar, and `localStorage`-persisted 72-Hour Family Go-Bag checklist.
  - `services/forms.html` (`assets/js/forms-hub.js`) — searchable directory of official Philippine national portals & LGU checklists.
- [ ] **22 Office & Procedure Detail Pages (`service-details/*.html`, `assets/js/service-checklist.js`, `assets/js/inline/service-details-*.js`):**
  - Localize municipal address, province name, electric/water utility provider, fees/Citizen's Charter steps, and office contacts across:
    `birth-certificate.html`, `marriage-certificate.html`, `death-certificate.html`, `civil-registrar.html`, `municipal-civil-registrar.html`, `business-permits-licensing.html`, `property-declaration.html`, `tricycle-franchising.html`, `seedo-public-market.html`, `seedo-slaughterhouse.html`, `mswdo.html`, `mswdo-services.html`, `municipal-accounting.html`, `municipal-agriculture.html`, `municipal-assessor.html`, `municipal-budget.html`, `municipal-engineering.html`, `municipal-general-services.html`, `general-services.html`, `human-resource-management.html`, `municipal-planning.html`, and `municipal-treasurer.html`.

---

## Phase 7 — Budget Transparency, Statistics & Legislative Portals

**Suggested Commit:** `feat(transparency): add budget, statistics, ordinances, resolutions, and executive orders`

- [ ] **Budget & Fiscal Transparency (`budget/index.html`, `data/fiscal_transparency.json`, `data/dpwh-projects.json`, `assets/js/transparency-2025.js`, `assets/js/dpwh-projects.js`, `assets/js/sre-formatter.js`):**
  - Replace annual/supplemental budget figures with verified provincial/SB budget resolutions and BLGF SRE portal links.
  - Update anchored sections (`ARI and Dependencies`, `Receipts and Expenditures`, `DRRM Funds`, `Special Education Funds`, `Procurement`, `DPWH Projects`) matching the 6-link **Transparency** navbar dropdown.
- [ ] **Municipal Statistics (`statistics/index.html`, `data/demographics.json`, `assets/js/statistics-new.js`):**
  - Populate verified PSA 2020 barangay roster & demographics, DILG/DOF/MPDC KPIs, and direct PSA/BLGF/DTI CMCI portal links (zero dummy Chart.js arrays).
- [ ] **Legislative Portal (`legislative/index.html`, `legislative/ordinance-framework.html`, `legislative/resolution-framework.html`, `data/ordinances.json`, `data/resolutions.json`, `data/executive-orders.json`, `assets/js/ordinances.js`, `assets/js/resolutions.js`, `assets/js/executive-orders.js`):**
  - Add verified Municipal Ordinances, Sangguniang Bayan / Sangguniang Panlalawigan Resolutions, and Municipal Executive Orders.

---

## Phase 8 — Tourism Directory, Place Detail Pages, Heritage Quiz & News Portal

**Suggested Commit:** `feat(tourism): add tourism directory, place detail pages, heritage quiz, and news hub`

- [ ] **Tourism Directory & Detail Pages (`tourism/index.html`, `tourism/place.html`, `data/tourism.json`, `assets/js/tourism.js`, `assets/js/tourism-place.js`):**
  - Populate verified municipal tourist spots, resorts/eco-parks, dining, lodging, heritage sites, commercial hubs, activities, and **Delicacies & Local Products (`products`)**.
  - Add verified photos in `assets/images/landmarks/` and ensure every card links cleanly to `/tourism/place.html?id=<slug>` with getting-there guide, highlights, Google Maps URL, and related spots.
- [ ] **Municipal Heritage Quiz (`quiz/index.html`, `assets/js/heritage-quiz.js`):**
  - Author 10 verified trivia questions grounded in municipal history, PSA census figures, landmarks, and local culture with source attributions and `localStorage` best-score tracking.
- [ ] **News Portal & Curation Tools (`news/index.html`, `data/news.json`, `data/news-headlines.json`, `assets/js/news.js`, `assets/js/news-headlines.js`, `admin/news-editor.html`, `scripts/sync-facebook.js`):**
  - Display 12 verified Google News headlines + official LGU announcements + official LGU Facebook Page feed.

---

## Phase 9 — Contact, FAQ, Legal, Accessibility, Sitemap & Error Pages

**Suggested Commit:** `feat(pages): localize contact, FAQ, legal, accessibility, sitemap, and error pages`

- [ ] **Contact & Citizen Reporting (`contact/index.html`, `assets/js/feedback-form.js`):**
  - Update Municipal Hall address, trunkline, official emails, FormSubmit target email, and confirm the 1-click SHA-256 PoW / Turnstile-ready robot guard (`.fb-robot-label`, `_honey`, dwell guard) and Highlight-to-Report prefill work end-to-end.
- [ ] **FAQ (`faq/index.html`, `assets/js/inline/faq-toggle.js`):**
  - Localize municipal FAQs and keep accordion toggles externalized (no inline `onclick`).
- [ ] **Legal, Accessibility & Navigation (`accessibility/index.html`, `privacy/index.html`, `terms/index.html`, `sitemap/index.html`):**
  - Update municipality name, domain, contact email, and full HTML sitemap links.
- [ ] **Error & Offline Pages (`403.html`, `404.html`, `500.html`, `offline.html`):**
  - Localize branding, links, and the 6 one-tap emergency `tel:` hotline cards in `offline.html`.

---

## Phase 10 — Full-Portal Sync, i18n, Security, Search & Release QA

**Suggested Commit:** `chore(release): sync nav/search/i18n across all subpages and pass full-portal QA`

- [ ] **Global Chrome Sync Across All Subpages:** Ensure every HTML page shares the updated single-row emergency hotline carousel, 6-link **Transparency** dropdown, **Tourism** navbar link, `ui-enhancements.css`, and official LGU Facebook footer link.
- [ ] **Global Search Index (`assets/js/global-search.js`):** Register all subpages, barangays, services, calculators, ordinances, resolutions, EOs, and tourism entries in `Ctrl+K` search.
- [ ] **Trilingual Localization Audit (`assets/js/translations.js`):** Verify English, Filipino, and Ilocano (or target regional language) coverage with zero leftover Rosales/Solano/Nueva Vizcaya/NUVELCO strings or machine-translation defects.
- [ ] **Strict CSP & Static Build (`vercel.json`, `scripts/vercel-build.js`, `sw.js`):**
  - Confirm zero inline `<script>` blocks or `onclick` attributes across all public HTML pages (externalized in `assets/js/inline/*.js`).
  - Verify `scripts/vercel-build.js` includes all directories (`about`, `tourism`, `quiz`, `services`, `service-details`, `government`, `budget`, `legislative`, `news`, `statistics`, `contact`, `faq`, `accessibility`, `privacy`, `terms`, `sitemap`).
  - Bump `CACHE_VERSION` in `sw.js` and run `node scripts/sync-seo-domain.js https://better<slug>.org`.
- [ ] **Final Verification Gate:**
  - Run `node scripts/verify-pr-gate.js` (`0` JSON/JS syntax errors, `0` secret leaks, `0` unsafe `target="_blank"`, `CNAME` verified).
  - Smoke-test key routes (`/`, `/about/`, `/government/`, `/services/`, `/budget/`, `/legislative/`, `/tourism/`, `/contact/`) at `1280px` desktop and `375px` mobile (`0` console/page errors, `0` horizontal overflow).
