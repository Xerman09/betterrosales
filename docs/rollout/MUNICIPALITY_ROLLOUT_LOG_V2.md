# Municipality Rollout Task Log — V2 (Concurrent Multi-LGU Tracker)

Fresh rollout & replication list starting **December 9, 2026** (post-`df7cdd7`). Use this file to keep **all active Pangasinan and Tarlac portals** concurrent as new features, fixes, and weekly updates land.

*(Previous baseline commits up to `df7cdd7` are archived in [MUNICIPALITY_ROLLOUT_LOG.md](./MUNICIPALITY_ROLLOUT_LOG.md).)*

---

## Active Portals Sync Matrix

| Province | Portal / LGU | Production Domain | Baseline Synced | Notes |
| :--- | :--- | :--- | :---: | :--- |
| Pangasinan | **Rosales** *(Source Template)* | `https://betterrosales.org` | [x] | Up to date at `df7cdd7` |
| Pangasinan | **Villasis** | `https://bettervillasis.org` | [ ] | Sync new V2 entries below |
| Pangasinan | **Sto. Tomas** | `https://betterstotomas.org` | [ ] | Sync new V2 entries below |
| Tarlac | **Tarlac Province** | `https://bettertarlac.org` | [ ] | Sync new V2 entries below |
| Tarlac | **18 Tarlac Municipalities** *(Anao, Bamban, Camiling, Capas, Concepcion, Gerona, La Paz, Mayantoc, Moncada, Paniqui, Pura, Ramos, San Clemente, San Jose, San Manuel, Santa Ignacia, Tarlac City, Victoria)* | `better<lgu>.org` | [ ] | Sync per-LGU data & branding |

---

## Pre-Sync Baseline Checklist (Verify Once per LGU Repo)

1. **Security & Branch Protection:** `.github/CODEOWNERS`, `.github/workflows/pr-quality-gate.yml`, `scripts/verify-pr-gate.js`, and `vercel.json` CSP/HSTS/COOP headers.
2. **Core Portal Modules:** `/about/`, `/quiz/`, `/tourism/`, `/tourism/place.html`, 6-item **Transparency** dropdown, `37`/barangay interactive map, GIS directory, Windy radar, and `sw.js` (`v40+`).
3. **Domain & Social Previews:** `CNAME` matches `scripts/sync-seo-domain.js https://<domain>` (`og:url`, `og:image`, `sitemap.xml`, `robots.txt`).

---

## Concurrent Feature, Fix & Weekly Update Log (V2)

