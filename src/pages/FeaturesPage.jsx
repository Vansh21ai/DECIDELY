import { useState } from "react";
import { Link } from "react-router-dom";
import { Tabs } from "../components/ui.jsx";

const F = [
  ["build", "Goal planner", "Inflation-adjusted monthly target with reasons for each rejection", "useForm, useMemo, CRUD", "/planner"],
  ["build", "Scheme pages", "A shareable page for every product", "Dynamic routes, useParams", "/schemes/govt-ppf"],
  ["build", "Smart compare", "Questionnaire, ranking, search, filter and sort", "Controlled inputs, debounce, pagination", "/compare"],
  ["data", "Live mutual funds", "Search real funds with loading and retry", "REST API, custom useFetch", "/investments"],
  ["data", "Portfolio", "Add, edit and sell investments", "Zustand, CRUD, modals, toasts", "/investments"],
  ["ship", "Fast and safe loading", "Pages load on demand behind a login", "lazy, Suspense, protected routes", "/"],
];
const TABS = [{ id: "all", label: "All" }, { id: "build", label: "Problem solving" }, { id: "data", label: "Data" }, { id: "ship", label: "Production" }];

export default function FeaturesPage() {
  const [tab, setTab] = useState("all");
  return (
    <>
      <header className="page-head"><h1>Feature tour</h1><p>Open any feature to demo it live.</p></header>
      <Tabs tabs={TABS} value={tab} onChange={setTab} label="Feature groups" />
      <div className="grid-actions">
        {F.filter((f) => tab === "all" || f[0] === tab).map(([, title, text, topics, to]) => (
          <Link key={title} to={to} className="action-card feature">
            <h4>{title}</h4><p>{text}</p><span>{topics}</span>
          </Link>
        ))}
      </div>
    </>
  );
}
