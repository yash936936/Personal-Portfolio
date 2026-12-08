import { useEffect, useState } from "react";
import PageHeader from "../components/PageHeader";
import ScrollProgress from "../components/ScrollProgress";
import ContactBand from "../components/sections/ContactBand";
import Reveal from "../components/Reveal";
import { projects } from "../data/content";
import { projectDetails } from "../data/projectDetails";
import { GitHubActivity } from "../components/GitHubActivity";
import RepositoryLink from "../components/RepositoryLink";
import "./Work.css";

const featuredSlugs = ["agm", "sysdesign-ai", "coding-harness"];
const featuredProjects = projects.filter((project) => featuredSlugs.includes(project.slug));
const otherProjects = projects.filter((project) => !featuredSlugs.includes(project.slug));

function FeaturedProject({ slug, index }: { slug: string; index: number }) {
  const project = projects.find((item) => item.slug === slug);
  const detail = projectDetails[slug];
  if (!project || !detail) return null;
  return (
    <Reveal delay={index * 60}>
      <article className="work-feature" id={"work-" + project.slug}>
        <header className="work-feature__header">
          <div><p className="work-eyebrow">{project.category}</p><h2>{project.title}</h2></div>
          <span className="work-feature__status">{project.status}</span>
        </header>
        <p className="work-feature__description">{project.description}</p>
        <div className="work-feature__architecture">
          <div className="work-feature__architecture-copy">
            <p className="work-eyebrow">Architecture</p><h3>{detail.architectureTitle}</h3>
            <p>{detail.architectureIntro}</p>
          </div>
          <figure className="work-feature__diagram">
            <img src={"/architecture/" + project.slug + ".svg"} alt={"Architecture diagram for " + project.title}
              width="1440" height={project.slug === "agm" ? "790" : "700"} loading="lazy" />
          </figure>
        </div>
        <div className="work-feature__flow">
          {detail.flow.map((step) => <div className="work-feature__step" key={step.name}><h4>{step.name}</h4><p>{step.responsibility}</p></div>)}
        </div>
        <div className="work-feature__details">
          {detail.components.map((component) => (
            <section className="work-feature__detail" key={component.heading}>
              <h4>{component.heading}</h4><p>{component.body}</p>
              <ul>{component.points.map((point) => <li key={point}>{point}</li>)}</ul>
            </section>
          ))}
        </div>
        <footer className="work-feature__footer">
          <div className="work-stack" aria-label="Technology stack">{project.stack.map((skill) => <span key={skill}>{skill}</span>)}</div>
          <RepositoryLink href={project.github}>View repository</RepositoryLink>
        </footer>
      </article>
    </Reveal>
  );
}

export default function Work() {
  const [showBackToTop, setShowBackToTop] = useState(false);
  useEffect(() => {
    const updateScrollState = () => setShowBackToTop(window.scrollY > 420);
    updateScrollState();
    window.addEventListener("scroll", updateScrollState, { passive: true });
    return () => window.removeEventListener("scroll", updateScrollState);
  }, []);
  const scrollToTop = () => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
  };
  return (
    <div className="work-page">
      <ScrollProgress />
      <div className="work-page__intro">
        <PageHeader eyebrow="Work" title="BUILT & EXPLORED" />
        <p className="work-page__lede">AI systems, developer tools and applied machine learning. A closer look at the problems, architecture and implementation behind each project.</p>
        <nav className="work-index" aria-label="Featured projects">
          {featuredProjects.map((project) => <a key={project.slug} href={"#work-" + project.slug}>{project.title}</a>)}
          <a href="#other-work">Other projects</a><a href="/work/compare">Compare projects</a>
        </nav>
      </div>
      <section className="work-featured" aria-label="Featured projects">
        {featuredProjects.map((project, index) => <FeaturedProject key={project.slug} slug={project.slug} index={index} />)}
      </section>
      <GitHubActivity projects={featuredProjects} />
      <section className="work-others" id="other-work" aria-labelledby="other-work-title">
        <header className="work-others__header"><p className="work-eyebrow">More projects</p><h2 id="other-work-title">Other work</h2></header>
        <div className="work-others__list">
          {otherProjects.map((project) => (
            <article className="work-compact" key={project.slug}>
              <div className="work-compact__main">
                <p className="work-eyebrow">{project.category} <span>·</span> {project.status}</p>
                <h3>{project.title}</h3><p>{project.description}</p>
                <div className="work-stack">{project.stack.slice(0, 5).map((skill) => <span key={skill}>{skill}</span>)}</div>
              </div>
              <RepositoryLink href={project.github} aria-label={"View " + project.title + " repository"}>Repository ↗</RepositoryLink>
            </article>
          ))}
        </div>
      </section>
      <ContactBand />
      <button type="button" className={"work-back-to-top" + (showBackToTop ? " is-visible" : "")}
        onClick={scrollToTop} aria-label="Scroll to top" aria-hidden={!showBackToTop} tabIndex={showBackToTop ? 0 : -1}>
        <span aria-hidden="true">↑</span>
      </button>
    </div>
  );
}