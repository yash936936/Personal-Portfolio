import { projects } from "../data/content";
import "./SkillEvidence.css";

const skills = ["Python","TypeScript","React","FastAPI","SQLite","LangGraph","ChromaDB","PyTorch","Hugging Face","Pydantic","Redis","PostgreSQL"];
export function SkillEvidence() {
  const evidence=skills.map(skill=>({skill,projects:projects.filter(project=>project.stack.some(item=>item.toLowerCase()===skill.toLowerCase()))})).filter(item=>item.projects.length);
  return <section className="skill-evidence" aria-labelledby="skill-evidence-heading">
    <header><span>PROOF OF USE</span><h3 id="skill-evidence-heading">Skills backed by projects</h3><p>Each skill links to projects where it appears in the documented implementation.</p></header>
    <div>{evidence.map(item=><article key={item.skill}><strong>{item.skill}</strong><ul>{item.projects.map(project=><li key={project.slug}><a href={`/work/${project.slug}`}>{project.title}</a></li>)}</ul></article>)}</div>
  </section>;
}
