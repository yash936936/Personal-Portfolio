import { useEffect, useRef, useState } from "react";
import "./Diagram.css";

interface DiagramStep {
  title: string;
  detail: string;
  focus?: string;
  nodeId?: string;
  inputs?: string[];
  outputs?: string[];
}
interface NodeInspection {
  id: string;
  label: string;
  description: string;
  inputs: string[];
  outputs: string[];
}
interface DiagramProps {
  chart: string;
  title?: string;
  steps?: DiagramStep[];
  size?: "compact" | "large";
}
let configured = false;

function normalizeLabel(value: string) {
  return value.replace(/\s+/g, " ").trim().toLowerCase();
}

function highlightNode(root: HTMLDivElement, step?: DiagramStep) {
  const target = normalizeLabel(step?.focus ?? step?.title ?? "");
  const nodes = Array.from(root.querySelectorAll<SVGGElement>(".node"));
  nodes.forEach((node) => {
    const label = normalizeLabel(node.textContent ?? "");
    const active = Boolean(target && (label.includes(target) || target.includes(label)));
    node.classList.toggle("is-current", active);
    if (active) node.setAttribute("aria-current", "step");
    else node.removeAttribute("aria-current");
  });
  return nodes.find((node) => node.classList.contains("is-current")) ?? null;
}

