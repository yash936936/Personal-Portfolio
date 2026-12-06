import { mkdir, readFile, writeFile } from "node:fs/promises";

const site = "https://yash-malik.vercel.app";
const articles = JSON.parse(await readFile(new URL("../content/articles/index.json", import.meta.url), "utf8"));
const published = articles.filter((article) => article.published);
const contentSource = await readFile(new URL("../src/data/content.ts", import.meta.url), "utf8");

const projectSlugs = [
  ...contentSource.matchAll(/slug:\s*"([^"]+)"/g),
].map((match) => match[1]);

const xml = (value) => String(value)
  .replaceAll("&", "&amp;")
  .replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;")
  .replaceAll('"', "&quot;")
  .replaceAll("'", "&apos;");

const svgText = xml;

function wrapTitle(value, maxChars = 31) {
  const words = value.split(/\s+/);
  const lines = [];
  let line = "";
  for (const word of words) {
    const next = line ? line + " " + word : word;
    if (next.length > maxChars && line) {
      lines.push(line);
      line = word;
    } else {
      line = next;
    }
  }
  if (line) lines.push(line);
  return lines.slice(0, 3);
}

function articleSocialImage(article) {
  const title = wrapTitle(article.title).map((line, index) =>
    '<text x="82" y="' + (270 + index * 78) + '" font-family="Arial, Helvetica, sans-serif" font-size="66" font-weight="600" fill="#202a26">' + svgText(line) + "</text>",
  );
  return [
    '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">',
    '  <rect width="1200" height="630" fill="#f7f5ee"/>',
    '  <path d="M0 0h1200v16H0z" fill="#78a99d"/>',
    '  <circle cx="1080" cy="90" r="230" fill="#dfeae4" opacity=".7"/>',
    '  <circle cx="1090" cy="90" r="145" fill="none" stroke="#9dbdb2" stroke-width="2" opacity=".65"/>',
    '  <text x="82" y="105" font-family="Arial, Helvetica, sans-serif" font-size="23" font-weight="700" letter-spacing="5" fill="#52796e">YASH MALIK / RESEARCH &amp; ENGINEERING</text>',
    '  <path d="M82 145h1000" stroke="#c8d4cd" stroke-width="2"/>',
    ...title,
    '  <text x="84" y="535" font-family="Arial, Helvetica, sans-serif" font-size="24" fill="#5b6861">' + svgText(article.category) + '  ·  ' + svgText(article.readingTime) + "</text>",
    '  <text x="84" y="582" font-family="Arial, Helvetica, sans-serif" font-size="18" letter-spacing="2" fill="#52796e">YASH-MALIK.VERCEL.APP</text>',
    "</svg>",
  ].join("\n");
}

const rssItems = published.map((article) => [
  "    <item>",
  "      <title>" + xml(article.title) + "</title>",
  "      <link>" + site + "/blog/" + article.slug + "</link>",
  "      <guid>" + site + "/blog/" + article.slug + "</guid>",
  "      <description>" + xml(article.excerpt) + "</description>",
  "      <category>" + xml(article.category) + "</category>",
  "    </item>",
].join("\n")).join("\n");

const rss = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<rss version="2.0">',
  "  <channel>",
  "    <title>Research &amp; Engineering | Yash Malik</title>",
  "    <link>" + site + "/blog</link>",
  "    <description>Technical writing on AI systems and engineering.</description>",
  "    <language>en</language>",
  rssItems,
  "  </channel>",
  "</rss>",
].join("\n");

const sitemapEntries = [
  site + "/",
  site + "/work",
  ...projectSlugs.map((slug) => site + "/work/" + slug),
  site + "/blog",
  ...published.map((article) => site + "/blog/" + article.slug),
  site + "/services/ai",
  site + "/services/web",
  site + "/services/infrastructure",
  site + "/about",
  site + "/contact",
  site + "/mentions-legales",
];

const sitemap = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...sitemapEntries.map((url) => "  <url><loc>" + xml(url) + "</loc></url>"),
  "</urlset>",
].join("\n");

const socialDirectory = new URL("../public/og/blog/", import.meta.url);
await mkdir(socialDirectory, { recursive: true });
await Promise.all([
  ...published.map((article) =>
    writeFile(new URL(article.slug + ".svg", socialDirectory), articleSocialImage(article)),
  ),
  writeFile(new URL("../public/rss.xml", import.meta.url), rss),
  writeFile(new URL("../public/sitemap.xml", import.meta.url), sitemap),
  writeFile(
    new URL("../public/robots.txt", import.meta.url),
    "User-agent: *\nAllow: /\n\nSitemap: " + site + "/sitemap.xml\n",
  ),
]);

console.log("Generated editorial RSS, sitemap, robots.txt and " + published.length + " article social images.");
