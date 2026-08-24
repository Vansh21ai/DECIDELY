import { useNavigate } from "react-router-dom";
import Icon from "../Icon.jsx";
import { NAV_LINKS, DISCLAIMER, APP_NAME, APP_TAGLINE, OFFICIAL_RESOURCES } from "../data.js";
import { pathForSection } from "./Navbar.jsx";
import logo from "../assets/decidely-logo.jpeg";

/** QuickAction — a wide button card that opens a section. */
export function QuickAction({ icon, title, text, action, onClick, delay = 0 }) {
  return (
    <article className="action-card" style={{ animationDelay: `${delay}ms` }}>
      <span className="action-card__icon" aria-hidden="true">
        <Icon name={icon} className="icon" />
      </span>
      <h4>{title}</h4>
      <p>{text}</p>
      <button type="button" className="btn btn--ghost btn--sm" onClick={onClick}>
        {action}
        <Icon name="arrow" className="icon" />
      </button>
    </article>
  );
}

/** Footer — brand, section links, official resources, and the disclaimer. */
export function Footer() {
  const navigate = useNavigate();

  return (
    <footer className="footer">
      <div className="shell">
        <div className="footer__grid">
          <div className="footer__col">
            <div className="footer__brand">
              <span className="nav__mark" aria-hidden="true">
                <img src={logo} alt="" />
              </span>
              {APP_NAME}
            </div>
            <p className="footer__meta" style={{ marginTop: "8px" }}>
              {APP_TAGLINE}
            </p>
          </div>

          <div className="footer__col">
            <h5 className="footer__col-title">Sections</h5>
            <nav className="footer__links" aria-label="Footer sections">
              {NAV_LINKS.map((link) => (
                <button key={link.id} type="button" onClick={() => navigate(pathForSection(link.id))}>
                  {link.label}
                </button>
              ))}
            </nav>
          </div>

          <div className="footer__col">
            <h5 className="footer__col-title">Official resources</h5>
            <nav className="footer__links" aria-label="Official resources">
              {OFFICIAL_RESOURCES.map((res) => (
                <a key={res.label} href={res.url} target="_blank" rel="noopener noreferrer">
                  {res.label}
                  <Icon name="external" className="icon" />
                </a>
              ))}
            </nav>
          </div>
        </div>

        <p className="footer__disclaimer">{DISCLAIMER}</p>
        <div className="footer__bottom">
          <p className="footer__meta">
            Demo build · No passwords, OTPs, card numbers, bank details, or identity numbers are
            collected or stored in your browser.
          </p>
          <p className="footer__meta">© {new Date().getFullYear()} {APP_NAME}</p>
        </div>
      </div>
    </footer>
  );
}

