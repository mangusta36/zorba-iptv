import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { extname, join } from "node:path";
import articles from "../src/config/blog-data.json" with { type: "json" };

const editorialWordWarning = 1800;
const routes = new Set([
  "/", "/about", "/blog", "/contact", "/faq", "/free-trial", "/pricing",
  "/privacy-policy", "/refund-policy", "/reseller", "/terms-and-conditions"
]);
const slugs = new Set();
const seoTitles = new Map();
const descriptions = new Map();
const paragraphs = new Map();
const rows = [];
const errors = [];
const warnings = [];

for (const article of articles) {
  if (!article.slug) {
    errors.push("Article is missing a slug");
    continue;
  }
  if (slugs.has(article.slug)) errors.push(`Duplicate slug: ${article.slug}`);
  slugs.add(article.slug);
  routes.add(`/blog/${article.slug}`);
}

for (const article of articles) {
  validateRequiredContent(article);
  validateSeo(article);
  validateImages(article);
  validateLinks(article);
  validateSources(article);
  validateDates(article);

  const words = countWords(collectVisibleArticleText(article));
  const status = words < editorialWordWarning ? "WARNING" : "PASS";
  rows.push({ title: article.title, slug: article.slug, words, status });
  if (status === "WARNING") {
    warnings.push(`${article.slug} has ${words} visible editorial words; review intent coverage instead of expanding to a fixed length.`);
  }

  for (const paragraph of collectParagraphs(article)) {
    const normalized = paragraph.toLowerCase().replace(/\s+/g, " ").trim();
    if (normalized.length > 180) {
      const owners = paragraphs.get(normalized) || [];
      owners.push(article.slug);
      paragraphs.set(normalized, owners);
    }
  }
}

for (const [paragraph, owners] of paragraphs) {
  const uniqueOwners = [...new Set(owners)];
  if (uniqueOwners.length > 1) {
    errors.push(`Repeated long paragraph in ${uniqueOwners.join(", ")}: ${paragraph.slice(0, 90)}...`);
  }
}

const markdown = [
  "| Article | Slug | Visible Editorial Words | Status |",
  "| --- | --- | ---: | --- |",
  ...rows.map((row) => `| ${row.title} | ${row.slug} | ${row.words} | ${row.status} |`)
].join("\n");

console.log(markdown);
if (warnings.length) {
  console.warn("\nEditorial warnings:");
  warnings.forEach((warning) => console.warn(`- ${warning}`));
}
if (errors.length) {
  console.error("\nErrors:");
  errors.forEach((error) => console.error(`- ${error}`));
  process.exitCode = 1;
}

const report = [
  markdown,
  "",
  warnings.length ? `Warnings:\n${warnings.map((warning) => `- ${warning}`).join("\n")}` : "Warnings: none",
  "",
  errors.length ? `Errors:\n${errors.map((error) => `- ${error}`).join("\n")}` : "Errors: none",
  ""
].join("\n");
writeFileSync("blog-verification-results.md", report);

function validateRequiredContent(article) {
  const requiredStrings = [
    "slug", "title", "seoTitle", "description", "ogTitle", "ogDescription", "category",
    "primaryKeyword", "author", "publishedAt", "modifiedAt"
  ];
  for (const field of requiredStrings) {
    if (typeof article[field] !== "string" || !article[field].trim()) {
      errors.push(`${article.slug || "Unknown article"} is missing required field: ${field}`);
    }
  }
  if (!Array.isArray(article.intro) || article.intro.length === 0) errors.push(`${article.slug} is missing its introduction`);
  if (!Array.isArray(article.sections) || article.sections.length === 0) {
    errors.push(`${article.slug} has no sections`);
  } else {
    const sectionIds = new Set();
    for (const section of article.sections) {
      if (!section.id || !section.title || !Array.isArray(section.blocks) || section.blocks.length === 0) {
        errors.push(`${article.slug} has an incomplete section: ${section.id || section.title || "unknown"}`);
      }
      if (sectionIds.has(section.id)) errors.push(`${article.slug} has duplicate section id: ${section.id}`);
      sectionIds.add(section.id);
    }
  }
  if (!Array.isArray(article.faq) || article.faq.length < 5) {
    errors.push(`${article.slug} must include at least five visible FAQs`);
  } else {
    for (const item of article.faq) {
      if (!item.question?.trim() || !item.answer?.trim()) errors.push(`${article.slug} has an incomplete FAQ`);
    }
  }
}

