import PageHeader from "../components/PageHeader";
import "./Resume.css";

const experience = [
  {
    role: "AI Intern",
    company: "SoftBridge Labs · Noida",
    date: "June 2026 – Present",
    bullets: [
      "Shipped production AI features end-to-end, including Dockerized pipelines and code-review standards adopted by the team.",
      "Helped reduce manual review and turnaround time by approximately 35%, and production incidents by approximately 30%.",
      "Worked across teams to scope and deliver AI features while balancing production stability with fast iteration."
    ]
  }
];

const projects = [
  {
    name: "LegalAI — Agentic RAG Legal Assistant",
    bullets: [
      "Built a four-tier hybrid retrieval pipeline using semantic caching, ChromaDB, BM25/RRF and fallback retrieval, orchestrated with LangGraph.",
      "Integrated Claude Sonnet/Haiku for advisory Q&A and contract-clause risk scoring; internal LLM-as-Judge evaluation measured answer faithfulness at around 85%.",
      "Added semantic caching that reduced repeat-query latency by roughly 40%, with Docker, Docker Compose and SQLite for persistent conversation history."
    ],
    stack: "LangChain · LangGraph · Agentic RAG · ChromaDB · BM25 · Claude · Docker · SQLite"
  },
  {
    name: "Pixel — Autonomous Desktop Agent",
    bullets: [
      "Designed a plan-then-execute orchestrator that turns plain-English instructions into multi-step desktop tasks, with vision fallback and confirmation before irreversible actions.",
      "Automated roughly 70% of the routine workflows tested and added memory that cut repeated-task execution time by around half.",
      "Built the CLI and native GUI on one shared core."
    ],
    stack: "Python · Agentic automation · Screen and vision control · Task planning · Windows desktop automation"
  },
  {
    name: "AI-Powered Document Analysis & Extraction",
    bullets: [
      "Built an asynchronous FastAPI service unifying OCR, PDF and Word parsing into one document-processing pipeline.",
      "Used Celery and Redis with retry/backoff, reducing processing latency by about 60% while maintaining roughly 95% job completion reliability.",
      "Integrated Gemini 2.5 Flash for extraction, NER, summarization and sentiment analysis, with approximately 90% extraction accuracy."
    ],
    stack: "Python · FastAPI · Celery · Redis · Tesseract OCR · Gemini 2.5 Flash · NLP · NER"
  }
];

const skills = [
  ["Generative AI & LLM", "LangChain, LangGraph, LangSmith, Agentic RAG, Multi-Agent Systems, RAG, LoRA/QLoRA, Prompt Engineering, LLM-as-Judge, PyTorch, TensorFlow, Claude and Gemini APIs"],
  ["ML & Data", "Scikit-learn, Hyperparameter Tuning, NLP, NER, Sentiment Analysis, Data Preprocessing, EDA"],
  ["Retrieval & Vector Search", "ChromaDB, BM25, Hybrid Search, Reciprocal Rank Fusion, Semantic Caching"],
  ["Backend & Full-Stack", "FastAPI, REST APIs, Async Processing, Celery, Redis, Node.js, Express.js, MongoDB, PostgreSQL"],
  ["Languages", "Python, Java, JavaScript, C++, SQL"],
  ["Cloud & DevOps", "Microsoft Azure, AWS, Docker, Docker Compose, Git/GitHub, SQLite, Tesseract OCR"]
];

export default function Resume() {
  return (
    <div className="resume-page">
      <div className="resume-page__actions">
        <button type="button" onClick={() => window.print()}>Save as PDF / Print</button>
      </div>
      <PageHeader
        eyebrow="Technical resume"
        title="Yash Malik"
        sub="AI/ML Developer · Generative AI & LLM Engineer · Agentic RAG Systems"
      />
      <main className="container resume-document">
        <section>
          <h2>Profile</h2>
          <p>AI/ML developer focused on agentic RAG and LLM-powered systems. I work across data pipelines, multi-agent orchestration, retrieval design and deployment. My projects include multi-agent legal research tools, an autonomous desktop agent and a document-intelligence API, built with Python, LangChain/LangGraph and vector databases.</p>
          <p className="resume-contact">+91 7827479662 · yashsunilmalik@gmail.com · Delhi NCR, India</p>
          <p className="resume-links"><a href="https://github.com/yash936936" target="_blank" rel="noreferrer">GitHub</a><a href="https://www.linkedin.com/in/yashmalik-/" target="_blank" rel="noreferrer">LinkedIn</a><a href="https://yash-malik.vercel.app" target="_blank" rel="noreferrer">Portfolio</a></p>
        </section>

        <section>
          <h2>Experience</h2>
          {experience.map((item) => (
            <article className="resume-entry resume-entry--detail" key={item.company}>
              <div className="resume-entry__heading"><div><h3>{item.role}</h3><p>{item.company}</p></div><time>{item.date}</time></div>
              <ul>{item.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>
            </article>
          ))}
        </section>

        <section>
          <h2>Projects</h2>
          {projects.map((project) => (
            <article className="resume-project" key={project.name}>
              <h3>{project.name}</h3>
              <ul>{project.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}</ul>
              <p className="resume-project__stack"><strong>Tech:</strong> {project.stack}</p>
            </article>
          ))}
        </section>

        <section>
          <h2>Technical skills</h2>
          <div className="resume-skills">
            {skills.map(([category, detail]) => <p key={category}><strong>{category}:</strong> {detail}</p>)}
          </div>
        </section>

        <section>
          <h2>Education</h2>
          <article className="resume-entry">
            <div><h3>Bachelor of Computer Applications</h3><p>Noida International University · Uttar Pradesh</p></div>
            <time>2024 – 2027</time>
          </article>
        </section>

        <section>
          <h2>Certifications</h2>
          <p>Agentic AI — GeeksforGeeks · AI/ML Certificate — ISRO · Digital Marketing — Accenture · Additional certifications</p>
        </section>
      </main>
    </div>
  );
}
