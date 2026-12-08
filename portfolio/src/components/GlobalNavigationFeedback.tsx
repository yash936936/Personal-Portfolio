import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

const MINIMUM_FEEDBACK_MS = 520;
const PORTFOLIO_HOSTS = new Set(["yash-malik.vercel.app", "personal-portfolio-yashmalik.vercel.app"]);

function isPortfolioUrl(url: URL) {
  return url.origin === window.location.origin || PORTFOLIO_HOSTS.has(url.hostname);
}

export default function GlobalNavigationFeedback() {
  const [visible, setVisible] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const timerRef = useRef<number | null>(null);
  const pendingRef = useRef(0);

  const showFeedback = useCallback(() => {
    setVisible(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    if (pendingRef.current > 0) return;
    timerRef.current = window.setTimeout(() => {
      setVisible(false);
      timerRef.current = null;
    }, MINIMUM_FEEDBACK_MS);
  }, []);

  useEffect(() => {
    showFeedback();
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, [location.key, showFeedback]);

  useEffect(() => {
    const normalizeBlogLinks = () => {
      const article = document.querySelector(".blog-article__content");
      if (!article) return;
      article.querySelectorAll<HTMLAnchorElement>("a[href]").forEach((anchor) => {
        try {
          const url = new URL(anchor.href, window.location.href);
          if (url.protocol !== "http:" && url.protocol !== "https:") return;
          if (!isPortfolioUrl(url)) {
            if (anchor.target !== "_blank") anchor.target = "_blank";
            if (anchor.rel !== "noopener noreferrer") anchor.rel = "noopener noreferrer";
          } else if (anchor.target === "_blank") {
            anchor.removeAttribute("target");
            anchor.removeAttribute("rel");
          }
        } catch {
          // Leave malformed or unsupported links unchanged.
        }
      });
    };

    normalizeBlogLinks();
    const observer = new MutationObserver(normalizeBlogLinks);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [location.pathname]);

  useEffect(() => {
    const onPendingStart = () => {
      pendingRef.current += 1;
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
      timerRef.current = null;
      setVisible(true);
    };
    const onPendingEnd = () => {
      pendingRef.current = Math.max(0, pendingRef.current - 1);
      if (pendingRef.current === 0) showFeedback();
    };
    document.addEventListener("portfolio:loading-start", onPendingStart);
    document.addEventListener("portfolio:loading-end", onPendingEnd);
    return () => {
      document.removeEventListener("portfolio:loading-start", onPendingStart);
      document.removeEventListener("portfolio:loading-end", onPendingEnd);
    };
  }, [showFeedback]);

  useEffect(() => {
    const onDocumentClick = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest<HTMLAnchorElement>("a[href]");
      if (!anchor || anchor.hasAttribute("download")) return;

      let url: URL;
      try {
        url = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }

      if (url.protocol !== "http:" && url.protocol !== "https:") return;
      const isExternal = !isPortfolioUrl(url);
      const isBlogArticleLink = Boolean(anchor.closest(".blog-article__content"));

      if (isExternal && isBlogArticleLink) {
        if (anchor.target !== "_blank") anchor.target = "_blank";
        if (anchor.rel !== "noopener noreferrer") anchor.rel = "noopener noreferrer";
        showFeedback();
        return;
      }

      if (isExternal) return;

      if (/\.(?:pdf|png|jpe?g|gif|svg|webp|avif|xml|txt|zip|mp4|webm|json)$/i.test(url.pathname)) {
        if (anchor.target === "_blank") anchor.removeAttribute("target");
        return;
      }

      if (url.pathname === window.location.pathname && url.search === window.location.search && url.hash) return;

      event.preventDefault();
      if (anchor.target === "_blank") anchor.removeAttribute("target");
      showFeedback();
      navigate(url.pathname + url.search + url.hash);
    };

    document.addEventListener("click", onDocumentClick, true);
    return () => document.removeEventListener("click", onDocumentClick, true);
  }, [navigate, showFeedback]);

  return (
    <div className={"global-loading " + (visible ? "global-loading--visible" : "")} aria-hidden="true">
      <span className="global-loading__bar" />
      <span className="global-loading__glow" />
    </div>
  );
}
