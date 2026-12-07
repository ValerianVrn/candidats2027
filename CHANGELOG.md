# Changelog

All notable changes to this project are documented here. Format: [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
versioning: [SemVer](https://semver.org/).

Daily content updates are not listed here; they appear on the site's public "Journal" page (`src/data/changelog.json`).

## [Unreleased]

## [1.10.0] - 2026-12-07

### Changed

- The daily routine runs unattended (owner's decision): no daily review any more. No limit on the number of
  profiles per day; new parties can be added with two sources; status changes, procedures and removals wait until two
  sources can be opened instead of waiting for the owner; changes the guard still blocks are removed from the day's
  PR and listed in its summary; an open PR from a previous run is replaced, never stacked. Tests for the old
  5-profile limit were removed with it.
- AdSense switched off until the site re-applies (`PUBLIC_ADSENSE_*` removed from the production environments).

### Changed

- Daily routine: each candidate's official programme page is visited once a week (rotation by weekday), so
  proposals published only on a campaign's own site are no longer missed (they were, e.g. Juan Branco's RIC and recall
  of mandates, added on 2026-12-03 after an e-mail). New official domains go through a `needs-human` PR.

## [1.9.0] - 2026-11-29

### Changed

- Header menu: « Comment voter » (voter's guide) and « FAQ » join the top menu; on phones the menu scrolls
  sideways.
- Sharing is a single share icon next to the candidate's name, on the profile page and in the home drawer: the
  system share sheet on phones (with the story image when files can be shared), « Lien copié » elsewhere. No
  download buttons any more; the share block is removed.
- Search on the home page: a field next to the filters dims the candidates that don't match (name, party,
  family), combined with the active filter.

### Fixed

- Share cards are generated for withdrawn candidates too (their page pointed to a missing image).

### Added

- « Partager » block on candidate pages and the home page: native share sheet (or « Copier le lien ») and
  downloadable images, including a new 1080×1920 story card per candidate (`/og/story/<slug>.png`). No third-party
  buttons or tracking.
- Search on `/candidats`: by name, party or political family, ignoring accents and case, with live counts.

- « Guide de l'électeur » (`/guide-electeur`): dates, registration (deadline 12 March 2027), checking one's
  polling station, proxy voting, ID on voting day, voting from abroad, how candidates get on the ballot; every
  paragraph cites Service-Public.fr or the Conseil constitutionnel (`src/data/guide.json`, checked by `check-data`).
- FAQ (`/faq`): answers computed from the data (dates, counts, declared candidates, withdrawals) and the guide;
  JSON-LD `FAQPage`. Links in the footer, the home intro and the calendar.

## [1.8.0] - 2026-11-26

### Added

- Audience measurement with Cloudflare Web Analytics (cookie-free, no IP kept, no consent needed), production only
  via `PUBLIC_CF_ANALYTICS_TOKEN`; privacy policy « Mesure d'audience » updated.
- `docs/services.md`: inventory of every external service and account (no secrets).

### Fixed

- Canonical and `og:url` URLs no longer end with a slash: the host redirected them, and Search Console reported
  the pages as « Page with redirect » (not indexed). `trailingSlash: 'never'` in the Astro config.

## [1.7.0] - 2026-11-26

### Changed

- « Soutenir le site » is easier to find: a short block at the bottom of the home page (after all candidates) and
  the footer link on every page except candidate profiles and the quiz (ADR 0006).

## [1.6.0] - 2026-11-26

### Added

- `docs/roadmap.md`: audience measurement (Cloudflare Web Analytics) and ideas from a survey of
  2027presidentielle.fr, with verdicts.
- Voluntary contributions besides the ads (ADR 0006): Stripe Payment Link from `PUBLIC_DONATION_URL` (hidden when
  empty); « Soutenir le site » section on `/financement` (why, conditions, no tax receipt, individuals only,
  100 €/month cap, refunds, monthly totals from `src/data/funding.json`); paragraphs in the legal notice and the
  privacy policy; links in the footer and at the bottom of the Journal. One-off only, amount chosen by the donor
  (5 € suggested, 2–100 €). The footer link only shows on pages without candidate content; `funding.json` is
  owner-only (diff guard, `production` environment) and validated by `check-data`.

## [1.5.0] - 2026-11-25

### Changed

- Sources: ici (ex-France Bleu), Sud Radio and Slate.fr join the accepted outlets; `/methode` lists every accepted
  outlet; the research brief records which outlets agents can actually search and open (audit of 2026-11-25).
- Quiz research brief: matching notes for the reworded options (Smic, capitalisation, 35 heures, proportionnelle,
  nuclear, Europe, immigration).

## [1.4.0] - 2026-11-24

### Dependencies

- Astro and dev tools updated (Dependabot #63, #64).

### Fixed

- Structured data flagged by Search Console: candidate pages' `dateModified` is a full date-time; election rounds
  carry a country address, `eventStatus`, an end time (polls closing) and an image; debates get `eventStatus` and an
  image.
- Daily routine: re-checks every evoked candidacy on each run (declared since, ruled out, no longer reported),
  whatever the date of the news, so an older « je ne suis pas candidat » is no longer missed.

### Changed

- An evoked candidate who explicitly rules it out is recorded as withdrawn and shown « A renoncé » (« renonce à être
  candidat » in the chronology); the home and list sections become « Retraits et renoncements ». The routine labels
  such PRs `needs-human`.

## [1.3.0] - 2026-11-23

### Added

- Campaign chronology on `/calendrier` (« À venir » and « Ce qui s’est passé » by month): declarations,
  withdrawals, debates, meetings and election dates at their own date, with sources and filter chips. « Calendrier »
  joins the top menu; « Journal » moves to the footer as « Journal des mises à jour ».
- Home page: « Dernièrement » (three latest campaign facts) and « Candidatures retirées » (withdrawal date), right
  after the cloud.
- Candidates: `withdrawal: { date, sources }`, required for status `retire` (two independent outlets).
- SEO landing pages: « Programmes » (`/programmes` and one page per theme, every sourced proposal by candidate,
  candidates without one listed too) and « Calendrier » (`/calendrier`: rounds, key dates, upcoming and past
  debates, schema.org `Event`). Programme themes on profiles link to their theme page; « Programmes » in the
  nav, the countdown links to the calendar.
- « Candidatures retirées » section on `/candidats`; withdrawn candidates' pages are back in the sitemap.
- Candidate pages' structured data is a `ProfilePage` with `dateModified` (last check); large image previews
  allowed (`max-image-preview:large`).

### Fixed

- Daily routine missed real news (Ruffin's withdrawal, Hollande's timing): searches now carry the date and are
  restricted to allowlisted news sites, a dated news sweep comes first, articles that can't be opened are
  confirmed by a second outlet, and status changes resting on search snippets only wait for the owner.

## [1.2.0] - 2026-11-19

### Fixed

- Daily routine (live): the prod deploy workflow creates the data patch tag and release (the cloud sandbox can't
  push tags), and merge-backs use a branch with `develop` merged in instead of `main` itself.

### Added

- AdSense: `ads.txt` for the site's publisher account; the publisher id is set on the production environments, so
  the ad script (with Google's consent message) loads on the home page and the journal only.

## [1.1.0] - 2026-11-18

### Fixed

- Browser icon: the site's own « 27 » icon with a tricolour bar replaces the Astro logo (SVG, ICO and Apple touch
  icon, rendered from the SVG by `scripts/favicons.ts`).

## [1.0.1] - 2026-11-18

### Changed

- Daily routine goes live (ADR 0005): content updates ship as data hotfixes from `main` with a patch tag, and deploy
  to production through the `production-data` environment without approval.

## [1.0.0] - 2026-11-18

First public release, on https://liste-candidats-2027.fr.

### Fixed

- Legal notice and privacy policy: contact address on the site's own domain (`contact@liste-candidats-2027.fr`).
- Candidate pages: the « Tous les candidats » link (which reopened the home page) becomes a breadcrumb « Accueil ›
  Liste des candidats › Nom », the same trail as the structured data.
- « Vérifié il y a … » stays honest: the routine only advances it after reviewing every profile. The Journal
  shows the last check, the last change and the days checked without change (`site.json → checks`). Each
  routine PR now carries the run's full summary as a daily log.
- Daily routine: reviews all candidates in batches of 8 and checks its list before publishing (it had stopped
  after 13 of 44); the link check no longer fails on DNS errors from the cloud sandbox, only on 404/410.
- Candidate details: the tabs (Programme, Agenda, Déclaration, Procédures) now switch content. The cramped side
  panel is replaced by a wide drawer (native dialog) with a fixed header and tabs, a thin scroll bar for the
  content only, and the status under the name; the cloud uses the full page width.
- Daily routine: GitHub actions through the GitHub tools that work in the cloud (gh is not authenticated there),
  push check before research, every candidate reviewed every day (« news first »), full candidate list in the
  run summary; the diff guard ignores profiles whose only change is the daily `lastChecked` date.
- David Lisnard's portrait removed until a photo with a verified free licence is found (copyright precaution).
- Countdown: the two-line label is centred next to the day count instead of starting on its baseline.
- Legal notice: publisher details (SASU, SIREN, registered office, publication director, contact).
- Constellation cards could overlap each other or cover the filters: each card now has its own grid cell (6 or
  4 columns depending on the available width), names wrap on 2 lines, and the details panel stays on top.
- Missing spaces before some links (footer, Méthode).

### Added

- Share cards (Open Graph, 1200 × 630): one per candidate (portrait, name, party, status) and one for the site,
  rendered at build time with `sharp` (now a direct dependency).
- SEO: visible home H1 and intro, « Liste des candidats à la présidentielle 2027 » page (`/candidats`), search-friendly
  titles and descriptions, schema.org JSON-LD (WebSite, ItemList, Person, BreadcrumbList), `sitemap.xml` and a
  `robots.txt` pointing to it; the site URL comes from `SITE_URL` at build time.
- Televised debates and major broadcasts (`src/data/events.json`, two sources each): shown in each participant's
  Agenda (with sourced absences) and as « Dernier / Prochain débat » on the home page. First entry: the TF1/LCI
  debate of 16 November 2026.
- Quiz: retirement is now a question of direction (advance, keep, raise the age, or no legal age: contribution
  length only), a new question on pension capitalisation, and explicit thresholds on public spending
  (100 Md€ or 200 000 public posts over the term); 47 sourced positions.
- « Comparer les positions » on `/quiz` while the scored quiz is closed: theme by theme, each answer with the
  candidates who hold it (sourced) and « Non renseigné », no score.
- « Qui finance ce site ? » page (`/financement`), linked from the footer: funding by ads only, placements,
  blocked political ads, no money from candidates or parties.
- Project scaffolding: Astro, TypeScript, Prettier, Vitest, CI, Dependabot.
- Site shell in the « Constellation » design: floating card cloud with filters, candidate detail panel
  (bottom sheet on mobile), candidate pages, journal, countdown, click-to-load videos, numbered citations.
- Daily routine follows gitflow (ADR 0005): data branch into `develop` before launch, then hotfix from `main`
  with a patch tag, a GitHub Release and a merge-back; prod deploy picks `production-data` for content-only pushes.
- Daily update routine prompt (`docs/daily-update-prompt.md`) and diff guard deciding which automated
  changes may merge without a human.
- Ads (AdSense + Google certified consent message), off until configured; only on the home page and the
  journal, never on the quiz or candidate pages (ADR 0004).
- Legal notice (LCEN, right of reply) and privacy policy pages; the prod deploy is blocked until the
  publisher details are filled in. Launch checklist in `docs/launch-checklist.md`.
- Azure hosting: dev and prod Static Web Apps (Bicep), OIDC deploy workflows, prod gated by owner approval.
- Quiz questions (12 themes) and the first 34 sourced positions of the main candidates; research rules in
  `docs/quiz-research-brief.md`. The quiz opens automatically once enough positions are known.
- Proximity quiz: one question per screen, scoring in the browser only, per-theme sources, shareable result
  in the URL fragment, « Voir sur la carte » lens; quiz positions need two sources (check-data). Closed until
  enough candidates have known positions.
- Seed data: 44 sourced candidate profiles (36 declared, 8 potential), 29 parties classified by the Interior
  Ministry grid, declaration date precision, risk nature (legal / tax / political) and closed procedures.
- Content guardrails (`check-data`): source allowlist, two independent sources for status and legal risks,
  Commons-only portraits, optional link check; run in CI.
- Published main-cloud criterion, « Autres candidatures » row, Méthode and IA pages, correction issue form.
- Official election dates (18 April and 2 May 2027) and electoral silence windows.
- Data schemas (Zod) validated at build time, with placeholder example data.
