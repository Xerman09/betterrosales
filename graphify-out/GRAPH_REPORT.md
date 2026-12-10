# Graph Report - betterrosales  (2026-12-10)

## Corpus Check
- Large corpus: 308 files · ~900,998 words. Semantic extraction will be expensive (many Claude tokens). Consider running on a subfolder.

## Summary
- 1011 nodes · 1478 edges · 121 communities (73 shown, 48 thin omitted)
- Extraction: 90% EXTRACTED · 10% INFERRED · 0% AMBIGUOUS · INFERRED: 155 edges (avg confidence: 0.86)
- Token cost: 0 input · 0 output

## Community Hubs (Navigation)
- Facebook Sync CI Workflow
- Barangay GIS Explorer Module
- i18n Translation Upgrade Tool
- Trilingual Engine & Analytics
- Page & Directory Search
- Root Package Dependencies
- Weather Map & Windy Radar
- PR Quality Gate CI
- Facebook Post Sync Script
- Lighthouse Audit Workflow
- Playwright E2E Test Suite
- Root Build & Version Scripts
- React App Dependencies
- React TypeScript Config
- Popup Visual Playwright Helper
- DPWH Infrastructure Map Module
- Rosales Emblem SVG Generator
- SEO Domain Sync Script
- Facebook Page Feed Widget
- Citizen Feedback & Contact Form
- Fiscal Transparency 2025 Charts
- Rosales Migration & Dev Server
- React App Root & PWA Shell
- Services Validator & News Sync
- Missing i18n Key Scanners
- Ilocano Translation Pass 3B
- PR Quality & Security Gate
- Real-Time Civic Info Bar
- Core Navigation & Popovers
- Budget Transparency v2 Charts
- HTML Validation & Next Config
- Remaining Translations Script
- Next.js App Router Pages
- Ilocano Translation Pass 3
- Civic Standards & Data Policy
- Global Ctrl+K Search Modal
- Verified News Headlines Feed
- About Rosales & Town History
- GIS Explorer Map Helpers
- Official Municipal News Loader
- Citizen Volunteer Prompt Modal
- Build & Version Bump Tools
- React Vercel Hosting Config
- Static Vercel Hosting Config
- Executive Orders & Legislative Hub
- Rosales Heritage Quiz Engine
- Sangguniang Bayan Resolutions
- Citizen Service Finder Wizard
- Legacy Transparency Bar Charts
- Contributor & Migration Guides
- React Language Context Provider
- Static Dist Copy Bundler
- Ilocano Translation Pass 2
- Ilocano Translation Pass 3C
- Accessibility Contrast & Font Bar
- Emergency Preparedness Guide
- Municipal Ordinances Directory
- Dependabot Update Schedule
- Ilocano Translation Pass 3D
- Vercel Static Staging Builder
- Civic & Weather Advisory Banner
- Human Verification Security Gate
- Tourism Directory & Delicacies
- Tourist Place Detail Pages
- React Header Navigation Component
- Static Site Service Worker
- Business Tax Calculator
- Real Property Tax Estimator
- React App Service Worker
- BetterGov Mission & Calculators
- Kapwa Design & Voronoi Map
- Municipal Statistics Animator
- Civic News & Reporting Flow
- CSP Security & Rollout Checks
- NPM Dependency Security Overrides
- React App NPM Scripts
- React Emergency Hotline Marquee
- DotLottie TypeScript Declarations
- Quiz Translation Key Injector
- Social Benefits Calculator
- Downloadable Municipal Forms Hub
- Assessor Service Page Script
- Municipal Officials Card Renderer
- Citizen Service Document Checklist
- DPWH Project Map Initializer
- Lossless Trilingual DOM Engine
- Clean URLs & SW Cache Pipeline
- News Schema & Local Editor
- Dual-Stack Release Architecture
- LGU Data ETL & Sync Schedule
- cPanel Deployment Packager
- babel.configon
- React + TypeScript Feature Parit
- Human-in-the-Loop LGU Synchroniz
- version.sh
- Original Civic Geometric Emblem 
- Dual-Version Contribution & PR W
- Meta Page Access Token & Dormant
- Pre-Deployment Verification & Si
- Static HTML to React App Router 
- Four-Phase Static-to-React Trans
- Playwright Headless Edge E2E Ver
- Clean URLs & Apache Production D
- BetterRosales.org Security Polic
- Responsible Vulnerability Disclo

