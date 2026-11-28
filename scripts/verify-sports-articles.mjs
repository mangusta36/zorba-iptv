import { chromium, request } from "playwright";
import { mkdir } from "node:fs/promises";

const base = process.argv[2] || "http://127.0.0.1:3100";
const canonical = "https://www.zorbatv.us";
const articles = [
  {
    slug: "college-football-playoff-2026-schedule-how-to-watch",
    h1: "College Football Playoff 2026: Schedule, Bracket and How to Watch",
    title: "College Football Playoff 2026: Schedule & TV Guide"
  },
  {
    slug: "nhl-winter-classic-2027-schedule-how-to-watch",
    h1: "NHL Winter Classic 2027: Schedule, Teams and How to Watch",
    title: "NHL Winter Classic 2027: Schedule & How to Watch"
  }
];
const widths = [320, 390, 768, 1024, 1440];
const failures = [];
const results = [];
const browser = await chromium.launch({ executablePath: "/usr/bin/chromium", headless: true, args: ["--no-sandbox"] });
const api = await request.newContext({ baseURL: base });
await mkdir("reports/zorba-sports-article-screenshots", { recursive: true });

for (const article of articles) {
  for (const width of widths) {
    const page = await browser.newPage({ viewport: { width, height: width === 1440 ? 1000 : 900 } });
    const consoleErrors = [];
    page.on("console", (message) => { if (message.type() === "error") consoleErrors.push(message.text()); });
    page.on("pageerror", (error) => consoleErrors.push(String(error)));
    const url = `/blog/${article.slug}`;
    const response = await page.goto(`${base}${url}`, { waitUntil: "networkidle", timeout: 30000 });
    if (response?.status() !== 200) failures.push(`${url} returned ${response?.status()} at ${width}px`);
    await page.evaluate(async () => {
      for (const element of document.querySelectorAll(".article-page img")) {
        element.scrollIntoView({ block: "center" });
        await new Promise((resolve) => setTimeout(resolve, 80));
        if (!element.complete) await new Promise((resolve) => element.addEventListener("load", resolve, { once: true }));
      }
      window.scrollTo(0, 0);
    });
    const audit = await page.evaluate(({ expectedTitle, expectedH1, expectedCanonical }) => {
      const images = [...document.querySelectorAll(".article-page img")];
      const body = document.querySelector(".article-body");
      const editorialText = [...document.querySelectorAll(".article-intro, .article-body > section:not(#sources):not(.article-related)")].map((node) => node.textContent || "").join(" ");
      const words = editorialText.trim().split(/\s+/).filter(Boolean).length;
      const jsonLd = [...document.querySelectorAll('script[type="application/ld+json"]')].flatMap((node) => {
        const parsed = JSON.parse(node.textContent || "[]");
        return Array.isArray(parsed) ? parsed : [parsed];
      });
      return {
        title: document.title,
        h1Count: document.querySelectorAll(".article-page h1").length,
        h1: document.querySelector(".article-page h1")?.textContent,
        h2Editorial: document.querySelectorAll(".article-body > section > h2").length,
        wordCount: words,
        canonical: document.querySelector('link[rel="canonical"]')?.getAttribute("href"),
        noindex: document.querySelector('meta[name="robots"]')?.getAttribute("content")?.includes("noindex") || false,
        brandAnchors: [...document.querySelectorAll('.article-body a[href="/"]')].filter((a) => a.textContent === "Zorba IPTV").length,
        images: images.map((img) => ({ src: img.getAttribute("src"), currentSrc: img.currentSrc, complete: img.complete, naturalWidth: img.naturalWidth, naturalHeight: img.naturalHeight, visible: Boolean(img.getClientRects().length) })),
        uniqueContentImages: new Set(images.map((img) => {
          const src = img.getAttribute("src") || "";
          if (!src.startsWith("/_next/image")) return src.replace(/\?.*$/, "");
          return new URL(src, location.origin).searchParams.get("url");
        })).size,
        internalLinks: [...new Set([...body.querySelectorAll('a[href^="/"]')].map((a) => a.getAttribute("href")))],
        schemas: jsonLd.map((schema) => schema["@type"]),
        blogPostingLanguage: jsonLd.find((schema) => schema["@type"] === "BlogPosting")?.inLanguage,
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        titleOk: document.title === expectedTitle,
        h1Ok: document.querySelector(".article-page h1")?.textContent === expectedH1,
        canonicalOk: document.querySelector('link[rel="canonical"]')?.getAttribute("href") === expectedCanonical
      };
    }, { expectedTitle: article.title, expectedH1: article.h1, expectedCanonical: `${canonical}/blog/${article.slug}` });

    if (!audit.titleOk) failures.push(`${article.slug}: wrong title at ${width}px (${audit.title})`);
    if (!audit.h1Ok || audit.h1Count !== 1) failures.push(`${article.slug}: H1 failure at ${width}px`);
    if (!audit.canonicalOk || audit.noindex) failures.push(`${article.slug}: canonical/indexability failure at ${width}px`);
    if (audit.brandAnchors !== 2) failures.push(`${article.slug}: expected 2 branded editorial anchors, found ${audit.brandAnchors}`);
    if (audit.wordCount < 2500) failures.push(`${article.slug}: editorial word count ${audit.wordCount}`);
    if (audit.uniqueContentImages < 9) failures.push(`${article.slug}: only ${audit.uniqueContentImages} unique content images`);
    for (const image of audit.images) if (!image.complete || !image.naturalWidth || !image.naturalHeight || !image.visible) failures.push(`${article.slug}: failed image ${JSON.stringify(image)}`);
    if (!audit.schemas.includes("BlogPosting") || !audit.schemas.includes("BreadcrumbList") || !audit.schemas.includes("FAQPage") || audit.blogPostingLanguage !== "en-US") failures.push(`${article.slug}: schema failure`);
    if (audit.overflow > 1) failures.push(`${article.slug}: ${audit.overflow}px horizontal overflow at ${width}px`);
    if (consoleErrors.length) failures.push(`${article.slug}: console errors at ${width}px: ${consoleErrors.join(" | ")}`);

    if (width === 390 || width === 1440) {
      await page.screenshot({ path: `reports/zorba-sports-article-screenshots/${article.slug}-${width}.png`, fullPage: true, animations: "disabled" });
    }

    if (width === 1440) {
      for (const image of audit.images) {
        const imageResponse = await api.get(new URL(image.currentSrc).pathname + new URL(image.currentSrc).search);
        const type = imageResponse.headers()["content-type"] || "";
        if (imageResponse.status() !== 200 || !type.startsWith("image/")) failures.push(`${article.slug}: image URL failed ${image.currentSrc} (${imageResponse.status()} ${type})`);
      }
      for (const href of audit.internalLinks) {
        const linkResponse = await api.get(href, { maxRedirects: 0 });
        if (linkResponse.status() !== 200) failures.push(`${article.slug}: internal link ${href} returned ${linkResponse.status()}`);
      }
      results.push({ slug: article.slug, ...audit, consoleErrors });
    }
    await page.close();
  }
}

const sitemap = await api.get("/sitemap.xml");
const sitemapText = await sitemap.text();
const blogUrls = [...sitemapText.matchAll(/<loc>https:\/\/www\.zorbatv\.us\/blog\/[^<]+<\/loc>/g)].length;
for (const article of articles) if (!sitemapText.includes(`${canonical}/blog/${article.slug}`)) failures.push(`sitemap missing ${article.slug}`);
if (blogUrls !== 18) failures.push(`expected 18 article sitemap URLs, found ${blogUrls}`);
const missing = await api.get("/blog/this-article-does-not-exist");
if (missing.status() !== 404) failures.push(`missing article returned ${missing.status()}`);

console.log(JSON.stringify({ base, blogUrls, missingStatus: missing.status(), results, failures }, null, 2));
await api.dispose();
await browser.close();
if (failures.length) process.exit(1);
