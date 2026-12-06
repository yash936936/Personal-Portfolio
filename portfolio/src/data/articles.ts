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
}

type ArticleComponent = ComponentType<Record<string, unknown>>;
type ArticleContent = ArticleComponent | LazyExoticComponent<ArticleComponent>;

export interface ArticleRecord extends ArticleMetadata {
  Content: ArticleContent;
}

const articleGlob = "../../content/articles/*.mdx";
const clientModules = import.meta.glob<{ default: ArticleComponent }>(articleGlob);
const serverModules = import.meta.glob<{ default: ArticleComponent }>(articleGlob, {
  eager: true,
});

export const allArticleMetadata = metadata as ArticleMetadata[];
export const articles: ArticleRecord[] = allArticleMetadata
  .filter((article) => article.published)
  .map((article) => {
    const modulePath = "../../content/articles/" + article.slug + ".mdx";
    const loadModule = clientModules[modulePath];
    const serverModule = serverModules[modulePath];

    if (import.meta.env.SSR) {
      if (!serverModule) throw new Error("Missing MDX content for article: " + article.slug);
      return { ...article, Content: serverModule.default };
    }

    if (!loadModule) throw new Error("Missing MDX content for article: " + article.slug);
    return { ...article, Content: lazy(loadModule) };
  })
  .sort((a, b) =>
    Number(Boolean(b.featured)) - Number(Boolean(a.featured)) ||
    a.title.localeCompare(b.title),
  );

export const getArticle = (slug: string) =>
  articles.find((article) => article.slug === slug);
