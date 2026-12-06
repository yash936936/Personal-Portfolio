import { useEffect, useState } from "react";

const STORAGE_KEY = "portfolio:saved-articles";
function readSaved(): string[] {
  try { const value = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]"); return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : []; }
  catch { return []; }
}
export function BookmarkButton({ slug, title }: { slug: string; title: string }) {
  const [saved, setSaved] = useState(false);
  useEffect(() => { setSaved(readSaved().includes(slug)); }, [slug]);
  const toggle = () => {
    const current = readSaved();
    const next = current.includes(slug) ? current.filter((item) => item !== slug) : [...current, slug];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    setSaved(next.includes(slug));
    window.dispatchEvent(new CustomEvent("portfolio:bookmarks-changed", { detail: next }));
  };
  return <button type="button" className="article-bookmark" onClick={toggle} aria-pressed={saved} aria-label={saved ? `Remove ${title} from saved articles` : `Save ${title} to reading list`}>
    <span aria-hidden="true">{saved ? "◆" : "◇"}</span>{saved ? "Saved" : "Save"}
  </button>;
}
export function getSavedArticleSlugs(): string[] { return readSaved(); }
