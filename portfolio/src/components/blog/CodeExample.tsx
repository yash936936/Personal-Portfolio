import { useState, type ReactNode } from "react";
import "./CodeExample.css";

interface CodeExampleProps {
  children: ReactNode;
  language?: string;
  filename?: string;
  explanation?: string;
  runnable?: boolean;
}

function extractText(node: ReactNode): string {
  if (typeof node === "string" || typeof node === "number") return String(node);
  if (Array.isArray(node)) return node.map(extractText).join("");
  if (node && typeof node === "object" && "props" in node) {
    return extractText((node as { props?: { children?: ReactNode } }).props?.children);
  }
  return "";
}

export function CodeExample({ children, language = "text", filename, explanation, runnable = false }: CodeExampleProps) {
  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const source = extractText(children).replace(/\n$/, "");
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(source);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };
  return <figure className={`article-code-example${expanded ? " is-expanded" : ""}`}>
    <header className="article-code-example__bar">
      <div><span className="article-code-example__language">{language.toUpperCase()}</span>{filename && <span className="article-code-example__filename">{filename}</span>}</div>
      <button type="button" onClick={copy} aria-label="Copy code">{copied ? "Copied" : "Copy"}</button>
    </header>
    <div className="article-code-example__source"><pre>{children}</pre></div>
    {source.split("\n").length > 18 && <button className="article-code-example__expand" type="button" onClick={() => setExpanded((value) => !value)}>{expanded ? "Collapse code" : "Expand code"}</button>}
    {explanation && <details className="article-code-example__explanation"><summary>How this works</summary><p>{explanation}</p></details>}
    {runnable && <figcaption>Runnable example available in the article playground.</figcaption>}
  </figure>;
}
