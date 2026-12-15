import { Link, useParams } from "react-router-dom";
import { COMPARISON_FIELDS, DISCLAIMER, POLICIES } from "../constants.js";

export default function SchemePage() {
  const { id } = useParams();
  const policy = POLICIES.find((p) => p.id === id);
  if (!policy) return <section className="page-head"><h1>Scheme not found</h1><Link to="/compare">See all schemes</Link></section>;
  return (
    <>
      <header className="page-head"><h1>{policy.name}</h1><p>{policy.summary}</p></header>
      <dl className="quick" aria-label="Key facts">
        {[["Returns / cover", policy.returns], ["Risk", policy.riskLabel], ["Lock-in", policy.lockIn], ["Amount", policy.amountText]].map(([label, value]) => (
          <div key={label} className="keyfact"><dt>{label}</dt><dd>{value}</dd></div>
        ))}
      </dl>
      <h2>All details</h2>
      <dl className="card panel facts">
        {COMPARISON_FIELDS.map((f) => (
          <div key={f.id}><dt>{f.label}</dt><dd>{f.list ? policy[f.id].join(", ") : policy[f.id]}</dd></div>
        ))}
      </dl>
      <p><a href={policy.officialLink} target="_blank" rel="noopener noreferrer">Official source</a></p>
      <p className="muted">{DISCLAIMER}</p>
    </>
  );
}
