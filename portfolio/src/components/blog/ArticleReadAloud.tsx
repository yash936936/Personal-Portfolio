import { useEffect, useRef, useState, type RefObject } from "react";
import { Pause, Play, Square, Volume2 } from "lucide-react";

type PlaybackStatus = "idle" | "speaking" | "paused" | "error";

interface ArticleReadAloudProps {
  contentRef: RefObject<HTMLDivElement | null>;
}

function getArticleText(root: HTMLElement) {
  const clone = root.cloneNode(true) as HTMLElement;

  const exampleHeadings = Array.from(
    clone.querySelectorAll<HTMLElement>("h1, h2, h3, h4, h5, h6")
  ).filter((heading) =>
    /\\b(examples?|worked examples?|code examples?)\\b/i.test(heading.textContent ?? "")
  );

  exampleHeadings.forEach((heading) => {
    const level = Number(heading.tagName.slice(1));
    let sibling = heading.nextElementSibling;
    while (sibling) {
      const next = sibling.nextElementSibling;
      const isBoundaryHeading =
        /^H[1-6]$/.test(sibling.tagName) && Number(sibling.tagName.slice(1)) <= level;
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
    .map((element) => (element.innerText || element.textContent || "").replace(/\\s+/g, " ").trim())
    .filter(Boolean)
    .join("\\n\\n");
}

function splitForSpeech(text: string, maxLength = 900) {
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
  const [message, setMessage] = useState("");
  const chunksRef = useRef<string[]>([]);
  const indexRef = useRef(0);
  const runId = useRef(0);

  const supported =
    typeof window !== "undefined" &&
    "speechSynthesis" in window &&
    typeof window.SpeechSynthesisUtterance !== "undefined";

  const stop = () => {
    runId.current += 1;
    window.speechSynthesis?.cancel();
    chunksRef.current = [];
    indexRef.current = 0;
    setStatus("idle");
    setMessage("");
  };

  const speakNext = (currentRun: number) => {
    if (runId.current !== currentRun) return;
    const chunk = chunksRef.current[indexRef.current];
    if (!chunk) {
      setStatus("idle");
      setMessage("Finished reading.");
      return;
    }

    const utterance = new SpeechSynthesisUtterance(chunk);
    utterance.lang = document.documentElement.lang || navigator.language || "en-US";
    utterance.rate = 0.94;
    utterance.pitch = 0.96;
    utterance.volume = 0.88;
    utterance.onend = () => {
      if (runId.current !== currentRun) return;
      indexRef.current += 1;
      speakNext(currentRun);
    };
    utterance.onerror = (event) => {
      if (runId.current !== currentRun || event.error === "canceled" || event.error === "interrupted") return;
      setStatus("error");
      setMessage("Audio playback failed. Check your browser's audio settings and try again.");
    };

    window.speechSynthesis.speak(utterance);
  };

  const start = () => {
    if (!supported) {
      setStatus("error");
      setMessage("Read aloud is not supported in this browser.");
      return;
    }

    const root = contentRef.current;
    if (!root) {
      setStatus("error");
      setMessage("The article content is not ready yet. Try again in a moment.");
      return;
    }

    const text = getArticleText(root);
    const chunks = splitForSpeech(text);
    if (!chunks.length) {
      setStatus("error");
      setMessage("No readable article text was found.");
      return;
    }

    window.speechSynthesis.cancel();
    const currentRun = ++runId.current;
    chunksRef.current = chunks;
    indexRef.current = 0;
    setMessage("");
    setStatus("speaking");

    // Start from the click handler so browsers treat playback as user initiated.
    speakNext(currentRun);
  };

  useEffect(() => () => {
    runId.current += 1;
    window.speechSynthesis?.cancel();
  }, []);

  return (
    <div className="article-read-aloud" role="group" aria-label="Article audio controls">
      {status === "idle" || status === "error" ? (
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
      {(status === "speaking" || status === "paused") && (
        <button type="button" onClick={stop} className="article-read-aloud__stop" aria-label="Stop reading" title="Stop reading">
          <Square size={14} aria-hidden="true" />
        </button>
      )}
      <span className="article-read-aloud__status" aria-live="polite">
        {message || (status === "speaking" ? "Reading article…" : status === "paused" ? "Reading paused" : "")}
      </span>
    </div>
  );
}