function validateSeo(article) {
  if (article.seoTitle && (article.seoTitle.length < 30 || article.seoTitle.length > 65)) {
    errors.push(`${article.slug} SEO title length is ${article.seoTitle.length}; expected 30-65 characters`);
  }
  if (article.description && (article.description.length < 110 || article.description.length > 170)) {
    errors.push(`${article.slug} meta description length is ${article.description.length}; expected 110-170 characters`);
  }
  rememberUnique(seoTitles, article.seoTitle, article.slug, "SEO title");
  rememberUnique(descriptions, article.description, article.slug, "meta description");
}

function rememberUnique(map, value, slug, label) {
  if (!value) return;
  const owner = map.get(value);
  if (owner) errors.push(`Duplicate ${label} in ${owner} and ${slug}`);
  else map.set(value, slug);
}

function validateImages(article) {
  if (!article.images?.hero) {
    errors.push(`${article.slug} is missing a hero image`);
    return;
  }
  const inline = Array.isArray(article.images.inline) ? article.images.inline : [];
  if (inline.length > 0 && inline.length !== article.sections.length) {
    errors.push(`${article.slug} has ${inline.length} inline images for ${article.sections.length} sections`);
  }
  validateImage(article.images.hero, article.slug, "hero", 1200, 630);
  inline.forEach((image, index) => validateImage(image, article.slug, `inline image ${index + 1}`, 800, 500));
}

function validateImage(image, slug, label, expectedWidth, expectedHeight) {
  if (!image?.src || !image?.alt?.trim()) {
    errors.push(`${slug} ${label} is missing a source or meaningful alt text`);
    return;
  }
  if (extname(image.src).toLowerCase() !== ".webp") errors.push(`${slug} ${label} must use WebP: ${image.src}`);
  if (image.width !== expectedWidth || image.height !== expectedHeight) {
    errors.push(`${slug} ${label} declares ${image.width}x${image.height}; expected ${expectedWidth}x${expectedHeight}`);
  }
  const path = join(process.cwd(), "public", image.src);
  if (!existsSync(path)) {
    errors.push(`Missing image in ${slug}: ${image.src}`);
    return;
  }
  try {
    const dimensions = readWebpDimensions(readFileSync(path));
    if (!dimensions) errors.push(`${slug} ${label} is not a readable WebP: ${image.src}`);
    else if (dimensions.width !== expectedWidth || dimensions.height !== expectedHeight) {
      errors.push(`${slug} ${label} file is ${dimensions.width}x${dimensions.height}; expected ${expectedWidth}x${expectedHeight}: ${image.src}`);
    }
  } catch (error) {
    errors.push(`${slug} ${label} could not be inspected (${error.message}): ${image.src}`);
  }
}

function readWebpDimensions(buffer) {
  if (buffer.length < 30 || buffer.toString("ascii", 0, 4) !== "RIFF" || buffer.toString("ascii", 8, 12) !== "WEBP") return null;
  let offset = 12;
  while (offset + 8 <= buffer.length) {
    const type = buffer.toString("ascii", offset, offset + 4);
    const size = buffer.readUInt32LE(offset + 4);
    const data = offset + 8;
    if (data + size > buffer.length) return null;
    if (type === "VP8X" && size >= 10) {
      return { width: 1 + buffer.readUIntLE(data + 4, 3), height: 1 + buffer.readUIntLE(data + 7, 3) };
    }
    if (type === "VP8 " && size >= 10) {
      for (let index = data; index + 7 < data + size; index += 1) {
        if (buffer[index] === 0x9d && buffer[index + 1] === 0x01 && buffer[index + 2] === 0x2a) {
          return { width: buffer.readUInt16LE(index + 3) & 0x3fff, height: buffer.readUInt16LE(index + 5) & 0x3fff };
        }
      }
    }
    if (type === "VP8L" && size >= 5 && buffer[data] === 0x2f) {
      const bits = buffer.readUInt32LE(data + 1);
      return { width: (bits & 0x3fff) + 1, height: ((bits >>> 14) & 0x3fff) + 1 };
    }
    offset = data + size + (size % 2);
  }
  return null;
}

