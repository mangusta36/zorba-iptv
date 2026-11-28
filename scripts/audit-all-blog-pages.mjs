import { chromium, request } from "playwright";

const base = process.argv[2] || "http://127.0.0.1:3100";
const api = await request.newContext({ baseURL: base });
const sitemapResponse = await api.get("/sitemap.xml");
const sitemap = await sitemapResponse.text();
const paths = [...sitemap.matchAll(/<loc>https:\/\/www\.zorbatv\.us(\/blog(?:\/[^<]+)?)<\/loc>/g)].map((match) => match[1]);
const browser = await chromium.launch({ executablePath: "/usr/bin/chromium", headless: true, args: ["--no-sandbox"] });
const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
const internalLinks = new Set();
const failures = [];
let imageCount = 0;

for (const path of paths) {
  const pageErrors = [];
  const onConsole = (message) => { if (message.type() === "error") pageErrors.push(message.text()); };
  const onPageError = (error) => pageErrors.push(String(error));
  page.on("console", onConsole);
  page.on("pageerror", onPageError);
  const response = await page.goto(`${base}${path}`, { waitUntil: "networkidle", timeout: 30000 });
  if (response?.status() !== 200) failures.push(`${path}: ${response?.status()}`);
  await page.evaluate(async () => {
    for (const img of document.images) {
      img.scrollIntoView({ block: "center" });
      try { await img.decode(); } catch {}
    }
  });
  const state = await page.evaluate(() => ({
    images: [...document.images].map((img) => ({ src: img.currentSrc, complete: img.complete, width: img.naturalWidth, height: img.naturalHeight, visible: Boolean(img.getClientRects().length) })),
    links: [...document.querySelectorAll('a[href^="/"]')].map((a) => a.getAttribute("href")),
    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth
  }));
  imageCount += state.images.length;
  for (const image of state.images) if (!image.complete || !image.width || !image.height || !image.visible) failures.push(`${path}: broken image ${JSON.stringify(image)}`);
  for (const link of state.links) if (link && !link.startsWith("/#") && !link.startsWith("/checkout?")) internalLinks.add(link);
  if (state.overflow > 1) failures.push(`${path}: ${state.overflow}px overflow`);
  if (pageErrors.length) failures.push(`${path}: console ${pageErrors.join(" | ")}`);
  page.off("console", onConsole);
  page.off("pageerror", onPageError);
}

for (const link of internalLinks) {
  const response = await api.get(link, { maxRedirects: 0 });
  if (response.status() !== 200) failures.push(`internal link ${link}: ${response.status()}`);
}

console.log(JSON.stringify({ pages: paths.length, articlePages: paths.length - 1, imageElementsDecoded: imageCount, internalDestinationsChecked: internalLinks.size, failures }, null, 2));
await page.close();
await browser.close();
await api.dispose();
if (failures.length) process.exit(1);
