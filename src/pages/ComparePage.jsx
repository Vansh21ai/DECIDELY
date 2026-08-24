import { useState } from "react";
import { useNavigate } from "react-router-dom";
import Icon from "../Icon.jsx";
import { POLICIES, COMPARISON_FIELDS, SURVEY_QUESTIONS } from "../data.js";
import Navbar from "../components/Navbar.jsx";
import { Footer } from "../components/QuickAction.jsx";

const GOVT_POLICIES = POLICIES.filter((p) => p.type === "govt");
const PRIVATE_POLICIES = POLICIES.filter((p) => p.type === "private");

/**
 * ComparePage — the core idea of the project, kept as a small working demo
 * for this evaluation: choose one government scheme and one private policy
 * and see them laid out in the same table. More products, filters, and
 * saved comparisons are planned for later evaluations.
 */
export default function ComparePage({ user, onLogout }) {
  const navigate = useNavigate();

  const [govtId, setGovtId] = useState(GOVT_POLICIES[0].id);
  const [privateId, setPrivateId] = useState(PRIVATE_POLICIES[0].id);

  const govtPolicy = GOVT_POLICIES.find((p) => p.id === govtId);
  const privatePolicy = PRIVATE_POLICIES.find((p) => p.id === privateId);
  const columns = [govtPolicy, privatePolicy];

  function handleLogout() {
    onLogout();
    navigate("/");
  }

  return (
    <div className="app">
      <Navbar user={user} onLogout={handleLogout} />

      <main className="shell compare-page" style={{ flex: 1, paddingBottom: "40px" }}>
        <section className="compare-hero">
          <span className="tag tag--demo">Demo feature</span>
          <h1>Government Scheme vs Private Policy</h1>
          <p>
            Choose one government scheme and one private company product below to place them
            side by side. This early version compares one pair at a time — more products and
            comparison tools are planned for the next evaluation.
          </p>
        </section>

        <section className="card panel survey" aria-label="Preference survey (preview)">
          <div className="panel__head">
            <div>
              <span className="tag tag--neutral">Preview only</span>
              <h3 style={{ marginTop: "8px" }}>Tell us your preference</h3>
              <p style={{ marginTop: "4px" }}>
                This short survey is a preview of a feature we're building. For this
                evaluation it's static — your answers don't change the table below yet.
              </p>
            </div>
          </div>

          <div className="survey__questions">
            {SURVEY_QUESTIONS.map((q) => (
              <fieldset className="survey__question" key={q.id}>
                <legend>{q.question}</legend>
                {q.options.map((option) => (
                  <label className="survey__option" key={option}>
                    <input type="radio" name={q.id} />
                    <span>{option}</span>
                  </label>
                ))}
              </fieldset>
            ))}
          </div>

          <button
            type="button"
            className="btn btn--ghost"
            disabled
            title="This will work in the next evaluation"
          >
            Get my recommendation — coming soon
          </button>
        </section>

        <div className="grid-cards" style={{ marginBottom: "20px" }}>
          <div className="field">
            <label className="field__label" htmlFor="govt-select">
              Government scheme
            </label>
            <select
              id="govt-select"
              className="region__select"
              value={govtId}
              onChange={(e) => setGovtId(e.target.value)}
            >
              {GOVT_POLICIES.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label className="field__label" htmlFor="private-select">
              Private policy
            </label>
            <select
              id="private-select"
              className="region__select"
              value={privateId}
              onChange={(e) => setPrivateId(e.target.value)}
            >
              {PRIVATE_POLICIES.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="compare-table-wrapper">
          <table className="compare-table">
            <thead>
              <tr>
                <th className="col-feature">Feature</th>
                {columns.map((policy) => (
                  <th
                    key={policy.id}
                    className={`col-product ${
                      policy.type === "govt" ? "col-product--govt" : "col-product--private"
                    }`}
                  >
                    <div className="col-head-box">
                      <span className={`tag ${policy.type === "govt" ? "tag--verified" : "tag--historical"}`}>
                        {policy.type === "govt" ? "Government" : "Private"}
                      </span>
                      <h4>{policy.name}</h4>
                      <a
                        href={policy.officialLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn--ghost btn--sm"
                        style={{ marginTop: "6px", fontSize: "0.74rem" }}
                      >
                        Official source
                        <Icon name="external" className="icon" />
                      </a>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {COMPARISON_FIELDS.map((field) => (
                <tr key={field.id}>
                  <td className="col-feature">
                    <div className="feature-label">
                      <span>{field.label}</span>
                    </div>
                  </td>
                  {columns.map((policy) => (
                    <td key={policy.id}>
                      <div className="cell-content">
                        <span>{policy[field.id]}</span>
                      </div>
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="notice" style={{ marginTop: "24px" }}>
          <Icon name="info" className="icon" style={{ color: "var(--blue)" }} />
          <div>
            <b>How to read this: </b>
            Government schemes are backed by the state and usually trade a longer lock-in for
            guaranteed safety and tax benefits. Private policies are regulated by SEBI or IRDAI
            and often offer more flexibility or higher potential returns, with more risk.
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
