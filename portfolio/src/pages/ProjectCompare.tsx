import { useMemo, useState } from "react";
import { projects } from "../data/content";
import PageHeader from "../components/PageHeader";
import "./ProjectCompare.css";

export default function ProjectCompare(){
 const [left,setLeft]=useState("agm");const [right,setRight]=useState("sysdesign-ai");
 const a=useMemo(()=>projects.find(p=>p.slug===left)??projects[0],[left]);
 const b=useMemo(()=>projects.find(p=>p.slug===right)??projects[1],[right]);
 const rows=[["Category",a.category,b.category],["Status",a.status,b.status],["Year",a.year,b.year],["Architecture",a.architecture,b.architecture],["Technology",a.stack.join(", "),b.stack.join(", ")],["Evidence",a.evidence.join(" • "),b.evidence.join(" • ")]];
 return <div className="project-compare-page"><PageHeader eyebrow="Project comparison" title="Compare systems." sub="Compare architecture, implementation choices, technology and available evidence side by side."/>
 <main className="container project-compare"><div className="project-compare__selectors"><label>Project A<select value={left} onChange={e=>setLeft(e.target.value)}>{projects.map(p=><option key={p.slug} value={p.slug}>{p.title}</option>)}</select></label><label>Project B<select value={right} onChange={e=>setRight(e.target.value)}>{projects.map(p=><option key={p.slug} value={p.slug}>{p.title}</option>)}</select></label></div>
 <div className="project-compare__table" role="table" aria-label="Project comparison">{rows.map(([label,x,y])=><div className="project-compare__row" role="row" key={label}><strong role="rowheader">{label}</strong><div role="cell">{x}</div><div role="cell">{y}</div></div>)}</div>
 <div className="project-compare__links"><a href={`/work/${a.slug}`}>Read {a.title}</a><a href={`/work/${b.slug}`}>Read {b.title}</a></div></main></div>;
}