| Commit | Summary | What Was Added / Changed | What to Update for Other Municipalities |
| :--- | :--- | :--- | :--- |
| *Pending next commit* | `feat(barangay): add PSA 2020 population per barangay to map & directory` | Added verified PSA 2020 Census populations (`37` barangays, sum `66,711`) to `data/rosales-barangays-map.json`, `assets/js/barangay-explorer.js`, `government/index.html` (`.brgy-pop`), `assets/css/ui-enhancements.css`, and bumped `sw.js` to `v41`. | Populate `population2020` in `data/<lgu>-barangays-map.json` and `.brgy-pop` in `government/index.html` using verified PSA 2020 Census counts per barangay. |
| *Local commit* | `fix(advisory): restrict top banner to critical alerts only` | Updated `assets/js/advisory-banner.js` (`cache: 'no-store'`) to show only `critical: true` or `critical`/`danger`/`alert` items and bumped `sw.js` to `v42`. | Keep non-critical routine monitoring hidden (`critical: false` / `level: "info"`). |
| *Local commit* | `fix(content): replace Nueva Vizcaya with Pangasinan in service-details` | Fixed leftover `Rosales, Nueva Vizcaya` office addresses to `Rosales, Pangasinan` in `service-details/business-permits-licensing.html` and `service-details/municipal-civil-registrar.html`. | Audit `service-details/*.html` for the target province name. |
| *Local commit* | `fix(content): update electricity provider from NUVELCO to PANELCO III` | Replaced `Provider: NUVELCO` with `Provider: PANELCO III` in `service-details/municipal-general-services.html`. | Update utility provider to the target municipality's electric cooperative (e.g., PANELCO III / TARELCO I/II). |
| *Local commit* | `fix(i18n): replace leftover NUVELCO and N. Vizcaya values in translations.js` | Updated `24` EN/FIL/ILO translation values in `assets/js/translations.js` from `NUVELCO Rosales` / `PDRRMO N. Vizcaya` to `PANELCO III Rosales` / `PDRRMO Pangasinan 0918 934 5754`. | Audit `assets/js/translations.js` values for the target province's PDRRMO and electric coop. |
| *Local commit* | `fix(data): correct 37 Rosales barangay names in demographics.json` | Replaced misspelled/non-Rosales barangay entries (`InMando`, `Libas`, `Lobong`, `Luna`, `Rabon`, `Santa Maria`) in `data/demographics.json` with the verified 37 PSA Rosales barangays. | Verify `data/demographics.json` barangay list against official PSA roster. |
| *Local commit* | `fix(news): correct headline spelling typo and bump SW to v43` | Fixed `"centerpience"` → `"centerpiece"` in `data/news-headlines.json` and bumped `sw.js` to `v43`. | No per-municipality changes needed. |
| *Local commit* | `fix(i18n): correct Ilocano spelling for Kinalawag, Salun-at, and Munisipalidad` | Fixed `Kinasiluag` → `Kinalawag` (`4`), `Salun-ken` → `Salun-at` (`5`), and `Munisipyor` → `Munisipalidad` (`1`) in `assets/js/translations.js`. | Applies automatically across all BetterGov portals with Ilocano support. |
| *Local commit* | `fix(i18n): fix Ilocano doubled articles and broken hybrid sentences` | Collapsed `ti ti` / `iti ti` / `iti iti` and rewrote 8 broken FAQ/Terms/Legislative/Budget sentences into natural Ilocano in `assets/js/translations.js`. | Applies automatically across all BetterGov portals with Ilocano support. |
| *Local commit* | `fix(i18n): replace Tagalog bleed words in Ilocano translations` | Replaced `pamamagitan`, `lahat`, `anumang`, `kanilang`, and `iyong` across the `ilo` block of `assets/js/translations.js` with proper Ilocano equivalents. | Applies automatically across all BetterGov portals with Ilocano support. |
| *Local commit* | `fix(i18n): fix broken Filipino article pairs in translations.js` | Collapsed `sa ang`, `ng ang`, `ang ang`, and `sa sa` across the `fil` block of `assets/js/translations.js`. | Applies automatically across all BetterGov portals with Filipino support. |
| *Local commit* | `fix(i18n): polish Filipino Taglish paragraphs and bump SW to v44` | Rewrote broken machine-translated Filipino paragraphs (`mbudget-*`, `terms-*`, `na maaari` → `na may`) in `assets/js/translations.js` and bumped `sw.js` to `v44`. | Applies automatically across all BetterGov portals with Filipino support. |
| *Local commit* | `fix(hero): improve visibility and framing of Presidencia backdrop photo` | Updated `.hero-landmark-bg` in `assets/css/ui-enhancements.css` (`opacity: 0.42`, `background-position: center 78%`, removed `grayscale` + `mix-blend-mode: luminosity`) and bumped `sw.js` to `v45`. | Adjust `background-position` in `.hero-landmark-bg` to frame the target municipality's hero landmark photo. |
| *Local commit* | `fix(security): externalize all remaining public inline scripts and onclick handlers` | Extracted all `19` remaining public inline `<script>` blocks and inline `onclick` attributes (`offline.html`, `service-details/*.html`, `government/`, `legislative/`, `index.html`) into `assets/js/inline/*.js`. | Applies automatically across all BetterGov portals. |
| *Local commit* | `fix(security): remove unsafe-inline from CSP script-src and extract FAQ onclick` | Dropped `'unsafe-inline'` from `script-src` in `vercel.json` & `react-app/vercel.json`, extracted `.faq-question` toggles into `assets/js/inline/faq-toggle.js`, and bumped `sw.js` to `v46`. | Applies automatically across all Vercel-hosted BetterGov portals. |
| *Local commit* | `fix(home): remove duplicate orphaned Explore by Barangay section` | Removed duplicate `.bexp-section` (`id="explore-by-barangay"`) in `index.html` that rendered an empty placeholder box below the live 37-barangay SVG map (`sw.js` `v47`). | Ensure only one `#explore-by-barangay` section exists in `index.html`. |
| *Local commit* | `feat(ui): polish DPWH Infrastructure and COA Reports transparency panels` | Upgraded `.dpwh-info-col`, `.td-pill` (`8px`), `.dpwh-proj-item` (left accent + hover lift), `.dpwh-cat-footnotes`, `.coa-accordion`, `.coa-link` CTA buttons, and `.coa-cov-item` top-accented KPI cards in `assets/css/ui-enhancements.css` (`sw.js` `v48`). | Applies automatically across all BetterGov portals. |
| *Pending next commit* | `chore(graphify): build persistent knowledge graph for token optimization` | Generated `graphify-out/` (`GRAPH_REPORT.md`, `graph.json`, `graph.html`, `manifest.json`, `cost.json`, `cache/`) covering `1,011` nodes, `1,478` edges, and `121` curated communities (`154` AST code files + `30` semantic doc/HTML files). | Run `graphify` or `graphify update` locally in each municipality repo after major structural edits to generate its persistent `graphify-out/` index. |
| *Local commit* | `feat(tourism): add Casa Amarillo photo and updated venue profile` | Added `assets/images/landmarks/casa-amarillo.jpg` and updated `amarillo-garden-resort` (`Casa Amarillo`) in `data/tourism.json`. | Add local resort/venue photos to `assets/images/landmarks/` and set `"image"` in `data/tourism.json`. |
| *Local commit* | `feat(tourism): add Sirmata Eco Farm & Nature Park photo` | Added `assets/images/landmarks/sirmata-eco-farm.jpg` and linked it to `sirmata-eco-farm` in `data/tourism.json`. | Set `"image"` for eco-farm destinations in `data/tourism.json`. |
| *Local commit* | `feat(barangay): add Carmay East Barangay Hall photo to explorer map` | Added `assets/images/landmarks/carmay-east.jpg` and set `carmay-east` `"image"` in `data/rosales-barangays-map.json`. | Add barangay hall/landmark photos to `assets/images/landmarks/` and link via `"image"` in `data/<lgu>-barangays-map.json`. |
| *Local commit* | `feat(barangay): add San Bartolome Elementary School photo and destination banner support` | Added `assets/images/landmarks/san-bartolome-elementary-school.jpg`, linked `san-bartolome` & `gis-114` in `data/rosales-barangays-map.json`, and updated `assets/js/barangay-explorer.js` to switch banner photos per selected destination. | Sync `assets/js/barangay-explorer.js` and link destination-specific photos in `data/<lgu>-barangays-map.json`. |
| *Local commit* | `feat(barangay): add Guiling-Coliling school photo to explorer map` | Added `assets/images/landmarks/guiling-coliling-school.jpg` and linked `coliling` (`gis-68`) and `guiling` (`gis-76`) in `data/rosales-barangays-map.json`. | Link school campus photos to matching barangay/school destinations. |
| *Local commit* | `feat(barangay): add Guiling Iglesia ni Cristo photo to explorer map` | Added `assets/images/landmarks/guiling-iglesia-ni-cristo.jpg` and linked `guiling` & `gis-45` in `data/rosales-barangays-map.json`. | Link place-of-worship landmark photos to matching barangay destinations. |
| *Local commit* | `feat(barangay): add San Isidro Elementary School photo to explorer map` | Added `assets/images/landmarks/san-isidro-elementary-school.jpg` and linked `san-isidro` & `gis-82` in `data/rosales-barangays-map.json`. | Link elementary school photos in `data/<lgu>-barangays-map.json`. |
| *Local commit* | `feat(barangay): add Pangaoan Integrated School photo and bump SW to v49` | Added `assets/images/landmarks/pangaoan-integrated-school.jpg`, updated `gis-66` name to `Pangaoan Integrated School` in `data/rosales-barangays-map.json` & `data/rosales-gis.json`, and bumped `sw.js` to `v49`. | Keep school names & photos synced across GIS and barangay explorer JSONs and bump `sw.js`. |
| *Local commit* | `fix(security): replace math gate with passive Web Crypto PoW and 1-click Turnstile-ready bot guard` | Upgraded `assets/js/human-check.js` and `assets/js/feedback-form.js` to use passive-first automation telemetry, `event.isTrusted` checks, Web Crypto SHA-256 Proof-of-Work, 1-click form verification (`contact/` + `government/`), optional Cloudflare Turnstile (`cf-turnstile-sitekey` meta + `vercel.json` CSP), and `sw.js` `v50`. | Sync `human-check.js`, `feedback-form.js`, `vercel.json` CSP, and `.fb-robot-label` across portals; optionally add `<meta name="cf-turnstile-sitekey" content="...">` for edge validation. |
