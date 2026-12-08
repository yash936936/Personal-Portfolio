import { useCallback, useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

const MINIMUM_FEEDBACK_MS = 520;

export default function GlobalNavigationFeedback() {
  const [visible, setVisible] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const timerRef = useRef<number | null>(null);

  const showFeedback = useCallback(() => {
    setVisible(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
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
          if (url.origin !== window.location.origin) {
            anchor.target = "_blank";
            anchor.rel = "noopener noreferrer";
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
    observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["href", "target"] });
    return () => observer.disconnect();
  }, [location.pathname]);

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

      const isExternal = url.origin !== window.location.origin;
      const isBlogArticleLink = Boolean(anchor.closest(".blog-article__content"));

      if (isExternal && isBlogArticleLink) {
        anchor.target = "_blank";
        anchor.rel = "noopener noreferrer";
        showFeedback();
        return;
      }

      if (isExternal) return;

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
      <span className="sr-only" role="status">Loading page</span>
    </div>
  );
}