## God Nodes (most connected - your core abstractions)
1. `Home Page (index.html)` - 52 edges
2. `Government Structure & Officials Page (government/index.html)` - 23 edges
3. `scripts` - 19 edges
4. `Portal Sitemap Page (sitemap/index.html)` - 18 edges
5. `Municipal Statistics & Data Page (statistics/index.html)` - 17 edges
6. `compilerOptions` - 16 edges
7. `Municipal Services Directory Page (services/index.html)` - 16 edges
8. `PWA Web App Manifest (/manifest.webmanifest)` - 15 edges
9. `Legislative Documents Page (legislative/index.html)` - 15 edges
10. `Google Analytics gtag.js (G-8777S9SP9X)` - 14 edges

## Surprising Connections (you probably didn't know these)
- `HTML5, CSS, Vanilla JS & WCAG 2.1 Guidelines` --semantically_similar_to--> `Kapwa Design Values & Low-Bandwidth WCAG 2.1 AA Compliance`  [INFERRED] [semantically similar]
  CONTRIBUTING.md → docs/rollout/ROLLOUT_STRATEGY.md
- `Kapwa Design Values & Low-Bandwidth WCAG 2.1 AA Compliance` --semantically_similar_to--> `Asymmetric Interactive Split Panels & Graceful Fallbacks`  [INFERRED] [semantically similar]
  docs/rollout/ROLLOUT_STRATEGY.md → .agents/skills/civic-ui-ux/SKILL.md
- `Rosales at a Glance Verified Municipal Profile & Quick Facts` --semantically_similar_to--> `About Rosales Profile & Mayors Historical Timeline (#about-rosales, #mayors-timeline)`  [INFERRED] [semantically similar]
  about/index.html → index.html
- `History of Rosales Timeline (1852 - Present)` --semantically_similar_to--> `Brief History of Rosales Section (.history-section)`  [INFERRED] [semantically similar]
  about/index.html → index.html
- `Report Incorrect or Missing Information Form (#feedback-form, .js-feedback-form, #fb-robot-check)` --semantically_similar_to--> `Government Directory Correction & Update Form (#feedback-form, .js-feedback-form)`  [INFERRED] [semantically similar]
  contact/index.html → government/index.html

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Home Page Geospatial & Weather Visualization Subsystem** — index, index_barangay_explorer, index_gis_directory, index_weather_map, assets_js_barangay_explorer, assets_js_gis_explorer, assets_js_weather_map, assets_js_windy_radar, index_cdn_leaflet [EXTRACTED 1.00]
- **Shared Online Civic Portal Shell (i18n, Info Bar, Main Nav, Version, Analytics)** — index, about_index, government_index, government_officials, budget_index, legislative_index, news_index, services_index, statistics_index, tourism_index, tourism_place, contact_index, faq_index, sitemap_index, assets_js_translations, assets_js_info_bar, assets_js_main, assets_js_version, assets_js_gtag_init [EXTRACTED 1.00]
- **Civic Data Verification & Anti-Fabrication Governance** — agents_verified_data_policy, docs_rollout_team_sync_monthly_data_schedule, docs_rollout_rollout_strategy_lgu_sync_protocol, changelog_transparency_dashboard [INFERRED 0.85]
- **Open-Source Multi-LGU Replication Framework** — docs_rollout_rollout_strategy_blueprint, docs_rollout_municipality_rollout_log_v2_sync_matrix, docs_migration_announcement_dual_license_open_lgu, readme_three_version_architecture [INFERRED 0.85]
- **Static Security Hardening & Offline PWA Resilience** — security_defense_in_depth_controls, changelog_strict_csp_security_hardening, readme_pwa_offline_capability, portfolio_and_linkedin_summary_sw_cleanurls_fix [INFERRED 0.85]
- **Open Governance, Budget & Legislative Transparency Pages** — index_transparency_dashboard, budget_index, legislative_index, government_index, statistics_index [INFERRED 0.85]

## Communities (121 total, 48 thin omitted)