export function Diagram({ chart, title = "Architecture diagram", steps = [] }: DiagramProps) {
  const host = useRef<HTMLDivElement>(null);
  const viewport = useRef<HTMLDivElement>(null);
  const [error, setError] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const [renderVersion, setRenderVersion] = useState(0);
  const [zoom, setZoom] = useState(1);
  const [expanded, setExpanded] = useState(false);
  const [selectedNode, setSelectedNode] = useState<NodeInspection | null>(null);
  const currentStep = steps[activeStep];

  useEffect(() => {
    let cancelled = false;
    const render = async () => {
      try {
        const { default: mermaid } = await import("mermaid");
        if (!configured) {
          mermaid.initialize({
            startOnLoad: false,
            securityLevel: "strict",
            theme: "base",
            themeVariables: {
              fontFamily: "inherit",
              fontSize: "13px",
              primaryColor: "#edf5f3",
              primaryTextColor: "#203b38",
              primaryBorderColor: "#9abbb2",
              secondaryColor: "#f4f1e9",
              secondaryTextColor: "#403d34",
              secondaryBorderColor: "#c8bda7",
              tertiaryColor: "#f5f6f4",
              tertiaryTextColor: "#303b39",
              tertiaryBorderColor: "#c5d2ce",
              lineColor: "#78968e",
              edgeLabelBackground: "#f7f8f5",
              clusterBkg: "#f3f6f3",
              clusterBorder: "#d1ddd8",
            },
            flowchart: { curve: "basis", htmlLabels: true, nodeSpacing: 34, rankSpacing: 42, padding: 13 },
          });
          configured = true;
        }
        const id = `article-diagram-${Math.random().toString(36).slice(2)}`;
        const result = await mermaid.render(id, chart);
        if (!cancelled && host.current) {
          host.current.innerHTML = result.svg;
          setRenderVersion((version) => version + 1);
          setError(false);
        }
      } catch {
        if (!cancelled) setError(true);
      }
    };

    void render();
    return () => { cancelled = true; };
  }, [chart]);

  useEffect(() => {
    const root = host.current;
    const scrollport = viewport.current;
    if (!root || !scrollport) return;
    const activeNode = highlightNode(root, currentStep);
    const activeNodeKey = activeNode?.id.replace(/^flowchart-/, "").replace(/-\\d+$/, "").toLowerCase();
    root.querySelectorAll<SVGElement>(".edgePath, .edgeLabel").forEach((edge) => {
      const edgeNodes = edge.id.replace(/^L_/, "").toLowerCase().split("_");
      const related = Boolean(activeNodeKey && edgeNodes.includes(activeNodeKey));
      edge.classList.toggle("is-flow-active", related);
    });
    if (!activeNode) return;
    requestAnimationFrame(() => {
      const nodeRect = activeNode.getBoundingClientRect();
      const viewportRect = scrollport.getBoundingClientRect();
      const top = scrollport.scrollTop + nodeRect.top - viewportRect.top - (scrollport.clientHeight - nodeRect.height) / 2;
      const left = scrollport.scrollLeft + nodeRect.left - viewportRect.left - (scrollport.clientWidth - nodeRect.width) / 2;
      scrollport.scrollTo({
        top: Math.max(0, top),
        left: Math.max(0, left),
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
      });
    });
  }, [activeStep, currentStep, error, renderVersion]);


  useEffect(() => {
    const root = host.current;
    const scrollport = viewport.current;
    if (!root || !scrollport) return;
    const onNodeClick = (event: Event) => {
      if (scrollport.dataset.dragged === "true") { delete scrollport.dataset.dragged; return; }
      const target = event.target;
      if (!(target instanceof Element)) return;
      const node = target.closest<SVGGElement>(".node");
      if (!node || !root.contains(node)) return;
      const label = (node.textContent ?? "").replace(/\s+/g, " ").trim();
      if (!label) return;
      root.querySelectorAll(".node").forEach((item) => item.classList.remove("is-selected"));
      node.classList.add("is-selected");
      const step = steps.find((item) => {
        const focus = (item.nodeId ?? item.focus ?? item.title).toLowerCase();
        return label.toLowerCase().includes(focus) || focus.includes(label.toLowerCase());
      });
      setSelectedNode({
        id: node.id || label,
        label,
        description: step?.detail ?? "This component is part of the system shown in the diagram. Select a workflow step to see its role in the complete execution path.",
        inputs: step?.inputs ?? [],
        outputs: step?.outputs ?? [],
      });
    };
    root.addEventListener("click", onNodeClick);
    const onPointerDown = (event: PointerEvent) => {
      if (event.button !== 0 || (event.target as Element).closest("button")) return;
      const startX = event.clientX;
      const startY = event.clientY;
      const startLeft = scrollport.scrollLeft;
      const startTop = scrollport.scrollTop;
      let moved = false;
      const onMove = (moveEvent: PointerEvent) => {
        const dx = moveEvent.clientX - startX;
        const dy = moveEvent.clientY - startY;
        if (Math.abs(dx) + Math.abs(dy) > 4) moved = true;
        if (moved) {
          scrollport.dataset.dragged = "true";
          scrollport.scrollLeft = startLeft - dx;
          scrollport.scrollTop = startTop - dy;
          scrollport.classList.add("is-panning");
        }
      };
      const onUp = () => {
        scrollport.classList.remove("is-panning");
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
      };
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp, { once: true });
    };
    scrollport.addEventListener("pointerdown", onPointerDown);
    return () => {
      root.removeEventListener("click", onNodeClick);
      scrollport.removeEventListener("pointerdown", onPointerDown);
    };
  }, [renderVersion, steps]);

  useEffect(() => {
    if (!expanded) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setExpanded(false);
    };
    document.addEventListener("keydown", onKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = "";
    };
  }, [expanded]);

  const move = (direction: -1 | 1) => {
    setActiveStep((step) => Math.min(steps.length - 1, Math.max(0, step + direction)));
  };
  const changeZoom = (amount: number) => {
    setZoom((value) => Math.min(1.8, Math.max(0.7, Math.round((value + amount) * 100) / 100)));
  };
  const visual = (
    <div className="article-diagram__viewport" ref={viewport}>
      <div className="article-diagram__tools" role="group" aria-label="Diagram display controls">
        <button type="button" onClick={() => changeZoom(-0.1)} disabled={zoom <= 0.7} aria-label="Zoom out" title="Zoom out">−</button>
        <button type="button" className="article-diagram__zoom-value" onClick={() => setZoom(1)} aria-label="Reset zoom" title="Reset zoom">{Math.round(zoom * 100)}%</button>
        <button type="button" onClick={() => changeZoom(0.1)} disabled={zoom >= 1.8} aria-label="Zoom in" title="Zoom in">+</button>
        <span className="article-diagram__tool-divider" />
        <button type="button" onClick={() => setExpanded((value) => !value)} aria-label={expanded ? "Close expanded diagram" : "Expand diagram"} title={expanded ? "Close expanded view" : "Expand diagram"}>{expanded ? "×" : "⤢"}</button>
      </div>
      <div className="article-diagram__canvas" style={{ width: `${zoom * 100}%`, minWidth: `${440 * zoom}px` }}>
        <div className="article-diagram__visual" ref={host} role="img" aria-label={title}><span className="article-diagram__fallback">{title}. The interactive diagram loads in the browser; the complete workflow is available in the step-by-step guide below.</span></div>
      </div>

    </div>
  );

  return <figure className={`article-diagram${expanded ? " article-diagram--expanded" : ""}`}>
    {expanded && <div className="article-diagram__expanded-heading"><span>FIGURE VIEW</span><strong>{title}</strong><button type="button" onClick={() => setExpanded(false)} aria-label="Close expanded diagram">Close <span aria-hidden="true">×</span></button></div>}
    {visual}
    {error && <figcaption>Diagram could not be rendered. The walkthrough below still explains the workflow.</figcaption>}
    {!error && <figcaption><span>FIGURE</span>{title}</figcaption>}
    {steps.length > 0 && <section className="diagram-explorer" aria-label={`Explore ${title}`}>
      <div className="diagram-explorer__header">
        <div>
          <span className="diagram-explorer__eyebrow">FOLLOW THE FLOW</span>
          <p className="diagram-explorer__progress">Step {activeStep + 1} <span>of {steps.length}</span></p>
        </div>
        <div className="diagram-explorer__controls">
          <button type="button" onClick={() => move(-1)} disabled={activeStep === 0}>Previous</button>
          <button type="button" onClick={() => move(1)} disabled={activeStep === steps.length - 1}>Next</button>
        </div>
      </div>
      <div className="diagram-explorer__track" role="progressbar" aria-label="Walkthrough progress" aria-valuemin={1} aria-valuemax={steps.length} aria-valuenow={activeStep + 1}>
        <span style={{ width: `${((activeStep + 1) / steps.length) * 100}%` }} />
      </div>
      <div className="diagram-explorer__steps" role="group" aria-label="Choose a workflow step">
        {steps.map((step, index) => <button
          className={`diagram-explorer__step${index === activeStep ? " is-active" : ""}`}
          key={step.title}
          type="button"
          onClick={() => setActiveStep(index)}
          aria-pressed={index === activeStep}
        >
          <span className="diagram-explorer__number">{String(index + 1).padStart(2, "0")}</span>
          <span className="diagram-explorer__step-title">{step.title}</span>
        </button>)}
      </div>
      {selectedNode && <aside className="diagram-explorer__inspection" aria-live="polite">
        <div><span className="diagram-explorer__detail-index">COMPONENT INSPECTOR</span><h3>{selectedNode.label}</h3><p>{selectedNode.description}</p></div>
        {(selectedNode.inputs.length > 0 || selectedNode.outputs.length > 0) && <div className="diagram-explorer__io">
          {selectedNode.inputs.length > 0 && <div><strong>Inputs</strong><ul>{selectedNode.inputs.map((item) => <li key={item}>{item}</li>)}</ul></div>}
          {selectedNode.outputs.length > 0 && <div><strong>Outputs</strong><ul>{selectedNode.outputs.map((item) => <li key={item}>{item}</li>)}</ul></div>}
        </div>}
        <button type="button" onClick={() => { setSelectedNode(null); host.current?.querySelectorAll(".node").forEach((node) => node.classList.remove("is-selected")); }}>Clear selection</button>
      </aside>}
      {currentStep && <div className="diagram-explorer__detail" aria-live="polite" aria-atomic="true">
        <span className="diagram-explorer__detail-index">STEP {String(activeStep + 1).padStart(2, "0")}</span>
        <div><h3>{currentStep.title}</h3><p>{currentStep.detail}</p></div>
      </div>}
    </section>}
  </figure>;
}
