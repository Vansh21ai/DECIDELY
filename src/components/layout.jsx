import { useEffect, useState } from "react";
import { Link, NavLink, Navigate, Outlet, useLocation, useNavigate } from "react-router-dom";
import { Icon } from "./ui.jsx";
import { APP_NAME, APP_TAGLINE, DISCLAIMER, LOGO, NAV_LINKS, OFFICIAL_RESOURCES, pathForSection } from "../constants.js";
import { useAuth, useToast } from "../state.jsx";

/* ============================================================
   Footer
   ============================================================ */

/** Footer — brand, section links, official resources and the disclaimer. */
function Footer() {
  return (
    <footer className="footer">
      <div className="shell">
        <div className="footer__grid">
          <div className="footer__col">
            <div className="footer__brand">
              <span className="nav__mark" aria-hidden="true">
                <img src={LOGO} alt="" />
              </span>
              {APP_NAME}
            </div>
            <p className="footer__meta">{APP_TAGLINE}</p>
          </div>

          <div className="footer__col">
            <Link to="/features">Feature tour</Link>
            <h5 className="footer__col-title">Official resources</h5>
            <nav className="footer__links" aria-label="Official resources">
              {OFFICIAL_RESOURCES.map((res) => (
                <a key={res.label} href={res.url} target="_blank" rel="noopener noreferrer">
                  {res.label}
                  <Icon name="external" />
                </a>
              ))}
            </nav>
          </div>
        </div>

        <p className="footer__disclaimer">{DISCLAIMER}</p>
        <div className="footer__bottom">
          <p className="footer__meta">
            Demo build · No passwords, OTPs, card numbers, bank details, or identity numbers are collected or stored in your browser.
          </p>
          <p className="footer__meta">© {new Date().getFullYear()} {APP_NAME}</p>
        </div>
      </div>
    </footer>
  );
}

/* ============================================================
   Navbar
   ============================================================ */

/**
 * Navbar — brand, section links (NavLink highlights the current page),
 * a simple Logout button, and a phone drawer.
 */
function Navbar() {
  const { user, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [drawerOpen, setDrawerOpen] = useState(false);

  function handleLogout() {
    setDrawerOpen(false);
    logout();
    toast.info("You have been logged out.");
    navigate("/login", { replace: true });
  }

  const linkClass = ({ isActive }) => `nav__link ${isActive ? "nav__link--active" : ""}`;

  // Four main items keep the bar simple; the feature tour is linked in the footer.
  const links = NAV_LINKS.filter((link) => link.id !== "features").map((link) => (
    <NavLink
      key={link.id}
      to={pathForSection(link.id)}
      end={link.id === "dashboard"}
      className={linkClass}
      onClick={() => setDrawerOpen(false)}
    >
      {link.label}
    </NavLink>
  ));

  return (
    <header className="nav">
      <div className="shell">
        <div className="nav__inner">
          <Link to="/" className="nav__brand" aria-label={`${APP_NAME} — back to dashboard`}>
            <span className="nav__mark" aria-hidden="true">
              <img src={LOGO} alt="" />
            </span>
            {APP_NAME}
          </Link>

          <nav className="nav__links" aria-label="Sections">
            {links}
          </nav>

          <div className="nav__right">
            <span className="nav__profile" title={user.email}>
              <b aria-hidden="true">{user.name.trim().charAt(0).toUpperCase()}</b>
              <span>{user.name.trim().split(" ")[0]}</span>
            </span>

            <button type="button" className="nav__logout" onClick={handleLogout}>
              <Icon name="logout" /> Logout
            </button>

            <button
              type="button"
              className="nav__burger"
              aria-expanded={drawerOpen}
              aria-controls="mobile-menu"
              aria-label={drawerOpen ? "Close menu" : "Open menu"}
              onClick={() => setDrawerOpen((open) => !open)}
            >
              <Icon name={drawerOpen ? "chevron" : "menu"} />
            </button>
          </div>
        </div>

        <div className={`nav__drawer ${drawerOpen ? "nav__drawer--open" : ""}`} id="mobile-menu">
          {links}
          <button type="button" className="nav__drawer-logout" onClick={handleLogout}>
            <Icon name="logout" /> Logout
          </button>
        </div>
      </div>
    </header>
  );
}

/* ============================================================
   AppLayout
   ============================================================ */

/** Scroll to the top whenever the route changes. */
function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

/** AppLayout — shared page frame: navbar, routed page, footer. */
export function AppLayout() {
  return (
    <div className="app">
      <a className="skip-link" href="#content">Skip to content</a>
      <ScrollToTop />
      <Navbar />
      <main id="content" className="shell page-main">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

/* ============================================================
   ProtectedRoute
   ============================================================ */

/**
 * ProtectedRoute — a layout route. Signed-in users see the nested routes;
 * everyone else is sent to /login and brought back to the page they wanted.
 */
export function ProtectedRoute() {
  const { user } = useAuth();
  const location = useLocation();
  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;
  return <Outlet />;
}
