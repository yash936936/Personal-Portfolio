import { useRef, useState } from "react";
import "./CodePlayground.css";

interface CodePlaygroundProps {
  initialCode: string;
  title?: string;
}

export function CodePlayground({ initialCode, title = "JavaScript playground" }: CodePlaygroundProps) {
  const frame = useRef<HTMLIFrameElement>(null);
  const [source, setSource] = useState(initialCode);
  const [output, setOutput] = useState<string[]>([]);
  const [running, setRunning] = useState(false);
  const run = () => {
    setOutput([]);
    setRunning(true);
    const encoded = btoa(unescape(encodeURIComponent(source)));
    const documentSource = `<!doctype html><meta charset="utf-8"><script>
      const send=(type,value)=>parent.postMessage({channel:"portfolio-playground",type,value:String(value)},"*");
      const original={log:console.log,warn:console.warn,error:console.error};
      ["log","warn","error"].forEach(k=>console[k]=(...args)=>send(k,args.map(v=>typeof v==="object"?JSON.stringify(v):v).join(" ")));
      try { const code=decodeURIComponent(escape(atob("${encoded}"))); (new Function(code))(); send("done","Execution finished"); }
      catch(e){ send("error",e && e.stack ? e.stack : e); }
    <\/script>`;
    const listener = (event: MessageEvent) => {
      if (event.source !== frame.current?.contentWindow || event.data?.channel !== "portfolio-playground") return;
      if (event.data.type === "done") setRunning(false);
      else setOutput((items) => [...items, event.data.value]);
    };
    window.addEventListener("message", listener);
    frame.current!.srcdoc = documentSource;
    window.setTimeout(() => { window.removeEventListener("message", listener); setRunning(false); }, 5000);
  };
  return <section className="article-playground">
    <header><div><span>RUNNABLE EXAMPLE</span><strong>{title}</strong></div><button type="button" onClick={run} disabled={running}>{running ? "Running…" : "Run code"}</button></header>
    <textarea aria-label="Editable JavaScript source" spellCheck={false} value={source} onChange={(event) => setSource(event.target.value)} />
    <div className="article-playground__output" aria-live="polite"><span>OUTPUT</span>{output.length ? output.map((line, index) => <pre key={index}>{line}</pre>) : <p>Run the example to see its output.</p>}</div>
    <iframe ref={frame} title="Isolated JavaScript execution" sandbox="allow-scripts" hidden />
  </section>;
}
