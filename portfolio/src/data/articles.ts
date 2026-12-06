import { lazy, type ComponentType, type LazyExoticComponent } from "react";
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
  publishedAt?: string;
  updatedAt?: string;
  changelog?: Array<{ date: string; summary: string }>;
  seriesId?: string;
  seriesOrder?: number;
}

type ArticleComponent = ComponentType<Record<string, unknown>>;

export interface ArticleRecord extends ArticleMetadata {
  Content: LazyExoticComponent<ArticleComponent>;
}

const modules = import.meta.glob<{ default: ArticleComponent }>(
  "../../content/articles/*.mdx",
);

export const allArticleMetadata = metadata as ArticleMetadata[];
export const articles: ArticleRecord[] = allArticleMetadata
  .filter((article) => article.published)
  .map((article) => {
    const loadModule = modules["../../content/articles/" + article.slug + ".mdx"];
    if (!loadModule) throw new Error("Missing MDX content for article: " + article.slug);
    return { ...article, Content: lazy(loadModule) };
  })
  .sort((a, b) =>
    Number(Boolean(b.featured)) - Number(Boolean(a.featured)) ||
    a.title.localeCompare(b.title),
  );

export const getArticle = (slug: string) =>
  articles.find((article) => article.slug === slug);
