import type { ComponentType } from "react";
import metadata from "../../content/articles/index.json";
import type { ArticleMetadata } from "./articles";

type ArticleComponent = ComponentType<Record<string, unknown>>;
type ServerArticleRecord = ArticleMetadata & { Content: ArticleComponent };

const modules = import.meta.glob<{ default: ArticleComponent }>(
  "../../content/articles/*.mdx",
  { eager: true },
);

export const allArticleMetadata = metadata as ArticleMetadata[];
export const articles: ServerArticleRecord[] = allArticleMetadata
  .filter((article) => article.published)
  .map((article) => {
    const module = modules["../../content/articles/" + article.slug + ".mdx"];
    if (!module) throw new Error("Missing MDX content for article: " + article.slug);
    return { ...article, Content: module.default };
  })
  .sort((a, b) =>
    Number(Boolean(b.featured)) - Number(Boolean(a.featured)) ||
    a.title.localeCompare(b.title),
  );

export const getArticle = (slug: string) =>
  articles.find((article) => article.slug === slug);
