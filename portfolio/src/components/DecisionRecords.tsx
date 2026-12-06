import type { ProjectDetailContent } from "../data/projectDetails";
import "./DecisionRecords.css";

export function DecisionRecords({ decisions }: { decisions: ProjectDetailContent["designDecisions"] }) {
  if (!decisions.length) return null;
  return <section className="decision-records" aria-labelledby="decision-records-heading">
    <header><span>ENGINEERING DECISION RECORDS</span><h3 id="decision-records-heading">Why this approach?</h3><p>Key design choices and the constraints they address.</p></header>
    <ol>{decisions.map((decision, index) => <li key={decision}><span>ADR {String(index + 1).padStart(2, "0")}</span><p>{decision}</p></li>)}</ol>
  </section>;
}
