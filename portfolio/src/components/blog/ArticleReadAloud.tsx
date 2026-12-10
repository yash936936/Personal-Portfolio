import { useEffect, useRef, useState, type RefObject } from "react";
import { Pause, Play, Square, Volume2 } from "lucide-react";

type PlaybackStatus = "idle" | "speaking" | "paused" | "error";

interface ArticleReadAloudProps {
  contentRef: RefObject<HTMLDivElement | null>;
  title: string;
}

function getArticleText(root: HTMLElement, title: string) {
  const clone = root.cloneNode(true) as HTMLElement;
  clone.querySelectorAll(
    "button, nav, aside, pre, code, figure, svg, img, video, audio, iframe, table, [aria-hidden='true'], .article-diagram, .diagram-explorer, .katex, .footnotes"
  ).forEach((element) => element.remove());

  const blocks = Array.from(
    clone.querySelectorAll<HTMLElement>("h1, h2, h3, h4, h5, h6, p, li, blockquote")
  ).filter((element) => !element.parentElement?.closest("p, li, blockquote"));

  const body = blocks
    .map((element) => (element.innerText || element.textContent || "")
      .replace(/[\t ]+/g, " ")
      .replace(/\s+/g, " ")
      .trim())
    .filter(Boolean)
    .join(". ");

  return [title.trim(), body].filter(Boolean).join(". ");
}

function splitForSpeech(text: string, maxLength = 1100) {
  const chunks: string[] = [];
  let remaining = text.trim();

  while (remaining.length > maxLength) {
    const sentenceBoundary = Math.max(
      remaining.lastIndexOf(". ", maxLength),
      remaining.lastIndexOf("? ", maxLength),
      remaining.lastIndexOf("! ", maxLength),
    );
    const wordBoundary = remaining.lastIndexOf(" ", maxLength);
    const splitAt = sentenceBoundary > maxLength * 0.55
      ? sentenceBoundary + 1
      : wordBoundary > maxLength * 0.55
        ? wordBoundary
        : maxLength;

    chunks.push(remaining.slice(0, splitAt).trim());
    remaining = remaining.slice(splitAt).trim();
  }

  if (remaining) chunks.push(remaining);
  return chunks;
}

export default function ArticleReadAloud({ contentRef, title }: ArticleReadAloudProps) {
  const [status, setStatus] = useState<PlaybackStatus>("idle");
  const [message, setMessage] = useState("");
  const chunksRef = useRef<string[]>([]);
  const indexRef = useRef(0);
  const runId = useRef(0);
  const nextChunkTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const supported =
    typeof window !== "undefined" &&
    "speechSynthesis" in window &&
    typeof SpeechSynthesisUtterance !== "undefined";

  const clearNextChunkTimer = () => {
    if (nextChunkTimer.current !== null) {
      clearTimeout(nextChunkTimer.current);
      nextChunkTimer.current = null;
    }
  };

  const stop = () => {
    runId.current += 1;
    clearNextChunkTimer();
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
    utterance.lang = document.documentElement.lang || "en-US";
    utterance.rate = 0.9;
    utterance.pitch = 1;
    utterance.volume = 1;

    utterance.onend = () => {
      if (runId.current !== currentRun) return;
      indexRef.current += 1;
      // A short gap prevents mobile speech engines from dropping queued chunks.
      nextChunkTimer.current = setTimeout(() => {
        nextChunkTimer.current = null;
        speakNext(currentRun);
      }, 120);
    };

    utterance.onerror = (event) => {
      if (runId.current !== currentRun || event.error === "canceled" || event.error === "interrupted") return;
      setStatus("error");
      setMessage("Audio playback stopped. Tap Listen to try again.");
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
      setMessage("The article is still loading. Try again in a moment.");
      return;
    }

    const chunks = splitForSpeech(getArticleText(root, title));
    if (!chunks.length) {
      setStatus("error");
      setMessage("No readable article text was found.");
      return;
    }

    runId.current += 1;
    const currentRun = runId.current;
    clearNextChunkTimer();
    window.speechSynthesis.cancel();
    chunksRef.current = chunks;
    indexRef.current = 0;
    setMessage("");
    setStatus("speaking");

    // Resume a paused Android/Chrome speech engine before starting a fresh queue.
    window.speechSynthesis.resume();
    speakNext(currentRun);
  };

  useEffect(() => () => {
    runId.current += 1;
    clearNextChunkTimer();
    window.speechSynthesis?.cancel();
  }, []);

  return (
    <div className="article-read-aloud" role="group" aria-label="Article audio controls">
      {status === "idle" || status === "error" ? (
        <button type="button" onClick={start} disabled={!supported} className="article-read-aloud__main">
          <Volume2 size={16} aria-hidden="true" />
          <span>Listen</span>
        </button>
      ) : status === "speaking" ? (
        <button type="button" onClick={() => {
          clearNextChunkTimer();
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
