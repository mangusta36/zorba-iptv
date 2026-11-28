# ZORBA IPTV — Production Blog Image Fix

Audit date: 2026-11-28  
Production: `https://www.zorbatv.us`  
Local/remote commit checked: `af7fb42e2f133c6101da4125ddd6fae5149ea548` (`main`)

## Confirmed root cause

The 18 WebP files are not missing from the current Git commit or from Vercel's static asset deployment. The local `HEAD`, local `origin/main`, and the live GitHub `main` ref all resolve to the same commit above, and that commit contains all 18 files under `public/images/sports`.

Production serves every original WebP URL with `HTTP 200` and `Content-Type: image/webp`. SHA-256 comparisons confirmed that all 18 live responses are byte-for-byte identical to the files in the commit.

The failure is Vercel Image Optimization billing/quota enforcement. The deployed HTML rewrites every blog `<Image>` to `/_next/image?...`. Those requests return:

- HTTP status: `402`
- Content-Type: `text/plain; charset=utf-8`
- Header: `x-vercel-error: OPTIMIZED_IMAGE_REQUEST_PAYMENT_REQUIRED`
- Body: `Payment required / OPTIMIZED_IMAGE_REQUEST_PAYMENT_REQUIRED`

In a live mobile Chromium audit, all image elements were present and visible in the layout but had `naturalWidth: 0` and `naturalHeight: 0`. The browser console reported one `Failed to load resource: ... 402` error for each unique image request.

Therefore, the earlier assumption that untracked assets caused the live failure is not true for the current commit/deployment. The assets are deployed; Vercel's optimizer is refusing to transform them.

## Applied fix

Blog images now use Next.js `<Image unoptimized>` in these locations:

- Article hero images
- Article supporting/inline images
- Article FAQ images
- Blog archive thumbnails

This preserves image dimensions, lazy loading, priority behavior, alt text, CSS classes, layout, and the original WebP files while making the browser request the valid static URLs directly. It removes the failing `/_next/image` URL and `srcset` dependency from all 18 blog articles and the blog archive. No replacement images were generated.

Open Graph and Twitter metadata already reference the original static hero URLs directly, so they required no change and are accessible as `200 image/webp`.

## Affected original image URLs

All URLs below are present and currently return valid image data:

### College Football Playoff

- `https://www.zorbatv.us/images/sports/college-football-playoff-2026/college-football-stadium-hero.webp`
- `https://www.zorbatv.us/images/sports/college-football-playoff-2026/cfp-schedule-calendar.webp`
- `https://www.zorbatv.us/images/sports/college-football-playoff-2026/cfp-12-team-bracket.webp`
- `https://www.zorbatv.us/images/sports/college-football-playoff-2026/cfp-selection-day.webp`
- `https://www.zorbatv.us/images/sports/college-football-playoff-2026/cfp-bowl-games.webp`
- `https://www.zorbatv.us/images/sports/college-football-playoff-2026/cfp-tv-viewing-options.webp`
- `https://www.zorbatv.us/images/sports/college-football-playoff-2026/cfp-streaming-devices.webp`
- `https://www.zorbatv.us/images/sports/college-football-playoff-2026/cfp-home-network.webp`
- `https://www.zorbatv.us/images/sports/college-football-playoff-2026/cfp-viewing-checklist.webp`

### NHL Winter Classic

- `https://www.zorbatv.us/images/sports/nhl-winter-classic-2027/outdoor-hockey-stadium-hero.webp`
- `https://www.zorbatv.us/images/sports/nhl-winter-classic-2027/winter-classic-date-time.webp`
- `https://www.zorbatv.us/images/sports/nhl-winter-classic-2027/avalanche-mammoth-preview.webp`
- `https://www.zorbatv.us/images/sports/nhl-winter-classic-2027/rice-eccles-outdoor-rink.webp`
- `https://www.zorbatv.us/images/sports/nhl-winter-classic-2027/winter-classic-us-tv.webp`
- `https://www.zorbatv.us/images/sports/nhl-winter-classic-2027/winter-classic-canada.webp`
- `https://www.zorbatv.us/images/sports/nhl-winter-classic-2027/winter-classic-devices.webp`
- `https://www.zorbatv.us/images/sports/nhl-winter-classic-2027/winter-classic-stream-quality.webp`
- `https://www.zorbatv.us/images/sports/nhl-winter-classic-2027/winter-classic-checklist.webp`

