import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Icon from "../Icon.jsx";
import { NAV_LINKS, APP_NAME } from "../data.js";
import logo from "../assets/decidely-logo.jpeg";

export function pathForSection(id) {
  return id === "dashboard" ? "/" : `/${id}`;
}

/**
 * Navbar — brand, section links, a user menu (desktop), and a simple menu
 * button with a drawer on phones.
 *
 * Everything here is plain useState — no useEffect / useRef / useLocation.
 * That means there's no "click outside to close" behaviour and no active-link
 * highlighting; menus just open and close on click, which keeps the
 * component easy to follow.
 */
export default function Navbar({ user, onLogout }) {
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const firstName = ((user && user.name) || "Guest").trim().split(/\s+/)[0];
  const initial = firstName.charAt(0).toUpperCase();

  function go(sectionId) {
    setDrawerOpen(false);
    setMenuOpen(false);
    navigate(pathForSection(sectionId));
  }

  const linkButtons = NAV_LINKS.map((link) => (
    <button key={link.id} type="button" className="nav__link" onClick={() => go(link.id)}>
      {link.label}
    </button>
  ));

  return (
    <header className="nav">
      <div className="shell">
        <div className="nav__inner">
          <button
            type="button"
            className="nav__brand"
            onClick={() => go("dashboard")}
            aria-label={`${APP_NAME} — back to dashboard`}
          >
            <span className="nav__mark" aria-hidden="true">
              <img src={logo} alt="" />
            </span>
            {APP_NAME}
          </button>

          <nav className="nav__links" aria-label="Sections">
            {linkButtons}
          </nav>

          <div className="nav__right">
            <div className="nav__user">
              <button
                type="button"
                className="nav__trigger"
                aria-haspopup="menu"
                aria-expanded={menuOpen}
                onClick={() => setMenuOpen((open) => !open)}
              >
                <span className="avatar" aria-hidden="true">
                  {initial}
                </span>
                <span className="nav__name">{firstName}</span>
                <Icon name="chevron" className={`icon nav__caret ${menuOpen ? "nav__caret--open" : ""}`} />
                <span className="sr-only">Account options</span>
              </button>

              <div className="nav__menu" role="menu" style={{ display: menuOpen ? "block" : "none" }}>
                <div className="nav__menu-mail">
                  <b>{firstName}</b>
                  <span>{(user && user.email) || ""}</span>
                </div>
                <button type="button" role="menuitem" onClick={() => go("dashboard")}>
                  <Icon name="chart" className="icon" /> Dashboard
                </button>
                <button type="button" role="menuitem" onClick={onLogout}>
                  <Icon name="logout" className="icon" /> Logout
                </button>
              </div>
            </div>

            <button
              type="button"
              className="nav__burger"
              aria-expanded={drawerOpen}
              aria-controls="mobile-menu"
              aria-label={drawerOpen ? "Close menu" : "Open menu"}
              onClick={() => setDrawerOpen((open) => !open)}
            >
              <Icon name={drawerOpen ? "chevron" : "menu"} className="icon" />
            </button>
          </div>
        </div>

        <div className="nav__drawer" id="mobile-menu" style={{ display: drawerOpen ? "block" : "none" }}>
          {linkButtons}
          <button type="button" className="nav__drawer-logout" onClick={onLogout}>
            <Icon name="logout" className="icon" /> Logout ({firstName})
          </button>
        </div>
      </div>
    </header>
  );
}
