import { useState } from "react";
import type { ArticleRecord } from "../../data/articles";
import "./ArticleHistory.css";

function formatDate(value?: string) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : new Intl.DateTimeFormat("en", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(date);
}
export function ArticleHistory({ article }: { article: ArticleRecord }) {
  const [open, setOpen] = useState(false);
  const published = formatDate(article.publishedAt);
  const updated = formatDate(article.updatedAt);
  const changes = article.changelog ?? [];

  return <section className="article-history" aria-label="Article publication history">
    <div className="article-history__dates">
      {<span>Published {published ? <time dateTime={article.publishedAt}>{published}</time> : "date not recorded"}</span>}
      {<span>Updated {updated ? <time dateTime={article.updatedAt}>{updated}</time> : "date not recorded"}</span>}
    </div>
    {changes.length > 0 ? <div className="article-history__changes">
      <button type="button" aria-expanded={open} onClick={() => setOpen((value) => !value)}>{open ? "Hide" : "View"} change history ({changes.length})</button>
      {open && <ol>{changes.map((change, index) => <li key={change.date + index}><time dateTime={change.date}>{formatDate(change.date) ?? change.date}</time><p>{change.summary}</p></li>)}</ol>}
    </div> : <span className="article-history__empty">No change notes recorded yet</span>}
    </div>}
  </section>;
}
