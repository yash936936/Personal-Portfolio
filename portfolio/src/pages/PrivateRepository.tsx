import { Link, useSearchParams } from "react-router-dom";
import "./PrivateRepository.css";

export default function PrivateRepository() {
  const [params] = useSearchParams();
  const repository = params.get("repo");
  return (
    <section className="private-repository">
      <div className="private-repository__content">
        <span className="private-repository__eyebrow">GITHUB / ACCESS RESTRICTED</span>
        <p className="private-repository__code" aria-hidden="true">PRIVATE</p>
        <h1>Oops! This repository is private.</h1>
        <p className="private-repository__message">
          {repository ? <>The repository <strong>{repository}</strong> is not publicly accessible. </> : "This repository is not publicly accessible. "}
          For more information or access, please contact me.
        </p>
        <nav className="private-repository__actions" aria-label="Next steps">
          <Link to="/contact" className="private-repository__button private-repository__button--primary">Contact me <span aria-hidden="true">↗</span></Link>
          <Link to="/work" className="private-repository__button">Back to work</Link>
          <Link to="/" className="private-repository__text-link">Return home</Link>
        </nav>
      </div>
      <span className="private-repository__footnote" aria-hidden="true">ACCESS LEVEL / PRIVATE</span>
    </section>
  );
}
