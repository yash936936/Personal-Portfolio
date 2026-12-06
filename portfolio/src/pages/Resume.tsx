import PageHeader from "../components/PageHeader";
import { projects } from "../data/content";
import "./Resume.css";

const experience=[
  {role:"Machine Learning Intern",company:"Prodigy InfoTech",date:"Jul 2025"},
  {role:"MERN Stack Developer Intern",company:"Codec Technologies",date:"Jun–Oct 2025"},
  {role:"Machine Learning Intern",company:"Codec Technologies",date:"May–Jul 2025"},
  {role:"Web Developer Intern",company:"Codec Technologies",date:"May–Jul 2025"},
  {role:"AI & Azure Intern",company:"Edunet Foundation · AICTE + Microsoft",date:"Jun–Jul 2025"},
  {role:"AI & TechSaksham Intern",company:"Microsoft + SAP + AICTE",date:"Nov–Dec 2024"}
];
export default function Resume(){
 return <div className="resume-page"><div className="resume-page__actions"><button type="button" onClick={()=>window.print()}>Save as PDF / Print</button></div>
 <PageHeader eyebrow="Technical resume" title="Yash Malik" sub="AI engineering · Software development · Research" />
 <main className="container resume-document">
  <section><h2>Profile</h2><p>Technical student working across AI/ML, agentic systems and full-stack software development. Interested in LLMs, NLP, retrieval, memory architectures and research-led engineering.</p><p>GitHub: github.com/yash936936 · LinkedIn: linkedin.com/in/yashmalik-/</p></section>
  <section><h2>Experience</h2>{experience.map(item=><article className="resume-entry" key={item.role+item.company+item.date}><div><h3>{item.role}</h3><p>{item.company}</p></div><time>{item.date}</time></article>)}</section>
  <section><h2>Selected projects</h2>{projects.filter(project=>["agm","sysdesign-ai","coding-harness","fathom","legal-ai"].includes(project.slug)).map(project=><article className="resume-project" key={project.slug}><h3>{project.title}</h3><p>{project.description}</p><span>{project.stack.join(" · ")}</span><a href={project.github}>{project.github}</a></article>)}</section>
  <section><h2>Technical skills</h2><p>Python, C++, JavaScript, TypeScript, SQL, React, Node.js, Express, FastAPI, Flask, TensorFlow, PyTorch, Scikit-learn, NumPy, Pandas, LangChain, LangGraph, RAG, SQLite, PostgreSQL, MongoDB, Git, GitHub, Azure, Vercel.</p></section>
  <section><h2>Education</h2><article className="resume-entry"><div><h3>Bachelor of Computer Applications</h3><p>Noida International University · Computer Science</p></div><time>Expected 2027</time></article></section>
 </main></div>;
}
