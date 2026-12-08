import { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";

export default function RepositoryGate() {
  const { owner = "", repo = "" } = useParams();
  const navigate = useNavigate();

  useEffect(() => {
    if (!/^[a-zA-Z0-9_.-]+$/.test(owner) || !/^[a-zA-Z0-9_.-]+$/.test(repo)) {
      navigate("/repo-private", { replace: true });
      return;
    }
    const controller = new AbortController();
    document.dispatchEvent(new Event("portfolio:loading-start"));
    const target = "https://github.com/" + owner + "/" + repo;
    fetch("https://api.github.com/repos/" + encodeURIComponent(owner) + "/" + encodeURIComponent(repo), {
      headers: { Accept: "application/vnd.github+json" },
      signal: controller.signal,
    }).then((response) => {
      if (response.status === 404) {
        navigate("/repo-private?repo=" + encodeURIComponent(owner + "/" + repo), { replace: true });
      } else if (response.ok) {
        window.location.replace(target);
      } else {
        window.location.replace(target);
      }
    }).catch(() => {
      if (!controller.signal.aborted) window.location.replace(target);
    }).finally(() => {
      document.dispatchEvent(new Event("portfolio:loading-end"));
    });
    return () => controller.abort();
  }, [owner, repo, navigate]);

  return (
    <section className="repo-gate" aria-live="polite">
      <span className="repo-gate__eyebrow">GITHUB / REPOSITORY</span>
      <h1>Checking repository access</h1>
      <p>Taking you to the project repository…</p>
      <span className="repo-gate__loader" aria-hidden="true" />
    </section>
  );
}
