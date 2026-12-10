import { useMemo, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import PageHeader from "../components/PageHeader";
import ScrollProgress from "../components/ScrollProgress";
import Reveal from "../components/Reveal";
import ArticleLayout from "../components/blog/ArticleLayout";
import { articles } from "@/data/articles";
import "katex/dist/katex.min.css";
import "highlight.js/styles/github-dark.css";
import "./Blog.css";

function formatPublishedDate(value?: string) {
  if (!value) return null;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? null : new Intl.DateTimeFormat("en", {
    day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
  }).format(date);
}

export default function Blog() {
  const { slug } = useParams();
  const [activeCategory, setActiveCategory] = useState("All");
  const [searchTerm, setSearchTerm] = useState("");
  const article = slug ? articles.find((item) => item.slug === slug) : undefined;
  const categories = ["All", ...Array.from(new Set(articles.map((item) => item.category)))];
  const visibleArticles = useMemo(() => articles.filter((item) =>
    (activeCategory === "All" || item.category === activeCategory) &&
    (searchTerm.trim() === "" || [item.title, item.excerpt, item.category, ...item.tags].join(" ").toLowerCase().includes(searchTerm.trim().toLowerCase()))
  ), [activeCategory, searchTerm]);

  if (slug) return article ? <ArticleLayout article={article} /> : <Navigate to="/blog" replace />;

  return <div className="blog-page">
    <ScrollProgress />
    <PageHeader eyebrow="Research & Engineering" title="Notes on AI systems and engineering." sub="Technical writing on agentic systems, retrieval, evaluation and software architecture." />
    <section className="container blog-list" aria-label="Research and engineering articles">
      <label className="blog-search"><span className="sr-only">Search articles</span><input type="search" value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="Search articles, topics or tags..." /></label>
      {categories.length > 1 && <div className="writing-filters" aria-label="Filter articles by topic">
        {categories.map((category) => <button type="button" key={category} className={activeCategory === category ? "writing-filter writing-filter--active" : "writing-filter"} onClick={() => setActiveCategory(category)} aria-pressed={activeCategory === category}>{category}</button>)}
      </div>}
      <p className="blog-results" aria-live="polite">{visibleArticles.length} {visibleArticles.length === 1 ? "article" : "articles"}</p>
      {visibleArticles.length ? <div className="blog-list__rows">
        {visibleArticles.map((item, index) => <Reveal key={item.slug} delay={index * 60}>
          <article className="blog-row">
            <div className="blog-row__content">
              <div className="blog-card__meta"><span>{item.category}</span><span>{formatPublishedDate(item.publishedAt) ? `Published ${formatPublishedDate(item.publishedAt)}` : item.readingTime}</span><span>{item.readingTime}</span></div>
              <h2><Link to={`/blog/${item.slug}`}>{item.title}</Link></h2>
              <p>{item.excerpt}</p>
              <div className="blog-card__tags">{item.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
            </div>
          </article>
        </Reveal>)}
      </div> : <p className="blog-empty">No published articles yet. Drafts stay out of the public listing until they are marked as published in the article index.</p>}
    </section>
  </div>;
}
