import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { heroLines, heroTag } from "../../data/content";
import "./Hero.css";

type Tilt = "top" | "bottom";

export default function Hero() {
  const [entered, setEntered] = useState(false);
  const [tilt, setTilt] = useState<Tilt>("top");
  const lastScrollY = useRef(0);
  const index = tilt === "top" ? 0 : 1;

  useEffect(() => {
    const timer = window.setTimeout(() => setEntered(true), 80);
    lastScrollY.current = window.scrollY;
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) return;

    let frame = 0;
    const onScroll = () => {
      if (frame) return;
      frame = window.requestAnimationFrame(() => {
        const currentY = window.scrollY;
        const delta = currentY - lastScrollY.current;

        // Ignore tiny wheel/touch fluctuations so the hero does not flicker
        // when the user pauses or changes scroll direction slightly.
        if (Math.abs(delta) >= 16) {
          const nextTilt: Tilt = delta > 0 ? "bottom" : "top";
          setTilt((currentTilt) => currentTilt === nextTilt ? currentTilt : nextTilt);
          lastScrollY.current = currentY;
        }
        frame = 0;
      });
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      if (frame) window.cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <section className={`hero ${entered ? "hero--entered" : ""}`}>
      <div className="container hero__inner">
        <div className="hero__visual">
          <div className={`hero__depth-scene hero__switch hero__switch--${tilt}`} aria-hidden="true">
            <div className="hero__depth-layer hero__depth-layer--far" />
            <div className="hero__depth-layer hero__depth-layer--extrusion" />
            <div className="hero__depth-layer hero__depth-layer--mid" />
            <div className="hero__depth-layer hero__depth-layer--close">
              <span className="hero__switch-control">
                <svg viewBox="0 0 64 64" focusable="false">
                  <path d="M13 32h37M36 17l15 15-15 15" />
                </svg>
              </span>
            </div>
          </div>
          <span className="hero__visual-hint">Scroll to explore</span>
        </div>
        <div className="hero__content">
          <span className="eyebrow hero__eyebrow">{heroTag}</span>
          <div className="hero__headline-stack">
            {heroLines.map((line, lineIndex) => (
              <h1
                key={line.title}
                className={`hero__headline ${lineIndex === index ? "hero__headline--active" : ""}`}
                aria-hidden={lineIndex !== index}
              >
                {line.title.split("\n").map((part) => (
                  <span className="hero__headline-row" key={part}><span>{part}</span></span>
                ))}
              </h1>
            ))}
          </div>
          <div className="hero__content-footer">
            <div className="hero__sub-stack">
              {heroLines.map((line, lineIndex) => (
                <p key={line.sub} className={`hero__sub ${lineIndex === index ? "hero__sub--active" : ""}`} aria-hidden={lineIndex !== index}>
                  {line.sub}
                </p>
              ))}
            </div>
            <div className="hero__actions">
              <Link to="/contact" className="hero__cta">Let&apos;s talk</Link>
              <Link to="/work" className="hero__work-link">See the work</Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
