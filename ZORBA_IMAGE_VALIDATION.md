# Zorba Image Validation

Validation date: November 28, 2026

## Creation and source

The two 1200×630 heroes are original AI-generated editorial illustrations created with the built-in `imagegen` workflow. They contain no official team, league or broadcaster marks and are not represented as documentary photos of either actual event.

The 16 supporting visuals are original deterministic SVG compositions rendered locally to genuine WebP with Sharp. Their reproducible source is `scripts/generate-sports-article-images.mjs`. No external photograph, hotlink, stock license or Zenora asset was used.

Final prompts for the generated heroes:

- CFP: wide premium editorial scene of a generic college football stadium at night under floodlights, football near the sideline, late-autumn atmosphere, no marks, text or watermark.
- Winter Classic: wide illustrative outdoor hockey rink in a football stadium at winter dusk with distant mountains and generic skaters, no marks, text or watermark, explicitly non-documentary.

## Exact deployment manifest

All files report MIME `image/webp`, decode successfully and are not excluded by `.gitignore`.

| File | Dimensions | Bytes | Source |
| --- | ---: | ---: | --- |
| `public/images/sports/college-football-playoff-2026/college-football-stadium-hero.webp` | 1200×630 | 90,632 | imagegen, optimized locally |
| `public/images/sports/college-football-playoff-2026/cfp-schedule-calendar.webp` | 800×500 | 13,012 | original diagram |
| `public/images/sports/college-football-playoff-2026/cfp-12-team-bracket.webp` | 800×500 | 13,422 | original factual bracket diagram |
| `public/images/sports/college-football-playoff-2026/cfp-selection-day.webp` | 800×500 | 13,256 | original illustration |
| `public/images/sports/college-football-playoff-2026/cfp-bowl-games.webp` | 800×500 | 12,874 | original stadium diagram |
| `public/images/sports/college-football-playoff-2026/cfp-tv-viewing-options.webp` | 800×500 | 11,604 | original illustration |
| `public/images/sports/college-football-playoff-2026/cfp-streaming-devices.webp` | 800×500 | 10,648 | original device diagram |
| `public/images/sports/college-football-playoff-2026/cfp-home-network.webp` | 800×500 | 16,534 | original network diagram |
| `public/images/sports/college-football-playoff-2026/cfp-viewing-checklist.webp` | 800×500 | 12,560 | original checklist |
| `public/images/sports/nhl-winter-classic-2027/outdoor-hockey-stadium-hero.webp` | 1200×630 | 80,482 | imagegen, optimized locally |
| `public/images/sports/nhl-winter-classic-2027/winter-classic-date-time.webp` | 800×500 | 9,350 | original schedule graphic |
| `public/images/sports/nhl-winter-classic-2027/avalanche-mammoth-preview.webp` | 800×500 | 13,968 | original generic hockey illustration |
| `public/images/sports/nhl-winter-classic-2027/rice-eccles-outdoor-rink.webp` | 800×500 | 13,146 | original illustrative stadium conversion |
| `public/images/sports/nhl-winter-classic-2027/winter-classic-us-tv.webp` | 800×500 | 9,838 | original television diagram |
| `public/images/sports/nhl-winter-classic-2027/winter-classic-canada.webp` | 800×500 | 14,598 | original regional diagram |
| `public/images/sports/nhl-winter-classic-2027/winter-classic-devices.webp` | 800×500 | 9,382 | original device diagram |
| `public/images/sports/nhl-winter-classic-2027/winter-classic-stream-quality.webp` | 800×500 | 17,206 | original network diagram |
| `public/images/sports/nhl-winter-classic-2027/winter-classic-checklist.webp` | 800×500 | 10,882 | original checklist |

The two heroes are slightly above the practical 80 KB target after quality-preserving compression; all 16 supporting images are far below it. This is an optimization tradeoff, not a loading defect.

## Binary and Git checks

- File existence: PASS, 18/18
- Real RIFF/WebP format: PASS, 18/18
- ImageMagick decoding: PASS, 18/18
- Exact declared source dimensions: PASS, 18/18
- Lowercase descriptive filenames: PASS, 18/18
- `.gitignore` exclusions: none
- Git LFS rules: none found for these paths
- Current Git state: all 18 assets are untracked and must be explicitly added to the eventual deployment commit
- Build packaging: PASS in the final Next.js production build

`git ls-files` correctly returns no entries before a commit. This report does not claim the files are already committed.

## Browser and HTTP results

Final production-build Chromium validation at 320, 390, 768, 1024 and 1440 pixels:

- Every hero and supporting image was scrolled into view.
- `image.complete === true` for every rendered image.
- Hero `naturalWidth/naturalHeight`: 1200×630.
- Optimized supporting responses rendered at 772×483 in the 1440-pixel layout; source assets are 800×500.
- Every actual `/_next/image` URL returned HTTP 200 with an `image/*` content type.
- Nine unique assets per article; the checklist is intentionally rendered again in the FAQ as the permitted shared visual.
- No HTML soft-404 image responses, browser console errors or missing alt text were observed.
- Full-blog follow-up: 103 image elements decoded across the archive and all 18 articles with zero failures.

## Screenshot evidence

- `reports/zorba-sports-article-screenshots/college-football-playoff-2026-schedule-how-to-watch-1440.png`
- `reports/zorba-sports-article-screenshots/college-football-playoff-2026-schedule-how-to-watch-390.png`
- `reports/zorba-sports-article-screenshots/nhl-winter-classic-2027-schedule-how-to-watch-1440.png`
- `reports/zorba-sports-article-screenshots/nhl-winter-classic-2027-schedule-how-to-watch-390.png`

The final contact-sheet inspection corrected the bracket round counts/seed labels and an overlapping stadium legend. A final browser pass was run after those corrections.

## Remaining limitations

All verification above is local production-build evidence. The new files are not deployed, so live-production URLs and CDN headers cannot yet be tested. No live-production pass is claimed.
