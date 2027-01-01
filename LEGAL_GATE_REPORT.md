# Legal gate report: ringzine.com (2027-01-01)

Branch: `legal-gate-2027-01` (draft PR only). No merge, no deploy, no Cloudflare changes, no external contact.

Operator: Joshua Israel Ventures LLC (Florida LLC). Domain: ringzine.com. Repo: joshuaofisrael/ringzine.

## Overlapping open PRs (do not merge this gate into them blindly)

| PR | Branch | Overlap |
| --- | --- | --- |
| [#51](https://github.com/joshuaofisrael/ringzine/pull/51) | `cursor/ga4-consent-mode-v2-a053` | Conflicts: loads `gtag.js` on every page. This gate keeps the conservative “fetch gtag only after Accept” model and also gates Cloudflare beacon. |
| [#52](https://github.com/joshuaofisrael/ringzine/pull/52) | `cursor/adsense-content-depth-a363` | Content depth / AdSense readiness. No AdSense script is loaded in this branch. |
| [#50](https://github.com/joshuaofisrael/ringzine/pull/50) | `cursor/content-quality-fixes-b5e6` | Content quality; may touch story pages also relabelled here. |
| [#53](https://github.com/joshuaofisrael/ringzine/pull/53) | `cursor/championships-hub-4df2` | New hub; low direct overlap with accuracy labels. |

## Live vs repo

Daily news on Cloudflare/GitHub Pages is often ahead of `main`. The 27 Dec 2026 Good Brothers story was **live-only** at review time. This branch ports a corrected repo version. Other late December live stories with Confirmed/outlet mismatches remain live-only until their generator or publish path is updated (“live-only content, fix must be ported”).

Live consent currently loads `gtag.js` and Cloudflare beacon before Accept (observed 2027-01-01). This branch does not. Deploying this branch (when approved) is required to correct live behavior.

## Issue table

| domain | exact URL | observed issue | priority | current evidence | fix made | test results | unresolved / owner |
| --- | --- | --- | --- | --- | --- | --- | --- |
| ringzine.com | https://ringzine.com/articles/2026-12-27-good-brothers-departing-mlw-returning-tna-fightful-confirms-won-report-tag-team-champions/ | Labelled **Confirmed** and filed under **WWE** though sources are Fightful/WON only; no official MLW/TNA announcement found | P0 | Live HTML: `status-confirmed`, breadcrumb WWE; sources only Fightful X + Fightful article; TNA news index had no matching announcement; MLW news hit was unrelated “CJ Gallows” | Ported corrected article: status `reported`, category `TNA`, Fightful X quote checked via oEmbed, championship lines attributed to Fightful only, no wrestler-account claims added, correction logged on article + `/corrections/` | Local build serves Reported/TNA; quote matches oEmbed text | Live still shows old Confirmed/WWE until approved deploy — **Joshua**. No verified Anderson/Gallows posts found in this pass — recheck if they post — **Joshua** |
| ringzine.com | Sample live stories (e.g. Kenny Omega 2026-12-30, Mance Warner 2026-12-13, Jacy Jayne 2026-12-27, Kelani ladder 2026-12-31) | Confirmed without official promotion URL (Fightful / beltrecordz / secondary only) | P0 | Live pages use `status-confirmed` with Fightful/X or fan-stat sources; Hardys 2026-12-20 and 946 titles 2026-12-29 correctly had official TNA/WWE links | Added `reported` status system-wide; Confirmed now fails validation without official source; relabelled 19 repo posts that were Confirmed on secondary sources only | `npm test` pass including publish gate | Remaining live-only December stories still need the same relabel in the live publish path — **Joshua** / news generator owner |
| ringzine.com | Repo posts previously Confirmed on secondary sources only | Confirmed/reported discipline drift | P0 | 20 repo Confirmed posts lacked wwe.com / allelitewrestling.com / official X / TNA/MLW (Netflix Raw ratings kept Confirmed via netflix.com) | Relabelled to `reported`; validator enforces official URL for `confirmed` | validate-posts + build tests pass | Counsel not required for label taxonomy; keep monitoring — **Joshua** |
| ringzine.com | WWE/AEW/TNA/MLW logos, photos, footage | Rights risk if republished | P0 | README + image policy forbid promotion footage/photos/logos; `content-review/image-licenses.json` marks assets Original; no adsbygoogle; no promotion logo files found under `src/assets` | Strengthened disclaimer/copyright/image-policy language; `license-manifest.csv` lists assets and explicit “not used” rows for promotion logos/photos/footage | Manifest generated; no promotion media found in assets | No written commercial license from WWE/AEW on file (none claimed) — **counsel** if ever licensing press photos |
| ringzine.com | https://ringzine.com/ (consent) | Live loads gtag + Cloudflare beacon before consent; privacy text on live lagged behavior | P0 | Consent Playwright 2027-01-01: live-us/eea/gpc `beforeInteraction` saw `cloudflareinsights` and/or `google-analytics` collect + `_ga` cookies. Local branch: zero matched third parties before Accept and after Reject | Branch: gtag and Cloudflare beacon inject only after Accept; Consent Mode defaults denied; GPC => denied; `page_location` stripped to origin+path; footer “Cookie settings”; privacy/ad disclosure aligned; ads.txt left intact; no AdSense script | Local US/EEA: before/reject/withdraw = no tracking requests. After Accept = GA+CF only. Live still nonessential before consent | Certified CMP if personalized AdSense later in regulated regions — **Joshua**. Real geo-IP not simulated (locale/tz only) |
| ringzine.com | Legal pages inventory | Need operator naming, contact, corrections/IP separation | P1 | `/privacy/`, `/terms/`, `/disclaimer/`, `/copyright/`, `/corrections/`, `/editorial-policy/`, `/sources-ethics/`, `/ad-disclosure/`, `/image-policy/`, `/contact/`, `/about/` all build | Legal-pages script: all present; changed-page local links missing = none; LLC named on legal notice partial where required | `legal-gate-evidence/legal-pages.json` | Brand/DBA/trademark clearance — **counsel**. DMCA process present via contact form; counsel review of applicability — **counsel** |
| ringzine.com | Accessibility (home + key pages) | WCAG 2.2 AA target | P1 | axe-core Playwright on local `/`, Good Brothers article, editorial-policy, privacy, corrections; same set on live | No code change required for axe findings | **no finding** (0 axe violations on scanned pages). Automation is not a conformance guarantee | Manual keyboard/screen reader pass — **Joshua** / qualified a11y review |
| ringzine.com | Publishing gate | High-risk missing proof should fail closed | P1 | Prior gate: sources required; status confirmed/rumor only | Added `reported`; Confirmed requires official source URL; image license hold unchanged | `npm test` 33 pass including legal-hold on live posts | Continue applying gate to live generator — **Joshua** |
| ringzine.com | Contact / FormSubmit | PII via third party | monitor | Contact form posts to FormSubmit hashed endpoint | Left in place; privacy describes it | Form still present in build | Processor review / retention — **counsel** if expanding forms |
| ringzine.com | Children / COPPA | Not an animal/classroom site | monitor | Privacy: not directed at children under 13; no games classroom pitch found | no finding for child-directed design in this repo | Spot check of about/privacy | Revisit if audience changes — **Joshua** |

## Tests actually run

1. `npm test` (unit + production build) — pass (33).
2. Consent Playwright (`scripts/legal-gate-consent-test.mjs`) against local `_site` and live ringzine.com — US + EEA-like locale/tz + Sec-GPC. Evidence: `legal-gate-evidence/consent-test.json`.
3. axe-core (`scripts/legal-gate-a11y.mjs`) — local + live. Evidence: `legal-gate-evidence/a11y-axe.json`. **no finding** on scanned pages.
4. Legal pages + link check on changed pages — `legal-gate-evidence/legal-pages.json`. **no finding** for missing required legal URLs or broken local links on changed pages.
5. License manifest — `license-manifest.csv` (103 rows including explicit unused promotion logo/photo/footage rows).

## What remains unverified

- Live December/January stories not present in this repo checkout (generator ahead of git).
- Wrestler verified-account timelines beyond light checks (no Good Brothers departure posts found; not a full social archive search).
- Real EEA geo-IP / Google Consent Mode regional enforcement.
- Whether any off-repo asset pipeline ever ingested promotion photos historically (not found in current `src/assets`).
- Legal compliance generally — this sprint does not claim zero risk or compliance.
