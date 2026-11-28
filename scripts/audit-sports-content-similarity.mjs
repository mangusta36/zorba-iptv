const base = process.argv[2] || "http://127.0.0.1:3100";
const sitemap = await fetch(`${base}/sitemap.xml`).then((response) => response.text());
const slugs = [...sitemap.matchAll(/<loc>https:\/\/www\.zorbatv\.us\/blog\/([^<]+)<\/loc>/g)].map((match) => match[1]);
const targetSlugs = new Set(["college-football-playoff-2026-schedule-how-to-watch", "nhl-winter-classic-2027-schedule-how-to-watch"]);
const paragraphs = new Map();

for (const slug of slugs) {
  const html = await fetch(`${base}/blog/${slug}`).then((response) => response.text());
  const found = [...html.matchAll(/<p(?:\s[^>]*)?>([\s\S]*?)<\/p>/g)]
    .map((match) => decode(match[1].replace(/<[^>]+>/g, " ")).replace(/\s+/g, " ").trim())
    .filter((text) => text.length >= 120 && !text.startsWith("These sources were used to verify"));
  paragraphs.set(slug, found);
}

const exact = [];
const near = [];
for (const target of targetSlugs) {
  for (const paragraph of paragraphs.get(target) || []) {
    const normalized = normalize(paragraph);
    for (const [other, values] of paragraphs) {
      if (other === target) continue;
      for (const candidate of values) {
        const otherNormalized = normalize(candidate);
        if (normalized === otherNormalized) exact.push({ target, other, sample: paragraph.slice(0, 100) });
        const score = jaccard(shingles(normalized), shingles(otherNormalized));
        if (score >= 0.55) near.push({ target, other, score: Number(score.toFixed(3)), sample: paragraph.slice(0, 100) });
      }
    }
  }
}

console.log(JSON.stringify({ articlesCompared: slugs.length, targetArticles: targetSlugs.size, exactDuplicateParagraphs: exact, nearDuplicateParagraphsAt055: near }, null, 2));
if (exact.length || near.length) process.exit(1);

function normalize(value) {
  return value.toLowerCase().replace(/[^a-z0-9\s]/g, " ").replace(/\s+/g, " ").trim();
}
function shingles(value) {
  const words = value.split(" ");
  const found = new Set();
  for (let index = 0; index <= words.length - 5; index++) found.add(words.slice(index, index + 5).join(" "));
  return found;
}
function jaccard(left, right) {
  if (!left.size || !right.size) return 0;
  let intersection = 0;
  for (const item of left) if (right.has(item)) intersection++;
  return intersection / (left.size + right.size - intersection);
}
function decode(value) {
  return value.replaceAll("&amp;", "&").replaceAll("&quot;", '"').replaceAll("&#x27;", "'").replaceAll("&nbsp;", " ").replaceAll("&lt;", "<").replaceAll("&gt;", ">");
}
