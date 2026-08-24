import { useNavigate } from "react-router-dom";
import Icon from "../Icon.jsx";
import { APP_TAGLINE, POLICIES, QUICK_ACTIONS } from "../data.js";
import Navbar from "../components/Navbar.jsx";
import { Footer, QuickAction } from "../components/QuickAction.jsx";
import InfoCard from "../components/InfoCard.jsx";

function greeting(now) {
  const hour = now.getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

/** DashboardPage — the signed-in home screen: welcome hero, project intro, and a sample. */
export default function DashboardPage({ user, onLogout }) {
  const navigate = useNavigate();

  const now = new Date();
  const firstName = ((user && user.name) || "Guest").trim().split(/\s+/)[0];
  const longDate = now.toLocaleDateString(undefined, {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  // A small preview of the Compare feature, built from the same data it uses.
  const sampleGovt = POLICIES.find((p) => p.id === "govt-ppf");
  const samplePrivate = POLICIES.find((p) => p.id === "pvt-elss");

  function handleLogout() {
    onLogout();
    navigate("/");
  }
       
  return (
    <div className="app">
      <Navbar user={user} onLogout={handleLogout} />

      <main className="shell" style={{ flex: 1 }}>
        <section className="hero" aria-labelledby="welcome-heading">
          <div className="hero__inner">
            <div>
              <span className="hero__eyebrow">
                <i /> Personal dashboard
              </span>
              <h1 id="welcome-heading">
                {greeting(now)}, <em>{firstName}</em>
              </h1>
              <p className="hero__text">{APP_TAGLINE}</p>
            </div>
            <div className="hero__side">
              <p className="hero__date">
                <Icon name="calendar" className="icon" />
                {longDate}
              </p>
            </div>
          </div>
        </section>

        <section className="section" aria-label="About this project">
          <div className="section-head">
            <div>
              <span className="eyebrow">About this project</span>
              <h2 style={{ marginTop: "6px" }}>What Decidely does</h2>
            </div>
          </div>
          <div className="card panel">
            <p>
              Decidely helps people place a government scheme and a private company product
              side by side, using the same set of plain-language fields for both, so the
              comparison stays fair. This build focuses on the core idea first: the Compare
              page below. Investments, Insurance, and Government sections will be filled in
              during the next stage of the project.
            </p>
          </div>
        </section>

        <section className="section" aria-label="Explore the app">
          <div className="section-head">
            <div>
              <span className="eyebrow">Get started</span>
              <h2 style={{ marginTop: "6px" }}>Where would you like to go?</h2>
            </div>
          </div>
          <div className="grid-actions">
            {QUICK_ACTIONS.map((action, index) => (
              <QuickAction
                key={action.id}
                icon={action.icon}
                title={action.title}
                text={action.text}
                action={action.action}
                onClick={() => navigate(action.id === "dashboard" ? "/" : `/${action.id}`)}
                delay={index * 80}
              />
            ))}
          </div>
        </section>

        <section className="section" aria-label="Sample comparison">
          <div className="section-head">
            <div>
              <span className="eyebrow">Sneak peek</span>
              <h2 style={{ marginTop: "6px" }}>A quick look at the Compare demo</h2>
              <p>Two real entries from the Compare page, shown here as a preview.</p>
            </div>
          </div>
          <div className="grid-cards">
            <InfoCard
              label={sampleGovt.name}
              value={sampleGovt.returns}
              note="Government scheme"
              icon="shield"
              accent="navy"
            />
            <InfoCard
              label={samplePrivate.name}
              value={samplePrivate.returns}
              note="Private company product"
              icon="chart"
              accent="gold"
            />
          </div>
          <button
            type="button"
            className="btn btn--primary"
            style={{ marginTop: "16px" }}
            onClick={() => navigate("/compare")}
          >
            Open full comparison
            <Icon name="arrow" className="icon" />
          </button>
        </section>
      </main>

      <Footer />
    </div>
  );
}
