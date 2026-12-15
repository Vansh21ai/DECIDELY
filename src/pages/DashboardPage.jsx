import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Icon, StatCard } from "../components/ui.jsx";
import { selectAccount, useAuth, useFinanceStore } from "../state.jsx";
import { formatINR, formatPercent, summarise } from "../utils.js";

const QUICK_START = [
  { to: "/compare", icon: "shield", title: "Compare options", text: "See government schemes and private products side by side." },
  { to: "/planner", icon: "calendar", title: "Plan a goal", text: "Find out how much to save each month." },
  { to: "/investments", icon: "chart", title: "Track investments", text: "Record what you invest and search mutual funds." },
];

/** DashboardPage: what the app does, where to start, and the user's money. */
export default function DashboardPage() {
  const { user } = useAuth();
  const account = useFinanceStore(selectAccount(user.email));

  const [now] = useState(() => Date.now());
  const summary = useMemo(() => summarise(account.investments, account.balance, now), [account, now]);

  const firstName = user.name.trim().split(/\s+/)[0];
  const count = account.investments.length;

  return (
    <>
      <header className="home-hero">
        <h1>Compare before you invest</h1>
        <p>Hi {firstName}. Decidely puts government schemes and private products side by side, in plain language.</p>
        <Link to="/compare" className="btn btn--primary">Start comparing</Link>
      </header>

      <section className="quick" aria-label="Quick start">
        {QUICK_START.map((q) => (
          <Link key={q.to} to={q.to}>
            <Icon name={q.icon} />
            <h3>{q.title}</h3>
            <p>{q.text}</p>
          </Link>
        ))}
      </section>

      <section className="money" aria-labelledby="money-heading">
        <h2 id="money-heading">Your money</h2>
        <p>Practice figures that you enter yourself. No real money moves.</p>
        <div className="stat-grid">
          <StatCard label="Available balance" value={formatINR(summary.balance)} note="Cash you have not invested yet" icon="landmark" />
          <StatCard label="Total invested" value={formatINR(summary.invested)} note={`${count} investment${count === 1 ? "" : "s"}`} icon="chart" />
          <StatCard
            label="Estimated value"
            value={formatINR(summary.current)}
            note={
              summary.invested > 0
                ? `${summary.gain >= 0 ? "+" : "-"}${formatINR(Math.abs(summary.gain))} (${formatPercent(summary.gainPct)}) estimated return`
                : "What your investments may be worth today"
            }
            icon="shield"
          />
        </div>
      </section>
    </>
  );
}
