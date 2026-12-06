import { useEffect, useRef, useState, type RefObject } from "react";
import { Pause, Play, Square, Volume2 } from "lucide-react";

type PlaybackStatus = "idle" | "speaking" | "paused";

interface ArticleReadAloudProps {
  contentRef: RefObject<HTMLDivElement | null>;
}

function getArticleParagraphs(root: HTMLElement) {
  const clone = root.cloneNode(true) as HTMLElement;

  // Exclude complete example sections, not just their labels.
  const exampleHeadings = Array.from(
    clone.querySelectorAll<HTMLElement>("h1, h2, h3, h4, h5, h6")
  ).filter((heading) =>
    /\b(examples?|worked examples?|code examples?)\b/i.test(heading.textContent ?? "")
  );

  exampleHeadings.forEach((heading) => {
    const level = Number(heading.tagName.slice(1));
    let sibling = heading.nextElementSibling;
    while (sibling) {
      const next = sibling.nextElementSibling;
      const isBoundaryHeading = /^H[1-6]$/.test(sibling.tagName) &&
        Number(sibling.tagName.slice(1)) <= level;
      if (isBoundaryHeading) break;
      sibling.remove();
      sibling = next;
    }
    heading.remove();
  });

  clone.querySelectorAll(
    "h1, h2, h3, h4, h5, h6, a, button, nav, aside, pre, code, figure, svg, img, video, audio, iframe, table, [aria-hidden='true'], .article-diagram, .diagram-explorer, .katex, .footnotes"
  ).forEach((element) => element.remove());

  return Array.from(clone.querySelectorAll<HTMLElement>("p, li, blockquote"))
    .filter((element) => !element.parentElement?.closest("p, li, blockquote"))
    .map((element) => (element.innerText || element.textContent || "").replace(/\s+/g, " ").trim())
    .filter(Boolean);
}

function splitForSpeech(text: string, maxLength = 1800) {
  const chunks: string[] = [];
  let remaining = text.trim();

  while (remaining.length > maxLength) {
    let splitAt = remaining.lastIndexOf(" ", maxLength);
    if (splitAt < maxLength * 0.55) splitAt = maxLength;
    chunks.push(remaining.slice(0, splitAt).trim());
    remaining = remaining.slice(splitAt).trim();
  }

  if (remaining) chunks.push(remaining);
  return chunks;
}

export default function ArticleReadAloud({ contentRef }: ArticleReadAloudProps) {
  const [status, setStatus] = useState<PlaybackStatus>("idle");
  const runId = useRef(0);

  useEffect(() => () => {
    runId.current += 1;
    window.speechSynthesis?.cancel();
  }, []);

  const stop = () => {
    runId.current += 1;
    window.speechSynthesis.cancel();
    setStatus("idle");
  };

  const start = () => {
    const root = contentRef.current;
    if (!root || !("speechSynthesis" in window)) return;

    const paragraphs = getArticleParagraphs(root);
    const chunks = paragraphs.flatMap(splitForSpeech);
    if (!chunks.length) return;

    window.speechSynthesis.cancel();
    const currentRun = ++runId.current;
    setStatus("speaking");

    chunks.forEach((chunk, index) => {
      const utterance = new SpeechSynthesisUtterance(chunk);
      utterance.onend = () => {
        if (runId.current === currentRun && index === chunks.length - 1) {
          setStatus("idle");
        }
      };
      utterance.onerror = () => {
        if (runId.current === currentRun) setStatus("idle");
      };
      window.speechSynthesis.speak(utterance);
    });
  };

  const supported = typeof window !== "undefined" && "speechSynthesis" in window;

  return (
    <div className="article-read-aloud" role="group" aria-label="Article audio controls">
      {status === "idle" ? (
        <button type="button" onClick={start} disabled={!supported} className="article-read-aloud__main">
          <Volume2 size={16} aria-hidden="true" />
          <span>Read aloud</span>
        </button>
      ) : status === "speaking" ? (
        <button type="button" onClick={() => {
          window.speechSynthesis.pause();
          setStatus("paused");
        }} className="article-read-aloud__main">
          <Pause size={16} aria-hidden="true" />
          <span>Pause</span>
        </button>
      ) : (
        <button type="button" onClick={() => {
          window.speechSynthesis.resume();
          setStatus("speaking");
        }} className="article-read-aloud__main">
          <Play size={16} aria-hidden="true" />
          <span>Resume</span>
        </button>
      )}
      {status !== "idle" && (
        <button type="button" onClick={stop} className="article-read-aloud__stop" aria-label="Stop reading" title="Stop reading">
          <Square size={14} aria-hidden="true" />
        </button>
      )}
      <span className="sr-only" aria-live="polite">
        {status === "speaking" ? "Reading article" : status === "paused" ? "Reading paused" : ""}
      </span>
    </div>
  );
}
