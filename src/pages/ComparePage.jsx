import { useCallback, useMemo, useRef, useState } from "react";
import { MatchBadge, PolicyCard, TypeTag, useOpenPolicy } from "../components/policy.jsx";
import { CheckboxGroup, Dropdown, EmptyState, Glossary, Icon, Modal, Pagination, RadioGroup, Tabs, TextField } from "../components/ui.jsx";
import { COMPARISON_FIELDS, POLICIES, POLICY_CATEGORIES, QUESTION_RULES, QUESTION_STEPS } from "../constants.js";
import { useDebounce, useForm, useLocalStorage, usePagination } from "../hooks.js";
import { useAuth, useToast } from "../state.jsx";
import { ANSWER_DEFAULTS, HORIZON_YEARS, formatCompactINR, formatINR, lockYears, projectReturn, rankPolicies, suggestSplit } from "../utils.js";

/* ============================================================
   FullTable
   ============================================================ */

const TABLE_TYPES = [
  { id: "all", label: "Government + Private" },
  { id: "govt", label: "Government only" },
  { id: "private", label: "Private only" },
];
const TABLE_SORTS = [
  { id: "score", label: "Best match" },
  { id: "returns", label: "Highest returns" },
  { id: "risk", label: "Lowest risk" },
  { id: "lock", label: "Shortest lock-in" },
  { id: "min", label: "Lowest minimum" },
];

/**
 * FullTable — every product with every key factor in one table.
 * Search, filter, sort, paginate and tick rows for the side-by-side view.
 * `results` rows are { policy, score? }: with scores (after the questionnaire)
 * the table shows a Match column and sorts by it; without, it is a free comparison.
 */