### Community 0 - "Facebook Sync CI Workflow"
Cohesion: 0.06
Nodes (32): concurrency, cancel-in-progress, group, FB_ACCESS_TOKEN, FB_PAGE_ID, FTP_PASSWORD, FTP_REMOTE_PATH, FTP_SERVER (+24 more)

### Community 1 - "Barangay GIS Explorer Module"
Cohesion: 0.08
Nodes (27): init(), selectBarangay(), selectDestination(), Tracked 6th District DPWH Public Works Section (#dpwh-projects), Emergency, Utility & Medical Emergency Hotlines Grids, Home Page (index.html), Municipal Hall Requirements CTA (.appointment-cta-section), Explore by Barangay 37 Barangays Interactive SVG Map (#explore-by-barangay, #brgy-svg-map) (+19 more)

### Community 2 - "i18n Translation Upgrade Tool"
Cohesion: 0.10
Nodes (16): find_html_files(), get_existing_translations(), get_file_prefix(), is_in_excluded_zone(), main(), normalize_key(), normalize_text(), process_file() (+8 more)

### Community 3 - "Trilingual Engine & Analytics"
Cohesion: 0.14
Nodes (25): TranslationEngine, translations, loadVersion(), updateVersionDisplay(), Budget & Financial Transparency Page (budget/index.html), Verified Annual Municipal Budgets & Growth Bar (FY 2020 - FY 2026), Chart.js 4.4.1 UMD Library (jsDelivr CDN), Official Budget, Procurement & Audit Portals (#procurement) (+17 more)

### Community 4 - "Page & Directory Search"
Cohesion: 0.16
Nodes (25): addRecentSearch(), buildSearchIndex(), calculateScore(), clearRecentSearches(), createAutocomplete(), escapeHtml(), escapeRegex(), findFuzzyMatches() (+17 more)

### Community 5 - "Root Package Dependencies"
Cohesion: 0.10
Nodes (25): author, description, devDependencies, @babel/cli@^7.23.9, @babel/core@^7.29.6, @babel/preset-env@^7.23.9, clean-css-cli@^5.6.3, core-js@^3.40.0 (+17 more)

### Community 6 - "Weather Map & Windy Radar"
Cohesion: 0.13
Nodes (22): cacheWeather(), fetchWeather(), getCachedWeather(), getMockWeather(), init(), initLeaflet(), isFileProtocol(), mapWeatherCode() (+14 more)

### Community 7 - "PR Quality Gate CI"
Cohesion: 0.09
Nodes (21): concurrency, cancel-in-progress, group, jobs, verify, name, on, pull_request (+13 more)

### Community 8 - "Facebook Post Sync Script"
Cohesion: 0.16
Nodes (21): BADGES, categorize(), CATEGORY_RULES, collapseWhitespace(), CONFIG, deriveTitle(), fetchPosts(), fetchWithRetry() (+13 more)

### Community 9 - "Lighthouse Audit Workflow"
Cohesion: 0.10
Nodes (20): jobs, lighthouse, runs-on, steps, name, on, pull_request, push (+12 more)

### Community 10 - "Playwright E2E Test Suite"
Cohesion: 0.20
Nodes (12): @playwright/test@^1.61.0, { defineConfig, devices }, @playwright/test, blockThirdParty(), gotoFresh(), SEL, waitForOpen(), { test, expect } (+4 more)

### Community 11 - "Root Build & Version Scripts"
Cohesion: 0.11
Nodes (19): scripts, build, build:major, build:minor, dev, format, format:check, lighthouse (+11 more)

### Community 12 - "React App Dependencies"
Cohesion: 0.13
Nodes (18): dependencies, react@^18.3.1, react-dom@^18.3.1, devDependencies, @types/node@^20.14.0, @types/react@^18.3.3, @types/react-dom@^18.3.0, typescript@^5.4.5 (+10 more)

### Community 13 - "React TypeScript Config"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 14 - "Popup Visual Playwright Helper"
Cohesion: 0.12
Nodes (7): playwright@^1.61.0, playwright, frames, server, t0, server, VIEWPORTS

### Community 15 - "DPWH Infrastructure Map Module"
Cohesion: 0.24
Nodes (16): attachEventListeners(), escapeHtml(), filterProjects(), formatCurrency(), formatDate(), getCategoryClass(), getCategoryCounts(), getCategoryLabel() (+8 more)

### Community 16 - "Rosales Emblem SVG Generator"
Cohesion: 0.12
Nodes (12): betterPaths, colorSvg, faviconSvg, font, fs, opentype, orgPaths, path (+4 more)

### Community 17 - "SEO Domain Sync Script"
Cohesion: 0.12
Nodes (13): decodeEntities(), escapeAttr(), { execSync }, fs, HIGH_INTENT_META, NON_INDEXABLE, path, robotsTxt (+5 more)

### Community 18 - "Facebook Page Feed Widget"
Cohesion: 0.25
Nodes (15): buildPluginIframe(), esc(), formatDate(), init(), probeLiveFeed(), cleanup(), fail(), onMessage() (+7 more)

### Community 19 - "Citizen Feedback & Contact Form"
Cohesion: 0.17
Nodes (11): buildPlainTextSummary(), initFeedbackForm(), Report Incorrect or Missing Information Form (#feedback-form, .js-feedback-form, #fb-robot-check), Government Structure & Officials Page (government/index.html), 37 Barangays of Rosales Directory with A-Z Jump & Filter (#barangays, #brgy-dir-grid), Executive Branch Leadership Cards (#executive), Government Directory Correction & Update Form (#feedback-form, .js-feedback-form), 17 Executive Municipal Offices Searchable Directory (#offices, #office-dir-grid) (+3 more)

### Community 20 - "Fiscal Transparency 2025 Charts"
Cohesion: 0.28
Nodes (15): animateValue(), calculatePercentage(), formatPesoMillions(), init(), initCharts(), initEventListeners(), initExpenditureBars(), initScrollAnimations() (+7 more)

### Community 22 - "React App Root & PWA Shell"
Cohesion: 0.22
Nodes (9): metadata, RootLayout(), viewport, Footer(), hotlines, InfoBar(), BeforeInstallPromptEvent, PWAManager() (+1 more)

### Community 23 - "Services Validator & News Sync"
Cohesion: 0.15
Nodes (7): REQUIRED_FIELDS, validateServiceEntry(), validateServicesData(), validateServiceUrls(), fs, https, path

### Community 24 - "Missing i18n Key Scanners"
Cohesion: 0.17
Nodes (4): add_quiz_to_sitemap(), fix_copyright(), fix_footer_quiz_link(), get_page_prefix()

### Community 25 - "Ilocano Translation Pass 3B"
Cohesion: 0.28
Nodes (7): build_ilo_from_fil(), extract_lang_dict(), is_bad_translation(), main(), build_lang_block(), replace_lang_block(), translate_sentence_fil()

### Community 26 - "PR Quality & Security Gate"
Cohesion: 0.15
Nodes (11): cnamePath, errors, { execFileSync }, fs, jsFiles, jsonFiles, path, ROOT (+3 more)

### Community 27 - "Real-Time Civic Info Bar"
Cohesion: 0.18
Nodes (8): CacheManager, CONFIG, ExchangeRateService, formatCurrencyDisplay(), formatExchangeRate(), InfoBarManager, TimeService, WeatherService

### Community 28 - "Core Navigation & Popovers"
Cohesion: 0.29
Nodes (9): ensurePopover(), getRootPrefix(), hidePopover(), inferSection(), isIgnoredTarget(), isRecentlyDismissed(), markDismissed(), showBanner() (+1 more)

### Community 29 - "Budget Transparency v2 Charts"
Cohesion: 0.30
Nodes (11): animateValue(), calcPercent(), FINANCIAL_DATA, formatPeso(), highlightChartSegment(), init(), initBreakdownInteractions(), initCharts() (+3 more)

### Community 30 - "HTML Validation & Next Config"
Cohesion: 0.18
Nodes (4): resolveRelativePath(), validateFileExists(), nextConfig, path

### Community 31 - "Remaining Translations Script"
Cohesion: 0.23
Nodes (6): extract_lang_dict(), main(), build_lang_block(), replace_lang_block(), should_keep_as_is(), translate_text()

### Community 32 - "Next.js App Router Pages"
Cohesion: 0.24
Nodes (8): next@^15.5.21, HomePage(), HealthPage(), Props, SearchAutocomplete(), suggestions, useLanguage(), next

### Community 33 - "Ilocano Translation Pass 3"
Cohesion: 0.24
Nodes (7): build_ilo_from_fil(), extract_lang_dict(), is_bad_translation(), main(), build_lang_block(), replace_lang_block(), should_keep()

### Community 34 - "Civic Standards & Data Policy"
Cohesion: 0.20
Nodes (9): BetterRosales.org Agent Guidelines, Civic UI/UX Design Standards Skill, Mandatory Agent Workflow Rules, BetterRosales.org Changelog, Transparency Dashboard, Budget & DPWH/COA Panels, Pangasinan & Tarlac Multi-LGU Active Portals Sync Matrix, Municipality Rollout Task Log V2 (Concurrent Multi-LGU Tracker), BetterLGU Multi-Municipality Rollout Strategy (+1 more)

### Community 35 - "Global Ctrl+K Search Modal"
Cohesion: 0.42
Nodes (9): closeModal(), ensureModal(), initGlobalSearch(), injectHeaderTrigger(), loadDynamicData(), openModal(), renderResults(), scoreItem() (+1 more)

### Community 36 - "Verified News Headlines Feed"
Cohesion: 0.24
Nodes (10): formatDate(), getRootPrefix(), init(), LGU Rosales Official Facebook Page Plugin Iframe, Latest Updates Official LGU Facebook Feed (.home-fb-section), Rosales News Headlines Grid (#rosales-news-section, #gnews-grid), News & Announcements Page (news/index.html), Dynamic Municipal News Feed (#news-grid) (+2 more)

### Community 37 - "About Rosales & Town History"
Cohesion: 0.22
Nodes (9): About Rosales Page (about/index.html), History of Rosales Timeline (1852 - Present), Places That Define Rosales Landmark Cards, Rosales at a Glance Verified Municipal Profile & Quick Facts, About Rosales Profile & Mayors Historical Timeline (#about-rosales, #mayors-timeline), Brief History of Rosales Section (.history-section), Tourism in Rosales Page (tourism/index.html), Tourism Browse by Category Grid (#tourism-category-grid) (+1 more)

### Community 38 - "GIS Explorer Map Helpers"
Cohesion: 0.39
Nodes (7): escapeHtml(), init(), focusRecord(), highlightItem(), renderList(), renderPills(), makePinIcon()

### Community 39 - "Official Municipal News Loader"
Cohesion: 0.61
Nodes (8): esc(), formatDate(), loadNews(), renderHomeNews(), renderNewsPage(), safeBadge(), safeUrl(), sortByDateDesc()

### Community 40 - "Citizen Volunteer Prompt Modal"
Cohesion: 0.39
Nodes (8): dismiss(), getFocusable(), init(), lockScroll(), measureScrollbarWidth(), trapFocus(), unlockScroll(), Volunteer Recruitment Modal (#vol-popup-overlay)

### Community 41 - "Build & Version Bump Tools"
Cohesion: 0.22
Nodes (7): build.sh script, fs, htmlDirs, PACKAGE_FILE, path, VERSION_FILE, versionPattern

### Community 42 - "React Vercel Hosting Config"
Cohesion: 0.22
Nodes (8): buildCommand, cleanUrls, framework, headers, installCommand, outputDirectory, redirects, $schema

### Community 43 - "Static Vercel Hosting Config"
Cohesion: 0.22
Nodes (8): buildCommand, cleanUrls, framework, headers, installCommand, outputDirectory, rewrites, $schema

### Community 44 - "Executive Orders & Legislative Hub"
Cohesion: 0.36
Nodes (6): formatDate(), init(), Legislative Documents Page (legislative/index.html), Ordinance & Resolution Framework Category Cards (.leg-categories), Verified Mayor's Executive Orders Section (#executive-orders, #eo-list), Legislative Proposal Process Flowchart Tabs (#ordinances 11 Steps, #resolutions 6 Steps)

### Community 45 - "Rosales Heritage Quiz Engine"
Cohesion: 0.54
Nodes (7): escapeHtml(), getBestScore(), getRank(), initHeritageQuiz(), renderQuestion(), renderSummary(), saveBestScore()

### Community 46 - "Sangguniang Bayan Resolutions"
Cohesion: 0.46
Nodes (7): fetchResolutions(), formatResolutionNo(), formatSessionDate(), getResolutionYear(), initResolutionTable(), renderResolutionTable(), sortResolutionsByNumber()

### Community 47 - "Citizen Service Finder Wizard"
Cohesion: 0.29
Nodes (6): init(), Municipal Services Directory Page (services/index.html), 12 Service Category & Tool Cards Grid, Browse by Life Event 8-Card Grid, Services Directory Search Input (#service-search), Rosales Interactive Service Wizard Mount (#rosales-service-wizard)

### Community 48 - "Legacy Transparency Bar Charts"
Cohesion: 0.36
Nodes (7): animateBars(), charts, COLORS, createExpenditureChart(), createIncomeChart(), initCharts(), initScrollAnimations()

### Community 49 - "Contributor & Migration Guides"
Cohesion: 0.29
Nodes (8): Contributing to BetterRosales.org, Announcement: React + TypeScript Version Available, Release Notes: React + TypeScript Version (1.0.0-react), Rosales Sync Roles (Lead Maintainer, MPDC, Info Officer), Migration Guide: Static HTML to React + TypeScript, BetterRosales.org Project Documentation, Ramon Logan Jr. (Developer), Approved Third-Party APIs & Services

### Community 50 - "React Language Context Provider"
Cohesion: 0.25
Nodes (5): Language, LanguageContext, LanguageContextType, LanguageProvider(), translations

### Community 51 - "Static Dist Copy Bundler"
Cohesion: 0.29
Nodes (7): copyDir(), EXCLUDED, EXCLUDED_EXT, EXCLUDED_PREFIX, fs, path, shouldExclude()

### Community 52 - "Ilocano Translation Pass 2"
Cohesion: 0.36
Nodes (5): build_ilo_from_fil(), extract_lang_dict(), main(), build_lang_block(), replace_lang_block()

### Community 53 - "Ilocano Translation Pass 3C"
Cohesion: 0.36
Nodes (5): build_ilo_from_fil(), extract_lang_dict(), main(), build_lang_block(), replace_lang_block()

### Community 54 - "Accessibility Contrast & Font Bar"
Cohesion: 0.38
Nodes (3): applyState(), mountUI(), saveState()

### Community 55 - "Emergency Preparedness Guide"
Cohesion: 0.48
Nodes (6): init(), initGoBag(), render(), initTabs(), loadChecked(), saveChecked()

### Community 56 - "Municipal Ordinances Directory"
Cohesion: 0.52
Nodes (6): fetchOrdinances(), formatOrdinanceNo(), formatSessionDate(), initOrdinanceTable(), renderOrdinanceTable(), sortOrdinancesByNumber()

### Community 57 - "Dependabot Update Schedule"
Cohesion: 0.29
Nodes (6): interval, updates, directory, package-ecosystem, schedule, version

### Community 58 - "Ilocano Translation Pass 3D"
Cohesion: 0.43
Nodes (5): build_ilo(), extract_lang_dict(), main(), build_lang_block(), replace_lang_block()

### Community 59 - "Vercel Static Staging Builder"
Cohesion: 0.29
Nodes (6): dirs, files, fs, outDir, path, repoRoot

### Community 60 - "Civic & Weather Advisory Banner"
Cohesion: 0.47
Nodes (3): init(), isDismissed(), markDismissed()

### Community 61 - "Human Verification Security Gate"
Cohesion: 0.53
Nodes (4): initGate(), isCrawler(), isVerified(), markVerified()

### Community 62 - "Tourism Directory & Delicacies"
Cohesion: 0.67
Nodes (6): escapeHtml(), initTourism(), renderCategories(), renderFilterTabs(), renderPlaces(), syncState()

### Community 63 - "Tourist Place Detail Pages"
Cohesion: 0.53
Nodes (5): escapeHtml(), initPlaceDetail(), renderNotFound(), Tourism Destination Detail Page (tourism/place.html), Dynamic Destination Detail Shell (#tourism-place-detail, #tour-detail-crumb)

### Community 64 - "React Header Navigation Component"
Cohesion: 0.47
Nodes (3): Header(), handleResize(), isMobileNav()

### Community 66 - "Business Tax Calculator"
Cohesion: 0.60
Nodes (4): calculateLBT(), initEstimator(), update(), lookupGraduated()

### Community 67 - "Real Property Tax Estimator"
Cohesion: 0.60
Nodes (4): computeCedula(), computeRpt(), init(), render()

### Community 72 - "Civic News & Reporting Flow"
Cohesion: 0.50
Nodes (4): Civic Advisory Banner, Google News Grid & Human Verification Gate, Automated Facebook-to-News Sync Guide, News Curation Workflow Documentation, Highlight-to-Report Citizen Correction Workflow

### Community 74 - "NPM Dependency Security Overrides"
Cohesion: 0.50
Nodes (4): overrides, js-yaml, tmp, uuid

### Community 75 - "React App NPM Scripts"
Cohesion: 0.50
Nodes (4): scripts, build, dev, start

### Community 76 - "React Emergency Hotline Marquee"
Cohesion: 0.83
Nodes (4): HotlineBar(), buildMarquee(), destroyMarquee(), handleResize()

### Community 77 - "DotLottie TypeScript Declarations"
Cohesion: 0.50
Nodes (3): react, JSX, IntrinsicElements

### Community 85 - "DPWH Project Map Initializer"
Cohesion: 1.00
Nodes (3): initDpwhMap(), renderAreas(), selectArea()

### Community 90 - "LGU Data ETL & Sync Schedule"
Cohesion: 0.67
Nodes (3): Normalized LGU JSON ETL & Meilisearch Indexing Protocol, Monthly & Event-Driven LGU Data Sync Schedule, Official Government Data Sources (Rosales / BLGF / PSA / CMCI)

## Knowledge Gaps
- **64 isolated node(s):** `Original Civic Geometric Emblem Branding Convention`, `Progressive Web App & Dual-Cache Service Worker`, `Trilingual i18n System (EN / FIL / ILO)`, `Cross-Platform Automatic Version Management`, `Clean URLs & Apache Production Deployment` (+59 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 422 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **48 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Home Page (index.html)` connect `Barangay GIS Explorer Module` to `Trilingual Engine & Analytics`, `Verified News Headlines Feed`, `About Rosales & Town History`, `GIS Explorer Map Helpers`, `Official Municipal News Loader`, `Page & Directory Search`, `Citizen Volunteer Prompt Modal`, `Weather Map & Windy Radar`, `Executive Orders & Legislative Hub`, `Citizen Service Finder Wizard`, `Facebook Page Feed Widget`, `Citizen Feedback & Contact Form`, `Real-Time Civic Info Bar`, `Core Navigation & Popovers`?**
  _High betweenness centrality (0.040) - this node is a cross-community bridge._
- **What connects `Original Civic Geometric Emblem Branding Convention`, `Progressive Web App & Dual-Cache Service Worker`, `Trilingual i18n System (EN / FIL / ILO)` to the rest of the system?**
  _64 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Facebook Sync CI Workflow` be split into smaller, more focused modules?**
  _Cohesion score 0.06060606060606061 - nodes in this community are weakly interconnected._
- **Why does `Government Structure & Officials Page (government/index.html)` connect `Citizen Feedback & Contact Form` to `Barangay GIS Explorer Module`, `Trilingual Engine & Analytics`, `About Rosales & Town History`, `Executive Orders & Legislative Hub`, `Citizen Service Finder Wizard`, `Real-Time Civic Info Bar`, `Core Navigation & Popovers`?**
  _High betweenness centrality (0.005) - this node is a cross-community bridge._
- **Should `Barangay GIS Explorer Module` be split into smaller, more focused modules?**
  _Cohesion score 0.07741935483870968 - nodes in this community are weakly interconnected._
- **Should `i18n Translation Upgrade Tool` be split into smaller, more focused modules?**
  _Cohesion score 0.1010752688172043 - nodes in this community are weakly interconnected._
- **Should `Trilingual Engine & Analytics` be split into smaller, more focused modules?**
  _Cohesion score 0.13793103448275862 - nodes in this community are weakly interconnected._