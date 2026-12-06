import { Suspense, useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import PageHeader from "../PageHeader";
import ScrollProgress from "../ScrollProgress";
import type { ArticleRecord } from "../../data/articles";
import ArticleReadAloud from "./ArticleReadAloud";
import { BookmarkButton } from "./BookmarkButton";
import { ArticleHistory } from "./ArticleHistory";
import { ArticleSeries } from "./ArticleSeries";
import "./BookmarkButton.css";
import "./ArticleReadAloud.css";

interface ArticleLayoutProps { article: ArticleRecord; }
interface ArticleSection { id: string; title: string; }

function headingId(value: string) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export default function ArticleLayout({ article }: ArticleLayoutProps) {
  const Content = article.Content;
  const contentRef = useRef<HTMLDivElement>(null);
  const [sections, setSections] = useState<ArticleSection[]>([]);

  useEffect(() => {
    const root = contentRef.current;
    if (!root) return;

    const updateSections = () => {
      const usedIds = new Set<string>();
      const nextSections = Array.from(root.querySelectorAll("h2"))
        .map((heading) => {
          const title = heading.textContent?.trim() ?? "";
          if (!title) return null;

          const baseId = heading.id || headingId(title) || "section";
          let id = baseId;
          let suffix = 2;
          while (usedIds.has(id)) {
            id = `${baseId}-${suffix}`;
            suffix += 1;
          }
          usedIds.add(id);
          if (heading.id !== id) heading.id = id;
          return { id, title };
        })
        .filter((section): section is ArticleSection => section !== null);

      setSections((current) => {
        if (
          current.length === nextSections.length &&
          current.every((section, index) =>
            section.id === nextSections[index]?.id &&
            section.title === nextSections[index]?.title
          )
        ) return current;
        return nextSections;
      });
    };

    const observer = new MutationObserver(updateSections);
    observer.observe(root, { childList: true, subtree: true, characterData: true });
    const frame = window.requestAnimationFrame(updateSections);

    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [article.slug]);

  return <div className="blog-page">
    <ScrollProgress />
    <PageHeader eyebrow={article.category} title={article.title} sub={article.excerpt} />
    <article className="container blog-article">
      <nav className="blog-breadcrumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link><span aria-hidden="true">/</span><Link to="/blog">Blog</Link><span aria-hidden="true">/</span><span aria-current="page">{article.title}</span>
      </nav>
      <div className="blog-article__meta"><span>{article.readingTime}</span>{article.tags.map((tag) => <span key={tag}>{tag}</span>)}<BookmarkButton slug={article.slug} title={article.title} /></div>
      <ArticleHistory article={article} />
      <ArticleReadAloud contentRef={contentRef} />
      {sections.length > 2 && <nav className="blog-article__toc" aria-label="On this page">
        <span>On this page</span>
        <ol>
          {sections.map((section) => <li key={section.id}><a href={`#${section.id}`}>{section.title}</a></li>)}
        </ol>
      </nav>}
      <div className="blog-article__content" id="article-content" ref={contentRef}>
        <Suspense fallback={<p role="status">Loading article…</p>}>
          <Content />
        </Suspense>
      </div>
      {article.seriesId && <ArticleSeries seriesId={article.seriesId} currentSlug={article.slug} />}
      {article.relatedWork?.length ? <section className="blog-article__related">
        <h2>Related work</h2>
        <div className="blog-article__related-links">{article.relatedWork.map((item) => <Link key={item.slug} to={`/work/${item.slug}`}>{item.label}</Link>)}</div>
      </section> : null}
      <div className="blog-article__footer-nav"><Link to="/work">Explore work</Link><Link to="/blog" className="blog-article__back">Back to blog</Link></div>
    </article>
  </div>;
}
