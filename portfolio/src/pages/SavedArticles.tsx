import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import PageHeader from "../components/PageHeader";
import { BookmarkButton, getSavedArticleSlugs } from "../components/blog/BookmarkButton";
import { articles } from "../data/articles";
import "../components/blog/BookmarkButton.css";
import "./SavedArticles.css";

export default function SavedArticles() {
  const [saved, setSaved] = useState<string[]>([]);
  useEffect(() => {
    const refresh = () => setSaved(getSavedArticleSlugs());
    refresh();
    window.addEventListener("portfolio:bookmarks-changed", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener("portfolio:bookmarks-changed", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, []);
  const items = articles.filter((article) => saved.includes(article.slug));

  return <div className="saved-articles">
    <PageHeader eyebrow="Your reading list" title="Saved articles." sub="Articles you have bookmarked on this device." />
    <main className="container saved-articles__main">
      {items.length ? <div>{items.map((article) => <article key={article.slug}>
        <div><span>{article.category} · {article.readingTime}</span><h2><Link to={`/blog/${article.slug}`}>{article.title}</Link></h2><p>{article.excerpt}</p></div>
        <BookmarkButton slug={article.slug} title={article.title} />
      </article>)}</div> : <div className="saved-articles__empty"><p>No saved articles yet.</p><Link to="/blog">Browse the blog</Link></div>}
    </main>
  </div>;
}
