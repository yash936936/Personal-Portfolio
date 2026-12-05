import { useState } from "react";
import "./MemoryTimeline.css";

const snapshots = [
  { label: "Before migration", date: "Earlier state", value: "PostgreSQL", status: "Superseded", note: "This value was valid before the migration. It remains part of the history, but should not answer a current-state query." },
  { label: "After migration", date: "Current state", value: "MongoDB", status: "Current", note: "The newer fact supersedes the earlier value. A current query should return MongoDB while preserving the older record for historical questions." },
];

export function MemoryTimeline() {
  const [selected, setSelected] = useState(1);
  const snapshot = snapshots[selected];

  return <section className="memory-timeline" aria-label="Interactive memory version example">
    <div className="memory-timeline__heading">
      <div><span className="memory-timeline__eyebrow">A SMALL EXAMPLE</span><h3>A service changes its database</h3></div>
      <span className={`memory-timeline__status${selected === 1 ? " is-current" : ""}`}>{snapshot.status}</span>
    </div>
    <p className="memory-timeline__question">Question: <strong>Which database does the service use today?</strong></p>
    <div className="memory-timeline__timeline" role="group" aria-label="Choose a point in the service history">
      {snapshots.map((item, index) => <button
        key={item.label}
        type="button"
        onClick={() => setSelected(index)}
        aria-pressed={selected === index}
        className={selected === index ? "is-active" : ""}
      >
        <span className="memory-timeline__marker" aria-hidden="true" />
        <span className="memory-timeline__choice"><strong>{item.label}</strong><small>{item.date}</small></span>
      </button>)}
    </div>
    <div className="memory-timeline__answer" aria-live="polite" aria-atomic="true">
      <div className="memory-timeline__answer-label"><span>RETRIEVED VALUE</span><span className={selected === 1 ? "is-current" : "is-old"}>{snapshot.status}</span></div>
      <strong>{snapshot.value}</strong>
      <p>{snapshot.note}</p>
    </div>
    <p className="memory-timeline__hint">Change the time point. The older fact stays in the history, but it should not be mistaken for the current state.</p>
  </section>;
}
