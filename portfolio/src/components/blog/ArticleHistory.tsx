import type { ArticleRecord } from "../../data/articles";
import "./ArticleHistory.css";

function formatDate(value?: string) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : new Intl.DateTimeFormat("en", {
    day: "numeric", month: "long", year: "numeric", timeZone: "UTC",
  }).format(date);
}

export function ArticleHistory({ article }: { article: ArticleRecord }) {
  const published = formatDate(article.publishedAt);
  const updated = formatDate(article.updatedAt);

  if (!published && !updated) return null;

  return <div className="article-history" aria-label="Article dates">
    {published && <span>Published <time dateTime={article.publishedAt}>{published}</time></span>}
    {updated && <span>Updated <time dateTime={article.updatedAt}>{updated}</time></span>}
  </div>;
}
