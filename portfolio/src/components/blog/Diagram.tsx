import { useEffect, useRef, useState } from "react";
import mermaid from "mermaid";
import "./Diagram.css";

interface DiagramStep {
  title: string;
  detail: string;
}
interface DiagramProps {
  chart: string;
  title?: string;
  steps?: DiagramStep[];
}
let configured = false;

export function Diagram({ chart, title = "Architecture diagram", steps = [] }: DiagramProps) {
  const host = useRef<HTMLDivElement>(null);
  const [error, setError] = useState(false);
  const [activeStep, setActiveStep] = useState(0);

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
        if (!cancelled && host.current) {
          host.current.innerHTML = result.svg;
          setError(false);
        }
      } catch {
        if (!cancelled) setError(true);
      }
    };
    void render();
    return () => { cancelled = true; };
  }, [chart]);

  useEffect(() => setActiveStep(0), [chart]);

  const currentStep = steps[activeStep];

  return <figure className="article-diagram">
    <div className="article-diagram__visual" ref={host} role="img" aria-label={title} />
    {error && <figcaption>Diagram could not be rendered. The surrounding text describes the workflow.</figcaption>}
    {!error && <figcaption>{title}</figcaption>}
    {steps.length > 0 && <section className="diagram-explorer" aria-label={`Explore ${title}`}>
      <div className="diagram-explorer__header">
        <div>
          <span className="diagram-explorer__eyebrow">INTERACTIVE WALKTHROUGH</span>
          <p className="diagram-explorer__progress">Step {activeStep + 1} of {steps.length}</p>
        </div>
        <div className="diagram-explorer__controls">
          <button type="button" onClick={() => setActiveStep((step) => Math.max(0, step - 1))} disabled={activeStep === 0} aria-label="Previous step">←</button>
          <button type="button" onClick={() => setActiveStep((step) => Math.min(steps.length - 1, step + 1))} disabled={activeStep === steps.length - 1} aria-label="Next step">→</button>
        </div>
      </div>
      <div className="diagram-explorer__steps" role="group" aria-label="Choose a workflow step">
        {steps.map((step, index) => <button
          className={`diagram-explorer__step${index === activeStep ? " is-active" : ""}`}
          key={step.title}
          type="button"
          onClick={() => setActiveStep(index)}
          aria-pressed={index === activeStep}
        >
          <span>{String(index + 1).padStart(2, "0")}</span>
          {step.title}
        </button>)}
      </div>
      {currentStep && <div className="diagram-explorer__detail" aria-live="polite" aria-atomic="true">
        <span>STEP {String(activeStep + 1).padStart(2, "0")}</span>
        <h3>{currentStep.title}</h3>
        <p>{currentStep.detail}</p>
      </div>}
    </section>}
  </figure>;
}
