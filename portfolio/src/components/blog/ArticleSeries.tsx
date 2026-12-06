import { Link } from "react-router-dom";
import { articles } from "../../data/articles";
import "./ArticleSeries.css";

const paths: Record<string, { title: string; description: string; stages: { title: string; description: string; slug: string | null }[] }> = {
  "agent-memory-engineering": {
    title: "Agent memory engineering",
    description: "A learning path from retrieval foundations to architecture, implementation and evaluation.",
    stages: [
      { title: "Fundamentals", description: "Embeddings, vector search and retrieval basics", slug: null },
      { title: "Architecture", description: "Memory structure, graph relationships and provenance", slug: "why-agent-memory-needs-more-than-semantic-search" },
      { title: "Implementation", description: "Storage, indexing, lifecycle and retrieval workflows", slug: null },
      { title: "Evaluation", description: "Temporal accuracy, multi-hop retrieval and abstention", slug: null },
    ],
  },
};

export function ArticleSeries({ seriesId, currentSlug }: { seriesId: string; currentSlug: string }) {
  const series = paths[seriesId];
  if (!series) return null;
  const available = new Set(articles.map((article) => article.slug));

  return <section className="article-series" aria-label="Article series">
    <header><span>LEARNING PATH</span><h2>{series.title}</h2><p>{series.description}</p></header>
    <ol>{series.stages.map((stage, index) => {
      const isCurrent = stage.slug === currentSlug;
      const exists = Boolean(stage.slug && available.has(stage.slug));
      return <li key={stage.title} className={isCurrent ? "is-current" : ""}>
        <span>{String(index + 1).padStart(2, "0")}</span>
        <div><strong>{stage.title}</strong><p>{stage.description}</p></div>
        {exists && stage.slug ? <Link to={`/blog/${stage.slug}`}>{isCurrent ? "Reading" : "Read article"}</Link> : <small>Planned</small>}
      </li>;
    })}</ol>
  </section>;
}
