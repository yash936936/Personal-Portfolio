import { getArticle } from "@/data/articles";
import { projects } from "./content";

export const SITE_URL = "https://yash-malik.vercel.app";
export const SOCIAL_IMAGE = SITE_URL + "/og-image.svg";

export interface PageMeta {
  title: string;
  description: string;
}

const PAGE_META: Record<string, PageMeta> = {
  "/": {
    title: "Yash Malik | AI Systems Engineer",
    description: "AI systems engineering, agentic workflows, software development and applied machine learning.",
  },
  "/repo-private": {
    title: "Private Repository | Yash Malik",
    description: "This GitHub repository is not publicly accessible. Contact Yash Malik for more information or access.",
  },
  "/work": {
    title: "Work and Architecture Notes | Yash Malik",
    description: "Technical case studies and architecture notes for AI and software builds.",
  },
  "/blog": {
    title: "Blog | Yash Malik",
    description: "Technical articles, build breakdowns and research notes on AI systems and engineering.",
  },
  "/about": {
    title: "About | Yash Malik",
    description: "AI engineering interests, research questions and recent work.",
  },
  "/resume": {
    title: "Technical Resume | Yash Malik",
    description: "AI/ML engineering experience, agentic RAG projects, technical skills, education and certifications.",
  },
  "/contact": {
    title: "Contact | Yash Malik",
    description: "Contact Yash Malik about AI engineering, research collaboration and technical discussions.",
  },
  "/services/ai": {
    title: "AI Systems and Agentic Workflows | Yash Malik",
    description: "Applied AI, model adaptation, LLM applications and agentic workflow engineering.",
  },
  "/services/web": {
    title: "Software Development and Testing | Yash Malik",
    description: "Software design, application development, automated testing and quality checks for dependable products.",
  },
  "/services/infrastructure": {
    title: "Deployment and Infrastructure | Yash Malik",
    description: "Application deployment, cloud integration, backend services and infrastructure engineering.",
  },
  "/mentions-legales": {
    title: "Legal Notice | Yash Malik",
    description: "Legal notice and site information for the portfolio of Yash Malik.",
  },
};

export function getBlogPost(pathname: string) {
  if (!pathname.startsWith("/blog/")) return undefined;
  const slug = pathname.split("/").filter(Boolean)[1];
  return getArticle(slug);
}

export function getWorkItem(pathname: string) {
  if (!pathname.startsWith("/work/")) return undefined;
  const slug = pathname.split("/").filter(Boolean)[1];
  return projects.find((item) => item.slug === slug);
}

export function resolvePageMeta(pathname: string): PageMeta {
  const article = getBlogPost(pathname);
  if (article) {
    return {
      title: article.title + " | Blog by Yash Malik",
      description: article.excerpt,
    };
  }

  const workItem = getWorkItem(pathname);
  if (workItem) {
    return {
      title: workItem.title + " | Architecture Notes",
      description: workItem.description,
    };
  }

  return PAGE_META[pathname] ?? {
    title: "Page not found | Yash Malik",
    description: "The requested page could not be found. Browse work, blog or about.",
  };
}

export function getStaticPaths() {
  return Object.keys(PAGE_META).filter((path) => path !== "/repo-private");
}

export function getPageSEO(pathname: string) {
  const normalizedPath = pathname === "/" ? "/" : pathname.replace(/\/+$/, "");
  const article = getBlogPost(normalizedPath);
  const workItem = getWorkItem(normalizedPath);
  const isRepositoryGate = normalizedPath.startsWith("/repository/");
  const meta = isRepositoryGate ? { title: "Checking Repository | Yash Malik", description: "Checking public access to this project repository." } : resolvePageMeta(normalizedPath);
  const knownPath = Boolean(PAGE_META[normalizedPath] || article || workItem || isRepositoryGate);
  const canonical = new URL(normalizedPath, SITE_URL).toString();
  const image = article ? SITE_URL + "/og/blog/" + article.slug + ".svg" : SOCIAL_IMAGE;
  const imageAlt = article
    ? article.title + " — article by Yash Malik"
    : "Yash Malik — AI systems engineering, research and software architecture";
  const pageUrl = canonical;

  const graph = [
    {
      "@type": "Person",
      "@id": SITE_URL + "/#person",
      name: "Yash Malik",
      url: SITE_URL + "/",
      jobTitle: "AI Systems Engineer",
      sameAs: [
        "https://github.com/yash936936",
        "https://www.linkedin.com/in/yashmalik-/",
      ],
    },
    {
      "@type": "WebSite",
      "@id": SITE_URL + "/#website",
      url: SITE_URL + "/",
      name: "Yash Malik",
      publisher: { "@id": SITE_URL + "/#person" },
    },
    ...(knownPath ? [{
      "@type": "WebPage",
      "@id": pageUrl + "#webpage",
      url: pageUrl,
      name: meta.title,
      description: meta.description,
      isPartOf: { "@id": SITE_URL + "/#website" },
      about: { "@id": SITE_URL + "/#person" },
      primaryImageOfPage: { "@type": "ImageObject", url: image },
    }] : []),
    ...(article ? [{
      "@type": "BlogPosting",
      headline: article.title,
      description: article.excerpt,
      image: [image],
      mainEntityOfPage: pageUrl,
      articleSection: article.category,
      keywords: article.tags,
      author: { "@id": SITE_URL + "/#person" },
      publisher: { "@id": SITE_URL + "/#person" },
    }] : []),
    ...(workItem ? [{
      "@type": "CreativeWork",
      name: workItem.title,
      description: workItem.description,
      url: pageUrl,
      creator: { "@id": SITE_URL + "/#person" },
    }] : []),
  ];

  return {
    ...meta,
    canonical,
    image,
    imageAlt,
    robots: knownPath && !isRepositoryGate && normalizedPath !== "/repo-private" ? "index, follow" : "noindex, follow",
    ogType: article ? "article" : "website",
    structuredData: {
      "@context": "https://schema.org",
      "@graph": graph,
    },
  };
}
