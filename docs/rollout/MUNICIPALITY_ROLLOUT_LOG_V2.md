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
| *Pending next commit* | *New features/fixes start here* | *Log every new commit made after V2 creation* | *Apply concurrently across Rosales, Villasis, Sto. Tomas, Tarlac Province & Tarlac LGUs* |