function FullTable({ results, age, selected, onToggle, maxSelected }) {
  const openPolicy = useOpenPolicy();
  const scored = results.some((r) => r.score !== undefined);
  const sortOptions = scored ? TABLE_SORTS : TABLE_SORTS.slice(1);
  const [type, setType] = useState("all");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState(scored ? "score" : "returns");
  const [search, setSearch] = useState("");
  const query = useDebounce(search, 250).trim().toLowerCase();

  const rows = useMemo(() => {
    const sorters = {
      score: (a, b) => (b.score || 0) - (a.score || 0),
      returns: (a, b) => b.policy.rateMax - a.policy.rateMax || (b.score || 0) - (a.score || 0),
      risk: (a, b) => a.policy.risk - b.policy.risk || (b.score || 0) - (a.score || 0),
      lock: (a, b) => lockYears(a.policy, age) - lockYears(b.policy, age) || (b.score || 0) - (a.score || 0),
      min: (a, b) => a.policy.minAnnual - b.policy.minAnnual || (b.score || 0) - (a.score || 0),
    };
    return results
      .filter((r) => type === "all" || r.policy.type === type)
      .filter((r) => category === "all" || r.policy.category === category)
      .filter((r) => !query || `${r.policy.name} ${r.policy.provider}`.toLowerCase().includes(query))
      .sort(sorters[sort]);
  }, [results, type, category, query, sort, age]);

  const pager = usePagination(rows, 8, `${type}|${category}|${query}|${sort}`);
  const full = selected.length >= maxSelected;

  return (
    <div>
      <div className="toolbar">
        <div className="toolbar__search">
          <label className="sr-only" htmlFor="cmp-search">
            Search products
          </label>
          <input
            id="cmp-search"
            type="search"
            className="field__input"
            placeholder="Search by name or provider…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Dropdown label="Show" options={TABLE_TYPES} value={type} onChange={setType} />
        <Dropdown label="Category" options={POLICY_CATEGORIES} value={category} onChange={setCategory} />
        <Dropdown label="Sort" options={sortOptions} value={sort} onChange={setSort} align="right" />
      </div>

      {rows.length === 0 ? (
        <EmptyState title="No products match these filters" text="Clear the search or choose a different category." />
      ) : (
        <div className="compare-table-wrapper">
          <table className="cmp-table">
            <thead>
              <tr>
                <th className="cmp-table__sel">
                  <span className="sr-only">Select</span>
                </th>
                <th>Product</th>
                {scored ? <th>Match</th> : null}
                <th>Returns / cover</th>
                <th>Risk</th>
                <th>Lock-in</th>
                <th>Amount / premium</th>
              </tr>
            </thead>
            <tbody>
              {pager.pageItems.map(({ policy, score }) => {
                const isOn = selected.includes(policy.id);
                return (
                  <tr key={policy.id} className={isOn ? "is-selected" : ""}>
                    <td className="cmp-table__sel">
                      <input
                        type="checkbox"
                        aria-label={`Compare ${policy.name}`}
                        checked={isOn}
                        disabled={full && !isOn}
                        onChange={() => onToggle(policy.id)}
                      />
                    </td>
                    <td className="cmp-table__name">
                      <button type="button" className="link-btn" onClick={() => openPolicy(policy.id)}>
                        {policy.name}
                      </button>
                      <div>
                        <TypeTag type={policy.type} />
                      </div>
                      <small className="muted">{policy.provider}</small>
                    </td>
                    {scored ? (
                      <td>
                        <MatchBadge score={score} />
                      </td>
                    ) : null}
                    <td>{policy.returns}</td>
                    <td>{policy.riskLabel}</td>
                    <td>{policy.lockIn}</td>
                    <td>{policy.amountText}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <Pagination page={pager.page} totalPages={pager.totalPages} onChange={pager.setPage} />
      <p className="muted table-note">
        {rows.length} product{rows.length === 1 ? "" : "s"} · tick up to {maxSelected} to compare them side by side.
      </p>
    </div>
  );
}

/* ============================================================
   SideBySide
   ============================================================ */

const SAMPLE_BUDGET = 50000; // used for the "value after N years" row when the user has not answered the questions

/**
 * SideBySide — every comparison factor for up to 3 chosen products, in columns.
 * `answers` is optional: without it the personal rows (why it fits / watch out) are hidden.
 */
function SideBySide({ items, answers, onRemove }) {
  const personal = Boolean(answers);
  const years = HORIZON_YEARS[(answers || ANSWER_DEFAULTS).horizon] || 5;
  const budget = Number(answers?.budget) || SAMPLE_BUDGET;

  if (items.length < 2) {
    return (
      <div className="state state--empty">
        <h4>Pick 2 or 3 products to compare</h4>
        <p>Tick “Compare” on cards or rows in the other tabs. We'll line up every factor here.</p>
      </div>
    );
  }

  return (
    <div className="compare-table-wrapper">
      <table className="compare-table sbs">
        <thead>
          <tr>
            <th className="col-feature">Factor</th>
            {items.map(({ policy, score }) => (
              <th key={policy.id} className={`col-product ${policy.type === "govt" ? "col-product--govt" : "col-product--private"}`}>
                <div className="col-head-box">
                  <TypeTag type={policy.type} />
                  <h4>{policy.name}</h4>
                  <div className="sbs__head-actions">
                    {score !== undefined ? <MatchBadge score={score} /> : null}
                    <button type="button" className="btn btn--ghost btn--sm" onClick={() => onRemove(policy.id)}>
                      Remove
                    </button>
                  </div>
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {COMPARISON_FIELDS.map((f) => (
            <tr key={f.id}>
              <td className="col-feature">{f.label}</td>
              {items.map(({ policy }) => (
                <td key={policy.id}>
                  <div className="cell-content">
                    {f.list ? (
                      <ul className="bullets">
                        {policy[f.id].map((x) => (
                          <li key={x}>{x}</li>
                        ))}
                      </ul>
                    ) : (
                      policy[f.id]
                    )}
                  </div>
                </td>
              ))}
            </tr>
          ))}

          <tr>
            <td className="col-feature">Illustrative value after {years < 3 ? "2" : Math.round(years)} years</td>
            {items.map(({ policy }) => {
              const proj = projectReturn(policy, budget, years);
              return (
                <td key={policy.id}>
                  <div className="cell-content">
                    {proj ? (
                      proj.low === proj.high ? (
                        <b>{formatCompactINR(proj.low)}</b>
                      ) : (
                        <b>
                          {formatCompactINR(proj.low)} – {formatCompactINR(proj.high)}
                        </b>
                      )
                    ) : (
                      <span>{policy.kind === "insure" ? "Protection — no maturity value" : "Pension amount is fixed — see returns"}</span>
                    )}
                    {proj ? (
                      <small className="muted">
                        on {formatINR(proj.yearly)} a year ({formatCompactINR(proj.total)} put in). Not guaranteed.
                      </small>
                    ) : null}
                  </div>
                </td>
              );
            })}
          </tr>

          {personal ? (
            <tr>
              <td className="col-feature">Why it fits you</td>
            {items.map(({ policy, reasons }) => (
              <td key={policy.id}>
                {reasons.length ? (
                  <ul className="policy-card__reasons">
                    {reasons.map((r) => (
                      <li key={r}>
                        <Icon name="check" /> {r}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <span className="muted">No strong match signals.</span>
                )}
              </td>
            ))}
          </tr>
          ) : null}
          {personal ? (
            <tr>
              <td className="col-feature">Watch out for</td>
            {items.map(({ policy, cautions }) => (
              <td key={policy.id}>
                {cautions.length ? (
                  <ul className="policy-card__cautions">
                    {cautions.map((c) => (
                      <li key={c}>
                        <Icon name="info" /> {c}
                      </li>
                    ))}
                  </ul>
                ) : (
                  <span className="muted">Nothing specific for your answers.</span>
                )}
              </td>
            ))}
          </tr>
          ) : null}
          <tr>
            <td className="col-feature">Official source</td>
            {items.map(({ policy }) => (
              <td key={policy.id}>
                <a href={policy.officialLink} target="_blank" rel="noopener noreferrer" className="btn btn--ghost btn--sm">
                  Open <Icon name="external" />
                </a>
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}

/* ============================================================
   FreeCompare
   ============================================================ */

const MAX_COMPARE = 3;
const ROWS = POLICIES.map((policy) => ({ policy })); // no scores: nothing personal is needed
const DEFAULT_AGE = 30; // only used to estimate lock-in for retirement-linked products

/**
 * FreeCompare — compare every product with no questions asked:
 * browse the full table, tick up to 3 rows, and view them side by side.
 */
function FreeCompare() {
  const [tab, setTab] = useState("table");
  const [selected, setSelected] = useState([]);

  function toggle(id) {
    setSelected((cur) => {
      if (cur.includes(id)) return cur.filter((x) => x !== id);
      return cur.length >= MAX_COMPARE ? cur : [...cur, id];
    });
  }

  const items = selected.map((id) => ROWS.find((r) => r.policy.id === id));

  return (
    <div>
      <Tabs
        tabs={[
          { id: "table", label: "All products", count: ROWS.length },
          { id: "side", label: "Side by side", count: selected.length },
        ]}
        value={tab}
        onChange={setTab}
        label="Comparison views"
      />
      <div role="tabpanel">
        {tab === "table" ? (
          <FullTable results={ROWS} age={DEFAULT_AGE} selected={selected} onToggle={toggle} maxSelected={MAX_COMPARE} />
        ) : (
          <SideBySide items={items} answers={null} onRemove={toggle} />
        )}
      </div>
    </div>
  );
}

/* ============================================================
   Questionnaire
   ============================================================ */

/**
 * Questionnaire — Section 1 of the Compare page. A multi-step form: each
 * step validates its own questions before "Next"; the last step submits.
 */
function Questionnaire({ initialAnswers, onSubmit, onReset }) {
  const [stepIndex, setStepIndex] = useState(0);
  const form = useForm(initialAnswers, QUESTION_RULES);

  const step = QUESTION_STEPS[stepIndex];
  const last = stepIndex === QUESTION_STEPS.length - 1;
  const names = step.questions.map((q) => q.id);

  function next() {
    if (form.validateFields(names)) setStepIndex((i) => i + 1);
  }

  function finish(event) {
    event.preventDefault();
    if (!form.validateFields(names)) return;
    // Validate everything once more; jump back to the first step that has a problem.
    const problems = form.validateAll(form.values);
    const badKey = Object.keys(problems)[0];
    if (badKey) {
      const idx = QUESTION_STEPS.findIndex((s) => s.questions.some((q) => q.id === badKey));
      form.validateFields(Object.keys(problems));
      setStepIndex(idx);
      return;
    }
    onSubmit(form.values);
  }

  function renderQuestion(q) {
    const field = form.field(q.id);
    if (q.type === "number") {
      return (
        <TextField
          key={q.id}
          label={q.label}
          hint={q.hint}
          required
          type="number"
          inputMode="numeric"
          min={q.min}
          max={q.max}
          {...field}
        />
      );
    }
    if (q.type === "checkbox") {
      return (
        <CheckboxGroup
          key={q.id}
          label={q.label}
          hint={q.hint}
          required
          options={q.options}
          value={form.values[q.id]}
          error={field.error}
          onChange={(v) => form.setValue(q.id, v)}
        />
      );
    }
    return (
      <RadioGroup
        key={q.id}
        name={q.id}
        label={q.label}
        hint={q.hint}
        required
        options={q.options}
        value={form.values[q.id]}
        error={field.error}
        onChange={(v) => form.setValue(q.id, v)}
      />
    );
  }

  return (
    <form className="card quiz" noValidate onSubmit={finish} aria-label="Your questions">
      <ol className="steps" aria-label="Progress">
        {QUESTION_STEPS.map((s, i) => (
          <li key={s.id} className={`steps__item ${i === stepIndex ? "steps__item--on" : ""} ${i < stepIndex ? "steps__item--done" : ""}`}>
            <button
              type="button"
              className="steps__btn"
              disabled={i > stepIndex}
              onClick={() => setStepIndex(i)}
              aria-current={i === stepIndex ? "step" : undefined}
            >
              <span className="steps__num">{i < stepIndex ? <Icon name="check" /> : i + 1}</span>
              <span className="steps__label">{s.title}</span>
            </button>
          </li>
        ))}
      </ol>

      <div className="quiz__head">
        <h3>{step.title}</h3>
        <p>{step.blurb}</p>
      </div>

      <div className="quiz__body">{step.questions.map(renderQuestion)}</div>

      <div className="quiz__foot">
        <button type="button" className="btn btn--ghost" onClick={() => setStepIndex((i) => Math.max(0, i - 1))} disabled={stepIndex === 0}>
          Back
        </button>
        <button type="button" className="btn btn--ghost btn--sm quiz__reset" onClick={onReset}>
          Clear answers
        </button>
        {last ? (
          <button type="submit" className="btn btn--primary">
            Show my comparison <Icon name="arrow" />
          </button>
        ) : (
          <button type="button" className="btn btn--primary" onClick={next}>
            Next <Icon name="arrow" />
          </button>
        )}
      </div>
    </form>
  );
}

/* ============================================================
   Results
   ============================================================ */

function optionLabel(questionId, value) {
  for (const step of QUESTION_STEPS) {
    const q = step.questions.find((x) => x.id === questionId);
    if (q && q.options) {
      const o = q.options.find((x) => x.value === value);
      if (o) return o.label;
    }
  }
  return value;
}

/** Short chips that echo the user's answers back so they can sanity-check them. */
function answerChips(a) {
  return [
    `Age ${a.age}`,
    optionLabel("employment", a.employment),
    `Income: ${optionLabel("income", a.income)}`,
    `${optionLabel("regime", a.regime)}`,
    `Budget ${formatINR(a.budget)} / year`,
    `Risk: ${optionLabel("risk", a.risk)}`,
    `Horizon: ${optionLabel("horizon", a.horizon)}`,
    ...a.goals.map((g) => optionLabel("goals", g)),
  ];
}

/**
 * Results — Section 2 of the Compare page. Everything is derived from the
 * saved answers with useMemo, so changing answers recalculates instantly.
 */
function Results({ answers, onEdit }) {
  const toast = useToast();
  const [tab, setTab] = useState("matches");
  const [selected, setSelected] = useState([]);
  const [howOpen, setHowOpen] = useState(false);

  const ranked = useMemo(() => rankPolicies(answers), [answers]);
  const budget = Number(answers.budget) || 0;
  const years = HORIZON_YEARS[answers.horizon] || 5;

  const bestGovt = useMemo(() => ranked.eligible.filter((r) => r.policy.type === "govt").slice(0, 2), [ranked]);
  const bestPrivate = useMemo(() => ranked.eligible.filter((r) => r.policy.type === "private").slice(0, 2), [ranked]);
  const split = useMemo(() => suggestSplit(ranked.eligible, budget), [ranked, budget]);

  const byId = useMemo(() => new Map(ranked.eligible.map((r) => [r.policy.id, r])), [ranked]);
  const selectedItems = selected.map((id) => byId.get(id)).filter(Boolean);

  const toggle = useCallback(
    (id) => {
      setSelected((cur) => {
        if (cur.includes(id)) return cur.filter((x) => x !== id);
        if (cur.length >= MAX_COMPARE) return cur;
        return [...cur, id];
      });
    },
    []
  );

  function compareTop() {
    const top = ranked.eligible.slice(0, MAX_COMPARE).map((r) => r.policy.id);
    setSelected(top);
    setTab("side");
    toast.info("Comparing your top 3 matches.");
  }

  const tabs = [
    { id: "matches", label: "Best matches" },
    { id: "table", label: "All products", count: ranked.eligible.length },
    { id: "side", label: "Side by side", count: selected.length },
    { id: "out", label: "Not eligible", count: ranked.ineligible.length },
  ];

  const topInvest = ranked.eligible.find((r) => r.policy.kind === "invest");
  const topProj = topInvest ? projectReturn(topInvest.policy, Math.min(budget, topInvest.policy.maxAnnual || budget), years) : null;

  return (
    <div className="results">
      <div className="card panel results__summary">
        <div className="panel__head results__head">
          <div>
            <h3>Your comparison</h3>
            <p>
              We checked {ranked.eligible.length + ranked.ineligible.length} government and private products against your
              answers. {ranked.eligible.length} fit your eligibility.
            </p>
          </div>
          <div className="page-head__actions">
            <button type="button" className="btn btn--ghost btn--sm" onClick={() => setHowOpen(true)}>
              How scores work
            </button>
            <button type="button" className="btn btn--ghost btn--sm" onClick={onEdit}>
              Edit answers
            </button>
            <button type="button" className="btn btn--primary btn--sm" onClick={compareTop}>
              Compare my top 3
            </button>
          </div>
        </div>
        <ul className="chips chips--static" aria-label="Your answers">
          {answerChips(answers).map((c, i) => (
            <li className="chip chip--static" key={`${c}-${i}`}>
              {c}
            </li>
          ))}
        </ul>
      </div>

      <div className="duo">
        <section className="duo__col duo__col--govt" aria-label="Best government options">
          <h3>
            <Icon name="shield" /> Best government options
          </h3>
          {bestGovt.length ? (
            bestGovt.map((r) => (
              <PolicyCard
                key={r.policy.id}
                policy={r.policy}
                score={r.score}
                reasons={r.reasons}
                cautions={r.cautions}
                selected={selected.includes(r.policy.id)}
                onToggle={toggle}
                disabledSelect={selected.length >= MAX_COMPARE}
              />
            ))
          ) : (
            <p className="muted">No government scheme fits these answers — see the “Not eligible” tab for why.</p>
          )}
        </section>
        <section className="duo__col duo__col--private" aria-label="Best private options">
          <h3>
            <Icon name="chart" /> Best private options
          </h3>
          {bestPrivate.length ? (
            bestPrivate.map((r) => (
              <PolicyCard
                key={r.policy.id}
                policy={r.policy}
                score={r.score}
                reasons={r.reasons}
                cautions={r.cautions}
                selected={selected.includes(r.policy.id)}
                onToggle={toggle}
                disabledSelect={selected.length >= MAX_COMPARE}
              />
            ))
          ) : (
            <p className="muted">No private product fits these answers.</p>
          )}
        </section>
      </div>

      {split.length ? (
        <section className="card panel split">
          <div className="panel__head">
            <h3>How your {formatINR(budget)} a year could be shared</h3>
            <p>A starting idea across your best-fitting investment products. Insurance premiums are separate — see the cover products.</p>
          </div>
          <ul className="split__list">
            {split.map((s) => (
              <li key={s.policy.id}>
                <span>{s.policy.name}</span>
                <span className="split__bar">
                  <i style={{ width: `${(s.amount / budget) * 100}%` }} />
                </span>
                <b>{formatINR(s.amount)}</b>
              </li>
            ))}
          </ul>
          {topProj ? (
            <p className="muted">
              Example: {formatINR(topProj.yearly)} a year in <b>{topInvest.policy.name}</b> for {Math.round(years)} years could grow to
              about{" "}
              <b>
                {topProj.low === topProj.high
                  ? formatCompactINR(topProj.low)
                  : `${formatCompactINR(topProj.low)} – ${formatCompactINR(topProj.high)}`}
              </b>{" "}
              (illustration, not a promise).
            </p>
          ) : null}
        </section>
      ) : null}

      <Tabs tabs={tabs} value={tab} onChange={setTab} label="Comparison views" />

      <div className="results__panel" role="tabpanel">
        {tab === "matches" ? (
          <div className="policy-grid">
            {ranked.eligible.slice(0, 6).map((r) => (
              <PolicyCard
                key={r.policy.id}
                policy={r.policy}
                score={r.score}
                reasons={r.reasons}
                cautions={r.cautions}
                selected={selected.includes(r.policy.id)}
                onToggle={toggle}
                disabledSelect={selected.length >= MAX_COMPARE}
              />
            ))}
          </div>
        ) : null}

        {tab === "table" ? (
          <FullTable results={ranked.eligible} age={Number(answers.age)} selected={selected} onToggle={toggle} maxSelected={MAX_COMPARE} />
        ) : null}

        {tab === "side" ? <SideBySide items={selectedItems} answers={answers} onRemove={toggle} /> : null}

        {tab === "out" ? (
          ranked.ineligible.length ? (
            <ul className="out-list">
              {ranked.ineligible.map((r) => (
                <li key={r.policy.id}>
                  <div>
                    <b>{r.policy.name}</b>
                    <span className={`tag ${r.policy.type === "govt" ? "tag--verified" : "tag--historical"}`}>
                      {r.policy.type === "govt" ? "Government" : "Private"}
                    </span>
                  </div>
                  <p>{r.blockers.join(" ")}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="muted">Good news — you appear eligible for every product in our list.</p>
          )
        ) : null}
      </div>

      <Modal open={howOpen} onClose={() => setHowOpen(false)} title="How the match score works" width={520}>
        <p className="modal__lead">Each eligible product gets a score out of 100 from the facts you gave us:</p>
        <ul className="bullets">
          <li>Goals you picked — up to 40 points</li>
          <li>Risk level versus your comfort — up to 20</li>
          <li>Lock-in versus how long you can stay invested — up to 15</li>
          <li>Ease of withdrawal versus your need — up to 10</li>
          <li>Tax benefit, if you want to save tax and use the old regime — up to 10</li>
          <li>Budget fit — up to 5</li>
          <li>Bonus when it closes a real gap (e.g. no health or life cover) and small adjustments for your government / private preference</li>
        </ul>
        <p className="muted modal__note">
          This is a comparison aid, not personal financial, insurance or tax advice. Rates and rules change — confirm every detail on the
          official source before you decide.
        </p>
      </Modal>
    </div>
  );
}

/* ============================================================
   ComparePage
   ============================================================ */

/**
 * ComparePage — two ways to compare, the user chooses:
 *   • Free:         no questions. Browse and compare every product right away.
 *   • Personalised: optional questionnaire → ranked matches (replaces the free view).
 * Answers are saved per user in localStorage, so a refresh keeps the result.
 */
export default function ComparePage() {
  const { user } = useAuth();
  const toast = useToast();
  const [saved, setSaved] = useLocalStorage(`decidely.compare.v1.${user.email}`, null);
  const [editing, setEditing] = useState(false); // the form is only shown when the user asks for it
  const [formKey, setFormKey] = useState(0);
  const topRef = useRef(null);

  const scrollToTop = () => setTimeout(() => topRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 60);

  function handleSubmit(values) {
    setSaved(values);
    setEditing(false);
    toast.success("Your comparison is ready.");
    scrollToTop();
  }

  function openForm() {
    setFormKey((k) => k + 1);
    setEditing(true);
    scrollToTop();
  }

  function resetForm() {
    setSaved(null);
    setFormKey((k) => k + 1);
    toast.info("Answers cleared.");
  }

  function clearAnswers() {
    setSaved(null);
    setEditing(false);
    toast.info("Answers cleared. You are back to the free comparison.");
  }

  const showResults = saved && !editing;

  return (
    <div className="compare-page" ref={topRef}>
      <section className="compare-hero">
        <span className="tag tag--verified">Compare</span>
        <h1>Compare government and private products</h1>
        <p>
          Browse and compare all {POLICIES.length} products straight away — no form needed. Want a ranking made for you? Answer a few
          optional questions and Decidely scores every product against your answers.
        </p>
      </section>

      <Glossary />

      <section className="cmp-section" aria-labelledby="sec1">
        <div className="section-head">
          <div>
            <span className="eyebrow">Optional</span>
            <h2 id="sec1">Get a personalised ranking</h2>
            <p>15 quick questions in 4 steps. Nothing leaves this browser.</p>
          </div>
        </div>

        {editing ? (
          <>
            <Questionnaire key={formKey} initialAnswers={saved || ANSWER_DEFAULTS} onSubmit={handleSubmit} onReset={resetForm} />
            <button type="button" className="btn btn--ghost btn--sm quiz-cancel" onClick={() => setEditing(false)}>
              Skip the form
            </button>
          </>
        ) : saved ? (
          <div className="card quiz-done">
            <Icon name="check" className="icon pos" />
            <div>
              <b>Your answers are saved.</b>
              <p className="muted">The personalised comparison is shown below.</p>
            </div>
            <button type="button" className="btn btn--ghost btn--sm" onClick={openForm}>
              Edit answers
            </button>
            <button type="button" className="btn btn--ghost btn--sm" onClick={clearAnswers}>
              Back to free compare
            </button>
          </div>
        ) : (
          <div className="card quiz-done">
            <Icon name="shield" className="icon" />
            <div>
              <b>Want a ranking made for you?</b>
              <p className="muted">Answer a few questions to see your best matches, or skip this and compare freely below.</p>
            </div>
            <button type="button" className="btn btn--primary btn--sm" onClick={openForm}>
              Fill the form
            </button>
          </div>
        )}
      </section>

      {!editing ? (
        <section className="cmp-section" aria-labelledby="sec2">
          <div className="section-head">
            <div>
              <span className="eyebrow">{showResults ? "Personalised" : "Free comparison"}</span>
              <h2 id="sec2">{showResults ? "Your complete comparison" : "Compare all products"}</h2>
              <p>Government vs private — returns, risk, lock-in, tax, eligibility and more.</p>
            </div>
          </div>
          {showResults ? <Results answers={saved} onEdit={openForm} /> : <FreeCompare />}
        </section>
      ) : null}
    </div>
  );
}
