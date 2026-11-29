import { Link } from "react-router-dom";
import PageHeader from "../PageHeader";
import ScrollProgress from "../ScrollProgress";
import type { ArticleRecord } from "../../data/articles";

interface ArticleLayoutProps { article: ArticleRecord; }

export default function ArticleLayout({ article }: ArticleLayoutProps) {
  const Content = article.Content;
  return <div className="blog-page">
    <ScrollProgress />
    <PageHeader eyebrow={article.category} title={article.title} sub={article.excerpt} />
    <article className="container blog-article">
      <nav className="blog-breadcrumbs" aria-label="Breadcrumb">
        <Link to="/">Home</Link><span aria-hidden="true">/</span><Link to="/blog">Blog</Link><span aria-hidden="true">/</span><span aria-current="page">{article.title}</span>
      </nav>
      <div className="blog-article__meta"><span>{article.readingTime}</span>{article.tags.map((tag) => <span key={tag}>{tag}</span>)}</div>
      <nav className="blog-article__toc" aria-label="On this page">
        <span>In this article</span>
        <p>Use the section headings to navigate the article. Each article is written as MDX and supports code, tables, math and diagrams.</p>
      </nav>
      <div className="blog-article__content"><Content /></div>
      {article.relatedWork?.length ? <section className="blog-article__related">
        <h2>Related work</h2>
        <div className="blog-article__related-links">{article.relatedWork.map((item) => <Link key={item.slug} to={`/work/${item.slug}`}>{item.label}</Link>)}</div>
      </section> : null}
      <div className="blog-article__footer-nav"><Link to="/work">Explore work</Link><Link to="/blog" className="blog-article__back">Back to blog</Link></div>
    </article>
  </div>;
}


