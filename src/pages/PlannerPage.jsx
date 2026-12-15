import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { TextField } from "../components/ui.jsx";
import { POLICIES } from "../constants.js";
import { useForm, useLocalStorage } from "../hooks.js";
import { futureCost, planGoal } from "../planner.js";
import { useToast } from "../state.jsx";
import { formatINR } from "../utils.js";

const range = (min, max) => (v) => (Number(v) >= min && Number(v) <= max ? "" : `Enter ${min} to ${max}.`);
const RULES = { cost: range(1000, 1e9), years: range(1, 40), age: range(18, 90), budget: range(100, 1e7) };
const FIELDS = [["cost", "Cost of the goal today (₹)"], ["years", "Years until you need it"], ["age", "Your age"], ["budget", "You can save per month (₹)"]];

export default function PlannerPage() {
  const toast = useToast();
  const form = useForm({ cost: "500000", years: "7", age: "25", budget: "6000" }, RULES);
  const [saved, setSaved] = useLocalStorage("decidely.goals", []);
  const [goal, setGoal] = useState(() => ({ cost: 500000, years: 7, age: 25, budget: 6000 }));
  const results = useMemo(() => planGoal(goal, POLICIES), [goal]);
  const show = (g) => setGoal(Object.fromEntries(Object.entries(g).map(([k, v]) => [k, Number(v)])));

  return (
    <>
      <header className="page-head">
        <h1>Goal planner</h1>
        <p>Find out what to save each month, and which options really work for your deadline.</p>
      </header>
      <form className="card panel planner" noValidate onSubmit={form.handleSubmit(show)}>
        {FIELDS.map(([name, label]) => <TextField key={name} label={label} type="number" {...form.field(name)} />)}
        <button className="btn btn--primary" type="submit">Plan my goal</button>
      </form>
      <p className="answer" role="status">
        {formatINR(goal.cost)} today will cost about <strong>{formatINR(futureCost(goal.cost, goal.years))}</strong> in {goal.years} years at 6% inflation.
      </p>
      <button type="button" className="btn btn--primary" onClick={() => { setSaved((s) => [{ ...goal, id: Date.now() }, ...s]); toast.success("Goal saved."); }}>Save goal</button>
      <ul className="plan-list">
        {results.map(({ policy, monthly, problems, affordable }) => {
          const ok = !problems.length;
          const tone = !ok ? "no" : affordable ? "yes" : "gap";
          return (
            <li key={policy.id} className={`plan plan--${tone}`}>
              <div>
                <Link to={`/schemes/${policy.id}`}>{policy.name}</Link>
                <p>{!ok ? problems.join(". ") : affordable ? "Fits your monthly budget" : `Short by ${formatINR(monthly - goal.budget)} a month`}</p>
              </div>
              {ok && <b>{formatINR(monthly)}<small> / month</small></b>}
            </li>
          );
        })}
      </ul>
      <p className="muted">Uses the lowest listed return, before tax. Market-linked returns are not guaranteed.</p>
      {saved.length > 0 && <h2>Saved goals</h2>}
      {saved.map(({ id, ...g }) => (
        <p key={id} className="saved">
          <button type="button" className="btn btn--primary" onClick={() => show(g)}>{formatINR(g.cost)} in {g.years} years</button>
          <button type="button" className="saved__del" onClick={() => setSaved((s) => s.filter((x) => x.id !== id))}>Delete</button>
        </p>
      ))}
    </>
  );
}
