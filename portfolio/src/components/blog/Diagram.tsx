import { useEffect, useRef, useState } from "react";
import mermaid from "mermaid";
import "./Diagram.css";

interface DiagramStep {
  title: string;
  detail: string;
  focus?: string;
}
interface DiagramProps {
  chart: string;
  title?: string;
  steps?: DiagramStep[];
}
let configured = false;

function normalizeLabel(value: string) {
  return value.replace(/\s+/g, " ").trim().toLowerCase();
}

function highlightNode(root: HTMLDivElement, step?: DiagramStep) {
  const target = normalizeLabel(step?.focus ?? step?.title ?? "");
  root.querySelectorAll<SVGGElement>(".node").forEach((node) => {
    const label = normalizeLabel(node.textContent ?? "");
    const active = Boolean(target && (label.includes(target) || target.includes(label)));
    node.classList.toggle("is-current", active);
    if (active) node.setAttribute("aria-current", "step");
    else node.removeAttribute("aria-current");
  });
}

export function Diagram({ chart, title = "Architecture diagram", steps = [] }: DiagramProps) {
  const host = useRef<HTMLDivElement>(null);
  const [error, setError] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const currentStep = steps[activeStep];
  const stepsRef = useRef(steps);
  const activeStepRef = useRef(activeStep);
  stepsRef.current = steps;
  activeStepRef.current = activeStep;

  useEffect(() => {
    let cancelled = false;
    if (!configured) {
      mermaid.initialize({
        startOnLoad: false,
        securityLevel: "strict",
        theme: "base",
        themeVariables: {
          fontFamily: "inherit",
          fontSize: "14px",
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
        flowchart: { curve: "basis", htmlLabels: true, nodeSpacing: 42, rankSpacing: 52, padding: 18 },
      });
      configured = true;
    }

    const render = async () => {
      try {
        const id = `article-diagram-${Math.random().toString(36).slice(2)}`;
        const result = await mermaid.render(id, chart);
        if (!cancelled && host.current) {
          host.current.innerHTML = result.svg;
          highlightNode(host.current, stepsRef.current[activeStepRef.current]);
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
    if (!root) return;
    highlightNode(root, currentStep);
  }, [activeStep, currentStep, error]);

  const move = (direction: -1 | 1) => {
    setActiveStep((step) => Math.min(steps.length - 1, Math.max(0, step + direction)));
  };

  return <figure className="article-diagram">
    <div className="article-diagram__visual" ref={host} role="img" aria-label={title} />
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
          <button type="button" onClick={() => move(1)} disabled={activeStep === steps.length - 1}>Next <span aria-hidden="true">→</span></button>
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
      {currentStep && <div className="diagram-explorer__detail" aria-live="polite" aria-atomic="true">
        <span className="diagram-explorer__detail-index">STEP {String(activeStep + 1).padStart(2, "0")}</span>
        <div><h3>{currentStep.title}</h3><p>{currentStep.detail}</p></div>
      </div>}
    </section>}
  </figure>;
}
