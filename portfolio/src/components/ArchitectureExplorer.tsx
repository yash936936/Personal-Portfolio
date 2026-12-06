import { useState } from "react";
import type { ProjectDetailContent } from "../data/projectDetails";
import "./ArchitectureExplorer.css";

export function ArchitectureExplorer({ detail }: { detail: ProjectDetailContent }) {
  const [active, setActive] = useState(0);
  const [inspected, setInspected] = useState<number | null>(0);
  const step = detail.flow[active];
  const selected = inspected === null ? null : detail.flow[inspected];
  return <section className="architecture-explorer" aria-label="Interactive architecture explorer">
    <header><div><span>ARCHITECTURE EXPLORER</span><h3>Follow the system flow</h3></div><p>Select a layer to inspect its responsibility.</p></header>
    <div className="architecture-explorer__flow" role="list">
      {detail.flow.map((item,index)=><button type="button" role="listitem" key={item.name} className={`architecture-explorer__node${inspected===index?" is-selected":""}${active===index?" is-active":""}`} onClick={()=>{setInspected(index);setActive(index);}} aria-pressed={inspected===index}>
        <span>{String(index+1).padStart(2,"0")}</span><strong>{item.name}</strong>
      </button>)}
    </div>
    {selected && <article className="architecture-explorer__inspector" aria-live="polite"><span>COMPONENT {String(inspected!+1).padStart(2,"0")} / {detail.flow.length}</span><h4>{selected.name}</h4><p>{selected.responsibility}</p></article>}
    <footer><button type="button" onClick={()=>{const next=Math.max(0,active-1);setActive(next);setInspected(next);}} disabled={active===0}>Previous stage</button><span>Stage {active+1} of {detail.flow.length}</span><button type="button" onClick={()=>{const next=Math.min(detail.flow.length-1,active+1);setActive(next);setInspected(next);}} disabled={active===detail.flow.length-1}>Next stage</button></footer>
    <p className="architecture-explorer__active" aria-live="polite">Active stage: {step.name}</p>
  </section>;
}
