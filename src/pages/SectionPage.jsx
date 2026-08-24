import { useNavigate } from "react-router-dom";
import Icon from "../Icon.jsx";
import { SECTIONS } from "../data.js";
import Navbar from "../components/Navbar.jsx";
import { Footer } from "../components/QuickAction.jsx";

/**
 * SectionPage — a tidy "coming soon" placeholder for Investments, Insurance,
 * and Government.
 */
export default function SectionPage({ sectionId, user, onLogout }) {
  const navigate = useNavigate();

  const section = SECTIONS[sectionId] || SECTIONS.investments;

  function handleLogout() {
    onLogout();
    navigate("/");
  }

  return (
    <div className="app">
      <Navbar user={user} onLogout={handleLogout} />

      <main className="shell" style={{ flex: 1 }}>
        <section className="placeholder">
          <span className="tag tag--demo">{section.eyebrow}</span>
          <h1 style={{ marginTop: "14px" }}>{section.title}</h1>
          <p className="placeholder__intro">{section.intro}</p>

          <div className="placeholder__cols">
            <div>
              <span className="eyebrow">Planned for this section</span>
              <ul className="check-list" style={{ marginTop: "10px" }}>
                {section.points.map((point) => (
                  <li key={point}>
                    <Icon name="check" className="icon" />
                    <span>{point}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="card panel">
              <div className="panel__head">
                <div>
                  <h3>Official sources to be linked</h3>
                  <p>Every fact will point back to a named authority.</p>
                </div>
              </div>
              <ul className="check-list" style={{ marginTop: "12px" }}>
                {section.sources.map((source) => (
                  <li key={source}>
                    <Icon name="shield" className="icon" style={{ color: "var(--blue)" }} />
                    <span>{source}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap", marginTop: "22px" }}>
            <button type="button" className="btn btn--primary" onClick={() => navigate("/")}>
              <Icon name="arrow" className="icon" style={{ transform: "rotate(180deg)" }} />
              Back to dashboard
            </button>
            <button type="button" className="btn btn--primary" onClick={() => navigate("/compare")}>
              <Icon name="chart" className="icon" />
              Compare Companies & Govt Schemes
            </button>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