function validateLinks(article) {
  for (const href of collectHrefs([article.intro, article.sections])) {
    if (href.startsWith("/") && !routes.has(href)) errors.push(`Dead internal link in ${article.slug}: ${href}`);
  }
  if (!Array.isArray(article.related)) return;
  const related = new Set();
  for (const slug of article.related) {
    if (slug === article.slug) errors.push(`${article.slug} links to itself as a related article`);
    if (!slugs.has(slug)) errors.push(`Dead related article in ${article.slug}: ${slug}`);
    if (related.has(slug)) errors.push(`Duplicate related article in ${article.slug}: ${slug}`);
    related.add(slug);
  }
}

function collectHrefs(value, found = []) {
  if (Array.isArray(value)) value.forEach((item) => collectHrefs(item, found));
  else if (value && typeof value === "object") {
    if (typeof value.href === "string") found.push(value.href);
    Object.values(value).forEach((item) => collectHrefs(item, found));
  }
  return found;
}

function validateSources(article) {
  if (!Array.isArray(article.sources) || article.sources.length === 0) {
    errors.push(`${article.slug} has no research sources`);
    return;
  }
  for (const source of article.sources) {
    if (!source.label?.trim()) errors.push(`${article.slug} has a source without a label`);
    try {
      const url = new URL(source.url);
      if (url.protocol !== "https:") errors.push(`${article.slug} source is not HTTPS: ${source.url}`);
    } catch {
      errors.push(`${article.slug} has an invalid source URL: ${source.url}`);
    }
  }
}

function validateDates(article) {
  const published = Date.parse(article.publishedAt);
  const modified = Date.parse(article.modifiedAt);
  if (Number.isNaN(published) || Number.isNaN(modified)) errors.push(`${article.slug} has an invalid publication or modification date`);
  else if (modified < published) errors.push(`${article.slug} modification date predates publication`);
}

function collectVisibleArticleText(article) {
  const visible = [article.title];
  for (const block of article.intro || []) visible.push(...visibleBlockText(block));
  for (const section of article.sections || []) {
    visible.push(section.title);
    for (const block of section.blocks || []) visible.push(...visibleBlockText(block));
  }
  for (const image of article.images?.inline || []) if (image.caption) visible.push(image.caption);
  for (const item of article.faq || []) visible.push(item.question, item.answer);
  for (const source of article.sources || []) visible.push(source.label);
  return visible.filter(Boolean).join(" ");
}

function visibleBlockText(block) {
  if (typeof block === "string") return [block];
  if (!block || typeof block !== "object") return [];
  if (block.type === "rich") return [block.parts.map((part) => (typeof part === "string" ? part : part.label || "")).join("")];
  if (block.type === "list") return [block.title, ...(block.items || [])].filter(Boolean);
  if (block.type === "table") return [block.caption, ...(block.headers || []), ...(block.rows || []).flat()].filter(Boolean);
  if (block.type === "callout") return [block.title, block.text].filter(Boolean);
  return [];
}

function countWords(text) {
  return (text.match(/[\p{L}\p{N}]+(?:['’\-][\p{L}\p{N}]+)*/gu) || []).length;
}

function collectParagraphs(article) {
  const found = [];
  for (const block of article.intro || []) pushParagraph(block, found);
  for (const section of article.sections || []) for (const block of section.blocks || []) pushParagraph(block, found);
  for (const item of article.faq || []) found.push(item.answer);
  return found;
}

function pushParagraph(block, found) {
  if (typeof block === "string") found.push(block);
  else if (block?.type === "rich") found.push(visibleBlockText(block).join(" "));
  else if (block?.type === "callout") found.push(`${block.title} ${block.text}`);
}
