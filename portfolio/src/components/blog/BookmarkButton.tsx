import { useEffect, useState } from "react";

const STORAGE_KEY = "portfolio:saved-articles";

function readSaved(): string[] {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");
    return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}

export function getSavedArticleSlugs() {
  return readSaved();
}

export function BookmarkButton({ slug, title }: { slug: string; title: string }) {
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const refresh = () => setSaved(readSaved().includes(slug));
    refresh();
    window.addEventListener("portfolio:bookmarks-changed", refresh);
    window.addEventListener("storage", refresh);
    return () => {
      window.removeEventListener("portfolio:bookmarks-changed", refresh);
      window.removeEventListener("storage", refresh);
    };
  }, [slug]);

  const toggle = () => {
    const current = readSaved();
    const next = current.includes(slug) ? current.filter((item) => item !== slug) : [...current, slug];
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      setSaved(next.includes(slug));
      window.dispatchEvent(new Event("portfolio:bookmarks-changed"));
    } catch {
      // Keep the current state if browser storage is unavailable.
    }
  };

  return (
    <button type="button" className="article-bookmark" onClick={toggle} aria-pressed={saved}
      aria-label={saved ? `Remove ${title} from saved articles` : `Save ${title} to reading list`}>
      <span aria-hidden="true">{saved ? "◆" : "◇"}</span>{saved ? "Saved" : "Save"}
    </button>
  );
}
