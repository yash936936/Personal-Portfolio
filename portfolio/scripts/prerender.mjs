import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import React from "react";
import { renderToString } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { createServer } from "vite";

const root = process.cwd();
const dist = resolve(root, "dist");
const template = await readFile(resolve(dist, "index.html"), "utf8");
const vite = await createServer({
  configFile: resolve(root, "vite.config.ts"),
  mode: "production",
  server: { middlewareMode: true },
  appType: "custom",
  resolve: {
    alias: [
      { find: "@/data/articles", replacement: resolve(root, "src/data/articles.server.ts") },
      { find: "@", replacement: resolve(root, "src") },
    ],
  },
});

const escapeHtml = (value) =>
  String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");

function buildHead(seo) {
  const jsonLd = JSON.stringify(seo.structuredData).replaceAll("<", "\\u003c");
  return [
    "<title>" + escapeHtml(seo.title) + "</title>",
    '<meta name="description" content="' + escapeHtml(seo.description) + '" />',
    '<meta name="robots" content="' + escapeHtml(seo.robots) + '" />',
    '<link rel="canonical" href="' + escapeHtml(seo.canonical) + '" />',
    '<meta property="og:type" content="' + escapeHtml(seo.ogType) + '" />',
    '<meta property="og:site_name" content="Yash Malik" />',
    '<meta property="og:title" content="' + escapeHtml(seo.title) + '" />',
    '<meta property="og:description" content="' + escapeHtml(seo.description) + '" />',
    '<meta property="og:url" content="' + escapeHtml(seo.canonical) + '" />',
    '<meta property="og:image" content="' + escapeHtml(seo.image) + '" />',
    '<meta property="og:image:alt" content="' + escapeHtml(seo.imageAlt) + '" />',
    '<meta property="og:image:type" content="image/svg+xml" />',
    '<meta property="og:image:width" content="1200" />',
    '<meta property="og:image:height" content="630" />',
    '<meta name="twitter:card" content="summary_large_image" />',
    '<meta name="twitter:title" content="' + escapeHtml(seo.title) + '" />',
    '<meta name="twitter:description" content="' + escapeHtml(seo.description) + '" />',
    '<meta name="twitter:image" content="' + escapeHtml(seo.image) + '" />',
    '<script id="portfolio-structured-data" type="application/ld+json">' + jsonLd + "</script>",
  ].join("\n    ");
}

try {
  const [{ default: App }, { getPageSEO, getStaticPaths }, { articles }, { projects }] =
    await Promise.all([
      vite.ssrLoadModule("/src/App.tsx"),
      vite.ssrLoadModule("/src/data/seo.ts"),
      vite.ssrLoadModule("/src/data/articles.server.ts"),
      vite.ssrLoadModule("/src/data/content.ts"),
    ]);

  const routes = new Set([
    ...getStaticPaths(),
    ...articles.map((article) => "/blog/" + article.slug),
    ...projects.map((project) => "/work/" + project.slug),
  ]);

  for (const pathname of [...routes].sort()) {
    const markup = renderToString(
      React.createElement(
        MemoryRouter,
        { initialEntries: [pathname] },
        React.createElement(App),
      ),
    );
    const seo = getPageSEO(pathname);
    const head = buildHead(seo);
    const html = template
      .replace(/<!-- SEO_META_START -->[\s\S]*?<!-- SEO_META_END -->/, "<!-- SEO_META_START -->\n    " + head + "\n    <!-- SEO_META_END -->")
      .replace('<div id="root"></div>', '<div id="root">' + markup + "</div>");

    if (html === template) {
      throw new Error("Failed to inject page metadata for " + pathname);
    }

    const output = pathname === "/"
      ? resolve(dist, "index.html")
      : resolve(dist, pathname.slice(1) + ".html");
    await mkdir(dirname(output), { recursive: true });
    await writeFile(output, html);
    console.log("Prerendered " + pathname);
  }

  const notFound = [
    "<!doctype html>",
    '<html lang="en">',
    "<head>",
    '  <meta charset="UTF-8" />',
    '  <meta name="viewport" content="width=device-width, initial-scale=1.0" />',
    '  <meta name="robots" content="noindex, follow" />',
    "  <title>Page not found | Yash Malik</title>",
    '  <meta name="description" content="The requested page could not be found. Browse work, blog or about." />',
    '  <link rel="canonical" href="https://yash-malik.vercel.app/404" />',
    "  <style>",
    "    *{box-sizing:border-box}body{margin:0;min-height:100vh;display:grid;place-items:center;padding:2rem;background:#faf9f5;color:#202421;font-family:Inter,Arial,sans-serif}",
    "    main{width:min(100%,680px)}small{color:#668d83;letter-spacing:.16em;font-weight:700}h1{font-family:Georgia,serif;font-size:clamp(2.4rem,7vw,5rem);font-weight:500;line-height:1.02;margin:1.2rem 0}p{color:#626b65;line-height:1.7}a{display:inline-block;margin-top:1rem;padding:.8rem 1.1rem;border-radius:999px;background:#263b35;color:#fff;text-decoration:none}",
    "  </style>",
    "</head>",
    '<body><main><small>404 / ROUTE NOT FOUND</small><h1>This page has crossed the event horizon.</h1><p>The page may have moved, disappeared, or never existed. Return to the portfolio and continue exploring.</p><a href="/">Back to home</a></main></body>',
    "</html>",
  ].join("\n");
  await writeFile(resolve(dist, "404.html"), notFound);
  console.log("Generated custom 404 page");
} finally {
  await vite.close();
}
