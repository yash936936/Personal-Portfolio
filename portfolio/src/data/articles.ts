import type { ComponentType } from "react";
import metadata from "../../content/articles/index.json";

export interface ArticleMetadata {
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  readingTime: string;
  published: boolean;
  featured?: boolean;
  tags: string[];
  relatedWork?: Array<{ label: string; slug: string }>;
}

export interface ArticleRecord extends ArticleMetadata {
  Content: ComponentType<Record<string, unknown>>;
}

const modules = import.meta.glob<{ default: ComponentType<Record<string, unknown>> }>(
  "../../content/articles/*.mdx",
  { eager: true },
);

export const allArticleMetadata = metadata as ArticleMetadata[];
export const articles: ArticleRecord[] = allArticleMetadata
  .filter((article) => article.published)
  .map((article) => {
    const module = modules[`../../content/articles/${article.slug}.mdx`];
    if (!module) throw new Error(`Missing MDX content for article: ${article.slug}`);
    return { ...article, Content: module.default };
  })
  .sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)) || a.title.localeCompare(b.title));

export const getArticle = (slug: string) => articles.find((article) => article.slug === slug);
