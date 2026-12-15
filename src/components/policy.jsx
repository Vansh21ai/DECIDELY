import { createContext, useContext, useState } from "react";
import { Icon, Modal } from "./ui.jsx";
import { COMPARISON_FIELDS, POLICIES } from "../constants.js";
import { formatINR } from "../utils.js";

const RISK_WORDS = { 1: "Very low", 2: "Low", 3: "Moderate", 4: "High", 5: "Very high" };

/* ============================================================
   PolicyDetailContext
   ============================================================ */

/**
 * PolicyDetailContext — lets any card or table row open a product's details
 * with `openPolicy(id)`. One modal lives here, so no page needs its own route.
 */
const PolicyDetailContext = createContext(null);

export function PolicyDetailProvider({ children }) {
  const [policyId, setPolicyId] = useState(null);
  return (
    <PolicyDetailContext.Provider value={setPolicyId}>
      {children}
      {policyId ? <PolicyDetailModal key={policyId} policyId={policyId} onClose={() => setPolicyId(null)} /> : null}
    </PolicyDetailContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useOpenPolicy() {
  const open = useContext(PolicyDetailContext);
  if (!open) throw new Error("useOpenPolicy must be used inside <PolicyDetailProvider>");
  return open;
}

/* ============================================================
   PolicyCard
   ============================================================ */

/** Percentage ring-free "match" pill used on recommendation cards. */
export function MatchBadge({ score }) {
  const tone = score >= 70 ? "high" : score >= 45 ? "mid" : "low";
  return <span className={`match match--${tone}`}>{score}% match</span>;
}

export function TypeTag({ type }) {
  return (
    <span className={`tag ${type === "govt" ? "tag--verified" : "tag--historical"}`}>
      {type === "govt" ? "Government" : "Private"}
    </span>
  );
}

/**
 * PolicyCard — one product summary. Optional props extend it for the
 * recommendation view (score, reasons, cautions) and for compare selection.
 */
export function PolicyCard({ policy, score, reasons, cautions, selected, onToggle, disabledSelect }) {
  const openPolicy = useOpenPolicy();
  return (
    <article className={`policy-card ${selected ? "policy-card--selected" : ""}`}>
      <div className="policy-card__top">
        <div className="policy-card__tags">
          <TypeTag type={policy.type} />
          <span className="tag tag--neutral">{policy.kind === "insure" ? "Cover" : "Invest"}</span>
        </div>
        {score !== undefined ? <MatchBadge score={score} /> : null}
      </div>

      <h4 className="policy-card__name">{policy.name}</h4>
      <p className="policy-card__provider">{policy.provider}</p>
      <p className="policy-card__summary">{policy.summary}</p>

      <dl className="policy-card__facts">
        <div>
          <dt>Returns / cover</dt>
          <dd>{policy.returns}</dd>
        </div>
        <div>
          <dt>Risk</dt>
          <dd>{RISK_WORDS[policy.risk] || policy.riskLabel}</dd>
        </div>
        <div>
          <dt>Lock-in</dt>
          <dd>{policy.lockIn}</dd>
        </div>
        <div>
          <dt>Minimum a year</dt>
          <dd>{formatINR(policy.minAnnual)}</dd>
        </div>
      </dl>

      {reasons?.length || cautions?.length ? (
        <details className="policy-card__why">
          <summary>Why this result</summary>
          <ul className="policy-card__reasons">
            {reasons?.slice(0, 3).map((r) => (
              <li key={r}>
                <Icon name="check" /> {r}
              </li>
            ))}
          </ul>
          <ul className="policy-card__cautions">
            {cautions?.slice(0, 2).map((c) => (
              <li key={c}>
                <Icon name="info" /> {c}
              </li>
            ))}
          </ul>
        </details>
      ) : null}

      <div className="policy-card__actions">
        {onToggle ? (
          <label className={`policy-card__select ${disabledSelect && !selected ? "is-disabled" : ""}`}>
            <input type="checkbox" checked={Boolean(selected)} disabled={disabledSelect && !selected} onChange={() => onToggle(policy.id)} />
            Compare
          </label>
        ) : null}
        <button type="button" className="btn btn--ghost btn--sm" onClick={() => openPolicy(policy.id)}>
          Details <Icon name="arrow" />
        </button>
        <a href={policy.officialLink} target="_blank" rel="noopener noreferrer" className="btn btn--ghost btn--sm">
          Official <Icon name="external" />
        </a>
      </div>
    </article>
  );
}

/* ============================================================
   PolicyDetailModal
   ============================================================ */

/**
 * PolicyDetailModal — every fact we hold about one product, shown in a popup
 * so the user never leaves the page. "Similar options" swap the content in place.
 * Rendered only while open, so its own state resets each time it is opened.
 */
function PolicyDetailModal({ policyId, onClose }) {
  const [shownId, setShownId] = useState(policyId);
  const policy = POLICIES.find((p) => p.id === shownId);
  if (!policy) return null;

  const related = POLICIES.filter((p) => p.category === policy.category && p.id !== policy.id).slice(0, 3);

  return (
    <Modal open onClose={onClose} title={policy.name} width={760}>
      <header className="detail__head">
        <div>
          <TypeTag type={policy.type} />
          <p>{policy.summary}</p>
        </div>
        <a href={policy.officialLink} target="_blank" rel="noopener noreferrer" className="btn btn--primary btn--sm">
          Official source <Icon name="external" />
        </a>
      </header>

      <div className="card detail__table">
        <dl>
          {COMPARISON_FIELDS.map((f) => (
            <div key={f.id} className="detail__row">
              <dt>{f.label}</dt>
              <dd>
                {f.list ? (
                  <ul className="bullets">
                    {policy[f.id].map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                ) : (
                  policy[f.id]
                )}
              </dd>
            </div>
          ))}
        </dl>
      </div>

      {related.length ? (
        <section className="section">
          <h3>Similar options</h3>
          <ul className="related">
            {related.map((r) => (
              <li key={r.id}>
                <button type="button" className="link-btn" onClick={() => setShownId(r.id)}>
                  {r.name}
                </button>
                <TypeTag type={r.type} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </Modal>
  );
}