The broken URLs are the generated optimizer variants of those paths, for example:

- `https://www.zorbatv.us/_next/image?url=%2Fimages%2Fsports%2Fcollege-football-playoff-2026%2Fcollege-football-stadium-hero.webp&w=1200&q=75`
- `https://www.zorbatv.us/_next/image?url=%2Fimages%2Fsports%2Fnhl-winter-classic-2027%2Foutdoor-hockey-stadium-hero.webp&w=1200&q=75`

## Missing assets and packaging audit

- Missing local WebP assets: **0**
- Missing WebP assets in commit `af7fb42`: **0**
- Missing WebP assets in live static deployment: **0**
- Tracked sports WebP assets: **18/18**
- Case-sensitive path mismatches: **0**
- Invalid/corrupted WebP files: **0**
- Direct live/local SHA-256 mismatches: **0**
- `.gitignore` exclusions: **none** for these paths
- `.vercelignore`: **absent**
- `.gitattributes` / Git LFS rules: **absent**
- Git LFS pointers among these assets: **none**
- Static response type: **18/18 `image/webp`**
- Static response status: **18/18 HTTP 200**

## Modified files

Runtime fix:

- `src/app/blog/[slug]/page.tsx`
- `src/app/blog/page.tsx`

Requested report:

- `ZORBA_PRODUCTION_IMAGE_FIX.md`

No article copy, slugs, word counts, metadata, canonicals, structured data, internal links, pricing, design, or WhatsApp code was changed.

## Local production verification

Commands/results:

- `npm run typecheck`: **PASS**
- `npm run lint`: **PASS**
- `npm run build`: **PASS** (43 static/generated pages; all 18 article paths generated)
- Desktop blog audit at 1440 px: **19 pages, 18 articles, 103 image elements decoded, 0 failures**
- Mobile blog audit at 390 px: **19 pages, 18 articles, 103 image elements decoded, 0 failures**
- New-article responsive audit at 320, 390, 768, 1024, and 1440 px: **PASS**
- Internal destinations checked: **29, 0 failures**
- Horizontal overflow: **0**
- Browser console errors locally: **0**
- Image endpoints used by corrected blog markup: **HTTP 200 with actual image data**

Required result summary:

- CFP article: **9/9 unique images loaded** (`10/10` rendered image elements because the checklist asset intentionally appears in both article and FAQ positions)
- NHL article: **9/9 unique images loaded** (`10/10` rendered image elements for the same intentional checklist reuse)
- Broken blog images across all 18 articles: **0**
- Production build: **PASS**
- Ready for manual Git push: **YES**

## Git tracking and deployment files

The 18 WebP assets are already tracked in `HEAD` and in remote `main`; they do not need to be re-added for this fix. Their exact Git status is clean.

Stage these three files only:

```bash
git add 'src/app/blog/[slug]/page.tsx' src/app/blog/page.tsx ZORBA_PRODUCTION_IMAGE_FIX.md
```

Before committing, verify:

```bash
git diff --cached --name-only
git diff --cached --check
```

Expected staged paths:

```text
ZORBA_PRODUCTION_IMAGE_FIX.md
src/app/blog/[slug]/page.tsx
src/app/blog/page.tsx
```

Do not stage `.next/`, `next-env.d.ts`, `tsconfig.tsbuildinfo`, test screenshots, environment files, or secrets. No commit, push, or deployment was performed during this repair.

## Live production status and remaining issue

This report distinguishes the states deliberately:

- **Live production before the manual push:** still broken. The current deployed markup still requests Vercel `/_next/image` URLs and receives HTTP 402.
- **Local corrected production build:** fully passing, with 0 broken blog images on desktop and mobile.
- **Production resolution:** not yet declared. It requires the user's manual commit/push and the subsequent Vercel deployment.

After that deployment, rerun the live Chromium audits against `https://www.zorbatv.us`, scroll every lazy-loaded image, and verify `complete === true`, `naturalWidth > 0`, `naturalHeight > 0`, visible rendering, zero image response failures, and zero console errors before marking production resolved.

