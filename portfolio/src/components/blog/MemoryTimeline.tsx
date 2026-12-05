import { useState } from "react";
import "./MemoryTimeline.css";

const snapshots = [
  { label: "Before migration", date: "Earlier state", value: "PostgreSQL", status: "Superseded", note: "This value was valid before the migration. It remains part of the history, but should not answer a current-state query." },
  { label: "Current state", date: "After migration", value: "MongoDB", status: "Current", note: "The newer fact supersedes the earlier value. A current query should return MongoDB while preserving the older record for historical questions." },
];

export function MemoryTimeline() {
  const [selected, setSelected] = useState(1);
  const snapshot = snapshots[selected];

  return <section className="memory-timeline" aria-label="Interactive memory version example">
    <div className="memory-timeline__top">
      <div><span>TRY THE EXAMPLE</span><h3>Which database was in use?</h3></div>
      <span className={`memory-timeline__status${selected === 1 ? " is-current" : ""}`}>{snapshot.status}</span>
    </div>
    <div className="memory-timeline__choices" role="group" aria-label="Choose a point in time">
      {snapshots.map((item, index) => <button key={item.label} type="button" onClick={() => setSelected(index)} aria-pressed={selected === index} className={selected === index ? "is-active" : ""}>
        <span>{item.label}</span><small>{item.date}</small>
      </button>)}
    </div>
    <div className="memory-timeline__result" aria-live="polite" aria-atomic="true">
      <span>RETRIEVED VALUE</span><strong>{snapshot.value}</strong><p>{snapshot.note}</p>
    </div>
    <p className="memory-timeline__hint">Switch between time points to see why a relevant older fact is not always the current answer.</p>
  </section>;
}
