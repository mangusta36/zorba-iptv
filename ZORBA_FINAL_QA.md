# Zorba Sports Articles Final QA

QA date: November 28, 2026

## Result

Deployment readiness: **READY FOR REVIEW, NOT DEPLOYED**

Exactly two articles were implemented without commit, push or deployment:

- `https://www.zorbatv.us/blog/college-football-playoff-2026-schedule-how-to-watch`
- `https://www.zorbatv.us/blog/nhl-winter-classic-2027-schedule-how-to-watch`

Initial local article count: 16  
Final article count: 18

## Editorial metrics

| Metric | CFP 2026 | Winter Classic 2027 |
| --- | ---: | ---: |
| Rendered editorial words | 3,333 | 3,129 |
| H1 | 1 | 1 |
| Core substantive H2 sections | 8 | 8 |
| Article-body H2 including FAQ, sources and related | 11 | 11 |
| Full-page H2 including TOC/global layout | 15 | 15 |
| Full-page H3 | 8 | 7 |
| Unique content images | 9 | 9 |
| Rendered image elements | 10 | 10 |
| FAQ questions | 6 | 6 |
| Credible external source links | 6 | 7 |
| Additional contextual editorial internal links | 7 | 7 |
| Exact editorial `Zorba IPTV` homepage anchors | 2 | 2 |

Combined branded homepage anchors: exactly 4.

## Metadata and structured data

- Exact absolute title tags: PASS (50 and 48 characters)
- Meta descriptions: PASS (142 and 136 characters)
- Self-referencing canonical: PASS
- Open Graph article type, title, description and image: PASS
- Twitter summary-large-image metadata: PASS
- Publication and modification dates: PASS
- `BlogPosting`: PASS, including headline, description, image, dates, organization author/publisher, `mainEntityOfPage` and `inLanguage: en-US`
- `BreadcrumbList`: PASS
- Visible FAQ matched by `FAQPage`: PASS; no rich-result promise is made
- No accidental `noindex`: PASS

## Sitemap, robots and routes

- Sitemap XML local HTTP status: 200
- Sitemap URL count: 29
- Article URLs in sitemap: 18, unique
- Both new URLs present with canonical `https://www.zorbatv.us`
- Robots allows crawling and points to canonical sitemap
- New article local production responses: 200
- Missing article response: 404
- Archive navigation includes both new pages

## Redirect-chain audit (live production domain)

| Request | Result |
| --- | --- |
| `http://zorbatv.us/` | 308 → `https://zorbatv.us/` → 308 → `https://www.zorbatv.us/` |
| `https://zorbatv.us/` | 308 → `https://www.zorbatv.us/` |
| `http://www.zorbatv.us/` | 308 → `https://www.zorbatv.us/` |
| `https://www.zorbatv.us/` | 200 |

Representative deep paths and `?source=audit` were preserved through redirects. The two-hop bare HTTP path is caused by HTTPS upgrade before hostname normalization and is not repaired in application code because the chain is permanent, safe and non-looping.

## Automated checks executed

- `npm run typecheck`: PASS
- `npm run lint`: PASS
- `npm run build`: PASS; 18 article routes prerendered
- Production server route smoke test: PASS
- Responsive Chromium: PASS at 320, 390, 768, 1024 and 1440
- Unexpected horizontal overflow: 0 pixels at every tested width
- Console/page errors on new articles: 0
- Hydration errors: 0 observed
- Final image decoding/optimized endpoint audit: PASS
- All-blog browser audit: 19 pages, 103 decoded image elements, 29 internal destinations, 0 failures
- Duplicate-content audit: 18 articles compared, 0 exact duplicate editorial paragraphs, 0 near-duplicate paragraphs at Jaccard ≥ 0.55
- Branded-anchor assertion: PASS, 2 + 2
- Metadata/canonical/schema assertions: PASS
- Sitemap article count and missing-route assertions: PASS

No dedicated unit-test or first-party E2E command exists in `package.json`. The new reproducible Playwright scripts provide the executed E2E coverage. No external axe package was installed; accessibility checks covered semantic headings, table captions/headers, meaningful image alt text, visible link names, keyboard-native anchors, responsive overflow and absence of browser errors. A formal WCAG conformance claim is not made.

## Research and indexing limitations

- Google PAA blocks and Google Trends time-series data were not available through the research provider; no fabricated PAA, volume or trend figures were used.
- Google Search Console was unavailable. Technical indexability passed locally, but Google indexing is not claimed.
- The new assets are untracked and the new pages are not live. Live CDN behavior and post-deployment URLs require a deployment follow-up.

## Complete modified/untracked inventory

Application/content:

- `src/app/blog/[slug]/page.tsx`
- `src/config/blog.ts`
- `src/config/sports-articles.ts`

Assets and evidence:

- 18 files under `public/images/sports/`
- 4 screenshots under `reports/zorba-sports-article-screenshots/`

Reproducible QA/generation:

- `scripts/generate-sports-article-images.mjs`
- `scripts/verify-sports-articles.mjs`
- `scripts/audit-all-blog-pages.mjs`
- `scripts/audit-sports-content-similarity.mjs`

Reports:

- `ZORBA_BLOG_RESEARCH.md`
- `ZORBA_INTERNAL_LINKING_AUDIT.md`
- `ZORBA_IMAGE_VALIDATION.md`
- `ZORBA_FINAL_QA.md`

Generated build cache:

- `tsconfig.tsbuildinfo` changed during TypeScript/build verification and should normally be excluded from the eventual content deployment commit unless the repository intentionally versions refreshed build info.

No existing article was removed. Homepage, pricing, device selector, WhatsApp/contact flows, branding, navigation, public routes and canonical hostname code remain intact.
