# Zorba Internal Linking Audit

Audit date: November 28, 2026

## Scope and outcome

- Existing articles audited: 16
- New articles: 2
- Final article total: 18
- Sitemap URLs: 29 total, including 18 article URLs
- Browser-audited blog pages: archive plus all 18 articles
- Unique internal destinations checked: 29
- Broken internal destinations after implementation: 0
- Internal redirecting destinations after implementation: 0
- Orphan indexable articles after implementation: 0
- Important article crawl depth: two clicks from home (`/` → `/blog` → article)

A separate before-state broken-link count was not snapshotted. The implementation did not find a reproducible broken internal link in the final graph. Both new pages are present in the archive, related cards, sitemap and contextual links.

## New article outgoing links

### College Football Playoff

Seven additional contextual internal links appear in editorial copy, excluding the two required homepage links:

- NBA 2026–27 viewing guide
- Smart TV app guide
- Firestick installation guide
- Apple TV player guide
- Buffering/freezing guide
- EPG troubleshooting guide
- NHL Winter Classic 2027 guide

Related cards provide additional navigational links without being counted as editorial placements.

### NHL Winter Classic

Seven additional contextual internal links appear in editorial copy, excluding the two required homepage links:

- College Football Playoff 2026 guide
- Best IPTV for Firestick guide
- Firestick installation guide
- Apple TV player guide
- Buffering/freezing guide
- Black-screen/no-sound guide
- Smart TV app guide

Related cards add the NBA viewing guide and other relevant navigation.

## Incoming contextual links

College Football Playoff receives contextual links from:

1. MLB Playoffs 2026
2. World Series 2026
3. NBA 2026–27

NHL Winter Classic receives contextual links from:

1. NBA 2026–27
2. Firestick installation guide
3. Smart TV app guide
4. Buffering/freezing guide

These appear as concise seasonal editorial notes, not a sitewide keyword block.

## Required branded homepage anchors

Rendered editorial anchors were checked with the selector `.article-body a[href="/"]` and exact text `Zorba IPTV`.

| Article | First placement | Second placement | Count |
| --- | --- | --- | ---: |
| CFP 2026 | `college-football-playoff-bracket-12-team-format` | `prepare-home-streaming-connection-cfp` | 2 |
| Winter Classic 2027 | `colorado-avalanche-utah-mammoth-preview` | `winter-classic-streaming-quality-preparation` | 2 |
| Combined | — | — | 4 |

All four anchors render as crawlable same-tab homepage links with no `nofollow`.

## Link validation

Headless Chromium loaded the archive and all 18 articles. The audit collected internal anchors and requested every unique destination with redirects disabled. All 29 checked destinations returned direct HTTP 200 responses. The two new pages returned 200, and an unknown article slug returned 404.

The new pages cross-link each other. Existing related systems remain intact. No route, homepage feature, pricing flow or navigation item was removed.

## Modified linking files

- `src/app/blog/[slug]/page.tsx`
- `src/config/blog.ts`
- `src/config/sports-articles.ts`
- `scripts/audit-all-blog-pages.mjs`
- `scripts/verify-sports-articles.mjs`

No commit, push or deployment was performed.
