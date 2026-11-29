import { useEffect, useRef, useState } from "react";
import mermaid from "mermaid";

interface DiagramProps { chart: string; title?: string; }
let configured = false;

export function Diagram({ chart, title = "Architecture diagram" }: DiagramProps) {
  const host = useRef<HTMLDivElement>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let cancelled = false;
    if (!configured) {
      mermaid.initialize({ startOnLoad: false, securityLevel: "strict", theme: "neutral", flowchart: { curve: "basis" } });
      configured = true;
    }
    const render = async () => {
      try {
        const id = `article-diagram-${Math.random().toString(36).slice(2)}`;
        const result = await mermaid.render(id, chart);
        if (!cancelled && host.current) host.current.innerHTML = result.svg;
      } catch {
        if (!cancelled) setError(true);
      }
    };
    void render();
    return () => { cancelled = true; };
  }, [chart]);

  return <figure className="article-diagram">
    <div ref={host} role="img" aria-label={title} />
    {error && <figcaption>Diagram could not be rendered. The surrounding text describes the workflow.</figcaption>}
    {!error && <figcaption>{title}</figcaption>}
  </figure>;
}
