import { useRef, useState } from "react";
import "./CodePlayground.css";

interface CodePlaygroundProps { initialCode: string; title?: string; }

export function CodePlayground({ initialCode, title = "JavaScript playground" }: CodePlaygroundProps) {
  const frame = useRef<HTMLIFrameElement>(null);
  const timeout = useRef<number | null>(null);
  const [source, setSource] = useState(initialCode);
  const [output, setOutput] = useState<string[]>([]);
  const [running, setRunning] = useState(false);

  const run = () => {
    if (!frame.current || running) return;
    setOutput([]);
    setRunning(true);
    const encoded = btoa(String.fromCharCode(...new TextEncoder().encode(source)));
    const workerSource = `self.onmessage=({data})=>{const emit=(type,value)=>self.postMessage({type,value:String(value)});const safeConsole={log:(...a)=>emit("log",a.map(v=>typeof v==="object"?JSON.stringify(v):v).join(" ")),warn:(...a)=>emit("warn",a.join(" ")),error:(...a)=>emit("error",a.join(" "))};try{(new Function("console",data))(safeConsole);emit("done","Execution finished")}catch(e){emit("error",e&&e.stack?e.stack:e)}}`;
    const workerEncoded = btoa(workerSource);
    const documentSource = `<!doctype html><meta charset="utf-8">
      <meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline' 'unsafe-eval'; worker-src blob:; connect-src 'none'; img-src data:; style-src 'unsafe-inline'">
      <script>
        const send=(type,value)=>parent.postMessage({channel:"portfolio-playground",type,value:String(value)},"*");
        const workerSource=atob("${workerEncoded}");
        const worker=new Worker(URL.createObjectURL(new Blob([workerSource],{type:"text/javascript"})));
        worker.onmessage=event=>send(event.data.type,event.data.value);
        worker.onerror=event=>send("error",event.message||"Worker execution failed");
        worker.postMessage(new TextDecoder().decode(Uint8Array.from(atob("${encoded}"),c=>c.charCodeAt(0))));
        setTimeout(()=>{worker.terminate();send("timeout","Execution stopped after 2 seconds")},2000);
      <\/script>`;
    const listener = (event: MessageEvent) => {
      if (event.source !== frame.current?.contentWindow || event.data?.channel !== "portfolio-playground") return;
      if (event.data.type === "done" || event.data.type === "timeout") {
        setRunning(false);
        if (timeout.current !== null) window.clearTimeout(timeout.current);
        timeout.current = null;
        window.removeEventListener("message", listener);
      }
      setOutput((items) => [...items, String(event.data.value)]);
    };
    window.addEventListener("message", listener);
    frame.current.srcdoc = documentSource;
    timeout.current = window.setTimeout(() => {
      setRunning(false);
      window.removeEventListener("message", listener);
      if (frame.current) frame.current.srcdoc = "about:blank";
    }, 2500);
  };

  return <section className="article-playground">
    <header><div><span>RUNNABLE EXAMPLE</span><strong>{title}</strong></div><button type="button" onClick={run} disabled={running}>{running ? "Running…" : "Run code"}</button></header>
    <textarea aria-label="Editable JavaScript source" spellCheck={false} value={source} onChange={(event) => setSource(event.target.value)} />
    <div className="article-playground__output" aria-live="polite"><span>OUTPUT</span>{output.length ? output.map((line, index) => <pre key={index}>{line}</pre>) : <p>Run the example to see its output.</p>}</div>
    <iframe ref={frame} title="Isolated JavaScript execution" sandbox="allow-scripts" hidden />
  </section>;
}
