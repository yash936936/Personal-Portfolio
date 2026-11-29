import { readFile, writeFile } from "node:fs/promises";

const site = "https://personal-portfolio-yashmalik.vercel.app";
const articles = JSON.parse(await readFile(new URL("../content/articles/index.json", import.meta.url), "utf8"));
const published = articles.filter((article) => article.published);
const contentSource = await readFile(
  new URL("../src/data/content.ts", import.meta.url),
  "utf8",
);

const projectSlugs = [
  ...contentSource.matchAll(/slug:\s*"([^"]+)"/g),
].map((match) => match[1]);
const xml = (value) => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&apos;");

const rssItems = published.map((article) => `    <item>
      <title>${xml(article.title)}</title>
      <link>${site}/blog/${article.slug}</link>
      <guid>${site}/blog/${article.slug}</guid>
      <description>${xml(article.excerpt)}</description>
      <category>${xml(article.category)}</category>
    </item>`).join("\n");

const rss = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0">
  <channel>
    <title>Research &amp; Engineering | Yash Malik</title>
    <link>${site}/blog</link>
    <description>Technical writing on AI systems and engineering.</description>
    <language>en</language>
${rssItems}
  </channel>
</rss>
`;
const sitemapEntries = [
  `${site}/`,
  `${site}/work`,
  ...projectSlugs.map((slug) => `${site}/work/${slug}`),
  `${site}/blog`,
  ...published.map((article) => `${site}/blog/${article.slug}`),
  `${site}/services/ai`,
  `${site}/services/web`,
  `${site}/services/infrastructure`,
  `${site}/about`,
  `${site}/contact`,
  `${site}/mentions-legales`,
];
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${sitemapEntries.map((url) => `  <url><loc>${xml(url)}</loc></url>`).join("\n")}
</urlset>
`;
await Promise.all([
  writeFile(new URL("../public/rss.xml", import.meta.url), rss),
  writeFile(new URL("../public/sitemap.xml", import.meta.url), sitemap),
]);
