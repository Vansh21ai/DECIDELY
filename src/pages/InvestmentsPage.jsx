import { useEffect, useMemo, useRef, useState } from "react";
import { Dropdown, EmptyState, ErrorState, Glossary, Icon, Modal, Pagination, SelectField, SkeletonRows, Spinner, StatCard, Tabs, TextField } from "../components/ui.jsx";
import { useDebounce, useFetch, useForm, usePagination } from "../hooks.js";
import { selectAccount, useAuth, useFinanceStore, useToast } from "../state.jsx";
import { INVESTMENT_CATEGORIES, categoryLabel, defaultRateFor, estimateValue, formatDate, formatINR, formatPercent, projectGrowth, summarise, todayISO } from "../utils.js";

/* ============================================================
   AllocationBar
   ============================================================ */

const COLORS = ["var(--blue)", "var(--gold)", "var(--green)", "#a78bfa", "#f472b6", "#38bdf8", "#fb923c", "#94a3b8"];

/**
 * AllocationBar — one stacked bar showing where the money sits
 * (cash + each investment category) with a legend underneath.
 */
function AllocationBar({ balance, byCategory }) {
  const parts = [
    ...(balance > 0 ? [{ id: "cash", label: "Available cash", value: balance }] : []),
    ...Object.entries(byCategory).map(([id, value]) => ({ id, label: categoryLabel(id), value })),
  ].filter((p) => p.value > 0);

  const total = parts.reduce((s, p) => s + p.value, 0);
  if (!total) return null;

  return (
    <div className="alloc">
      <div className="alloc__bar" role="img" aria-label="Share of your money by category">
        {parts.map((p, i) => (
          <span
            key={p.id}
            className="alloc__seg"
            style={{ width: `${(p.value / total) * 100}%`, background: COLORS[i % COLORS.length] }}
            title={`${p.label}: ${formatINR(p.value)}`}
          />
        ))}
      </div>
      <ul className="alloc__legend">
        {parts.map((p, i) => (
          <li key={p.id}>
            <i style={{ background: COLORS[i % COLORS.length] }} />
            <span>{p.label}</span>
            <b>{Math.round((p.value / total) * 100)}%</b>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* ============================================================
   InvestmentFormModal
   ============================================================ */

const INVESTMENT_FORM_ID = "investment-form";
const CATEGORY_OPTIONS = INVESTMENT_CATEGORIES.map((c) => ({ value: c.id, label: c.label }));

function InvestmentForm({ editing, prefill, maxAmount, onSubmit }) {
  const initial = useMemo(
    () => ({
      name: editing?.name ?? prefill?.name ?? "",
      category: editing?.category ?? prefill?.category ?? "govt",
      amount: editing ? String(editing.amount) : "",
      expectedRate: String(editing?.expectedRate ?? defaultRateFor(prefill?.category ?? "govt")),
      startDate: editing?.startDate ?? todayISO(),
    }),
    [editing, prefill]
  );

  const rules = useMemo(
    () => ({
      name: (v) => (v.trim().length < 2 ? "Give the investment a name (2+ characters)." : ""),
      category: (v) => (!v ? "Choose a category." : ""),
      amount: (v) => {
        const n = Number(v);
        if (v === "" || Number.isNaN(n)) return "Enter the amount you invested.";
        if (n <= 0) return "Amount must be more than zero.";
        if (n > maxAmount) return `You can invest up to ${formatINR(maxAmount)} with your current balance.`;
        return "";
      },
      expectedRate: (v) => {
        const n = Number(v);
        if (v === "" || Number.isNaN(n)) return "Enter an expected yearly return.";
        if (n < 0 || n > 40) return "Use a rate between 0% and 40%.";
        return "";
      },
      startDate: (v) => {
        if (!v) return "Pick the date you invested.";
        if (v > todayISO()) return "The date cannot be in the future.";
        return "";
      },
    }),
    [maxAmount]
  );

  const form = useForm(initial, rules);

  const submit = form.handleSubmit((values) =>
    onSubmit({
      name: values.name.trim(),
      category: values.category,
      amount: Number(values.amount),
      expectedRate: Number(values.expectedRate),
      startDate: values.startDate,
    })
  );

  function onCategoryChange(event) {
    const category = event.target.value;
    form.setValues((prev) => ({
      ...prev,
      category,
      expectedRate: String(defaultRateFor(category)),
    }));
  }

  return (
    <form id={INVESTMENT_FORM_ID} noValidate onSubmit={submit}>
      <TextField label="Name" required placeholder="e.g. PPF account, Nifty 50 index fund" {...form.field("name")} />
      <SelectField
        label="Category"
        required
        options={CATEGORY_OPTIONS}
        {...form.field("category")}
        onChange={onCategoryChange}
      />
      <TextField
        label="Amount invested (₹)"
        required
        type="number"
        inputMode="decimal"
        min="0"
        hint={`Available to invest: ${formatINR(maxAmount)}`}
        {...form.field("amount")}
      />
      <div className="form-row">
        <TextField
          label="Expected return (% a year)"
          required
          type="number"
          step="0.1"
          hint="Used for the estimated value only."
          {...form.field("expectedRate")}
        />
        <TextField label="Date invested" required type="date" max={todayISO()} {...form.field("startDate")} />
      </div>
    </form>
  );
}

/** Add / edit an investment. `maxAmount` is what the user can still put in. */
function InvestmentFormModal({ open, onClose, editing, prefill, maxAmount, onSubmit }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title={editing ? "Edit investment" : "Add an investment"}
      footer={
        <>
          <button type="button" className="btn btn--ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" form={INVESTMENT_FORM_ID} className="btn btn--primary">
            {editing ? "Save changes" : "Add investment"}
          </button>
        </>
      }
    >
      <InvestmentForm editing={editing} prefill={prefill} maxAmount={maxAmount} onSubmit={onSubmit} />
    </Modal>
  );
}

/* ============================================================
   FundsModal
   ============================================================ */

const FUNDS_FORM_ID = "funds-form";
const QUICK = [10000, 50000, 100000, 500000];

const FUNDS_INITIAL = { amount: "" };

function FundsForm({ balance, onSubmit }) {
  const [mode, setMode] = useState(balance > 0 ? "add" : "set");
  const rules = useMemo(
    () => ({
      amount: (v) => {
        const n = Number(v);
        if (v === "" || Number.isNaN(n)) return "Enter an amount.";
        if (n < 0) return "Amount cannot be negative.";
        if (mode === "add" && n === 0) return "Enter an amount above zero.";
        if (n > 1e10) return "That amount looks too large.";
        return "";
      },
    }),
    [mode]
  );
  const form = useForm(FUNDS_INITIAL, rules);

  const submit = form.handleSubmit((values) => onSubmit(mode, Number(values.amount)));

  return (
    <form id={FUNDS_FORM_ID} noValidate onSubmit={submit}>
      <p className="modal__lead">
        Available balance now: <b>{formatINR(balance)}</b>
      </p>

      <div className="segmented" role="radiogroup" aria-label="What do you want to do?">
        {[
          ["add", "Add money"],
          ["set", "Set exact balance"],
        ].map(([id, label]) => (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={mode === id}
            className={`segmented__btn ${mode === id ? "segmented__btn--on" : ""}`}
            onClick={() => setMode(id)}
          >
            {label}
          </button>
        ))}
      </div>

      <TextField
        label={mode === "add" ? "Amount to add (₹)" : "Your total available balance (₹)"}
        required
        type="number"
        inputMode="decimal"
        min="0"
        hint={
          mode === "add"
            ? "Money you currently hold and may invest."
            : "Use this to correct the balance, e.g. the cash and savings you can invest."
        }
        {...form.field("amount")}
      />

      <div className="chips">
        {QUICK.map((q) => (
          <button type="button" key={q} className="chip" onClick={() => form.setValue("amount", String(q))}>
            {formatINR(q)}
          </button>
        ))}
      </div>
    </form>
  );
}

function FundsModal({ open, onClose, balance, onSubmit }) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Your available balance"
      footer={
        <>
          <button type="button" className="btn btn--ghost" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" form={FUNDS_FORM_ID} className="btn btn--primary">
            Save
          </button>
        </>
      }
    >
      <FundsForm balance={balance} onSubmit={onSubmit} />
    </Modal>
  );
}

/* ============================================================
   InvestmentDetailModal
   ============================================================ */

/** InvestmentDetailModal — one investment with its value today and a 10-year projection. */
function InvestmentDetailModal({ investment: inv, onClose, onEdit, onSell }) {
  const [now] = useState(() => Date.now());
  const value = estimateValue(inv, now);
  const gain = value - inv.amount;
  const rows = projectGrowth(inv, 10);
  const maxValue = rows[rows.length - 1].value;

  return (
    <Modal
      open
      onClose={onClose}
      title={inv.name}
      width={680}
      footer={
        <>
          <button type="button" className="btn btn--ghost" onClick={() => onEdit(inv)}>
            Edit
          </button>
          <button type="button" className="btn btn--primary" onClick={() => onSell(inv)}>
            Sell
          </button>
        </>
      }
    >
      <p className="modal__lead">
        <span className="tag tag--neutral">{categoryLabel(inv.category)}</span> Invested on {formatDate(inv.startDate)} at an expected{" "}
        {inv.expectedRate}% a year.
      </p>

      <div className="stat-grid">
        <StatCard label="Invested" value={formatINR(inv.amount)} tone="gold" />
        <StatCard label="Estimated value today" value={formatINR(value)} />
        <StatCard
          label="Gain so far"
          value={`${gain >= 0 ? "+" : "-"}${formatINR(Math.abs(gain))}`}
          note={formatPercent((gain / inv.amount) * 100)}
          tone={gain >= 0 ? "green" : "red"}
        />
      </div>

      <section className="card panel">
        <div className="panel__head">
          <h3>Projection if the rate holds</h3>
          <p>An illustration only — actual returns can be higher, lower or negative.</p>
        </div>
        <ul className="proj">
          {rows.map((r) => (
            <li key={r.year}>
              <span>Year {r.year}</span>
              <span className="proj__bar">
                <i style={{ width: `${(r.value / maxValue) * 100}%` }} />
              </span>
              <b>{formatINR(r.value)}</b>
            </li>
          ))}
        </ul>
      </section>
    </Modal>
  );
}

/* ============================================================
   PortfolioPage
   ============================================================ */

const FILTERS = [{ id: "all", label: "All categories" }, ...INVESTMENT_CATEGORIES.map((c) => ({ id: c.id, label: c.label }))];
const PORTFOLIO_SORTS = [
  { id: "newest", label: "Newest first" },
  { id: "amount", label: "Amount: high to low" },
  { id: "gain", label: "Gain: high to low" },
  { id: "name", label: "Name: A to Z" },
];

/** PortfolioPage — searchable, filterable, sortable, paginated list of investments. */
function PortfolioPage({ account, summary, openAdd, openEdit, askSell, openFunds, onView }) {

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [sort, setSort] = useState("newest");
  const query = useDebounce(search, 250).trim().toLowerCase();

  const [now] = useState(() => Date.now());

  const rows = useMemo(() => {
    const withValue = account.investments.map((inv) => {
      const value = estimateValue(inv, now);
      return { inv, value, gain: value - inv.amount, gainPct: ((value - inv.amount) / inv.amount) * 100 };
    });
    const filtered = withValue.filter(
      ({ inv }) =>
        (category === "all" || inv.category === category) &&
        (!query || inv.name.toLowerCase().includes(query) || categoryLabel(inv.category).toLowerCase().includes(query))
    );
    const sorters = {
      newest: (a, b) => b.inv.startDate.localeCompare(a.inv.startDate) || b.inv.createdAt.localeCompare(a.inv.createdAt),
      amount: (a, b) => b.inv.amount - a.inv.amount,
      gain: (a, b) => b.gain - a.gain,
      name: (a, b) => a.inv.name.localeCompare(b.inv.name),
    };
    return filtered.sort(sorters[sort]);
  }, [account.investments, category, query, sort, now]);

  const pager = usePagination(rows, 5, `${category}|${query}|${sort}`);

  if (account.investments.length === 0) {
    return (
      <EmptyState
        title={summary.balance > 0 ? "No investments yet" : "Let's set up your money"}
        text={
          summary.balance > 0
            ? `You have ${formatINR(summary.balance)} available. Log your first investment to start tracking it.`
            : "Tell Decidely how much you currently have available, then add what you have invested."
        }
        action={
          <div className="state__actions">
            {summary.balance <= 0 ? (
              <button type="button" className="btn btn--primary" onClick={openFunds}>
                Set my balance
              </button>
            ) : null}
            <button type="button" className={`btn ${summary.balance > 0 ? "btn--primary" : "btn--ghost"}`} onClick={() => openAdd()}>
              + Add investment
            </button>
          </div>
        }
      />
    );
  }

  return (
    <div className="portfolio">
      <div className="toolbar">
        <div className="toolbar__search">
          <label className="sr-only" htmlFor="inv-search">
            Search investments
          </label>
          <input
            id="inv-search"
            type="search"
            className="field__input"
            placeholder="Search by name or category…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <Dropdown label="Category" options={FILTERS} value={category} onChange={setCategory} />
        <Dropdown label="Sort" options={PORTFOLIO_SORTS} value={sort} onChange={setSort} align="right" />
      </div>

      {rows.length === 0 ? (
        <EmptyState
          title="No investments match"
          text="Try a different search or clear the category filter."
          action={
            <button
              type="button"
              className="btn btn--ghost btn--sm"
              onClick={() => {
                setSearch("");
                setCategory("all");
              }}
            >
              Clear filters
            </button>
          }
        />
      ) : (
        <ul className="inv-list">
          {pager.pageItems.map(({ inv, value, gain, gainPct }) => (
            <li key={inv.id} className="inv-row">
              <div className="inv-row__main">
                <button type="button" className="link-btn inv-row__name" onClick={() => onView(inv)}>
                  {inv.name}
                </button>
                <div className="inv-row__meta">
                  <span className="tag tag--neutral">{categoryLabel(inv.category)}</span>
                  <span>Since {formatDate(inv.startDate)}</span>
                  <span>{inv.expectedRate}% expected</span>
                </div>
              </div>
              <dl className="inv-row__nums">
                <div>
                  <dt>Invested</dt>
                  <dd>{formatINR(inv.amount)}</dd>
                </div>
                <div>
                  <dt>Est. value</dt>
                  <dd>{formatINR(value)}</dd>
                </div>
                <div>
                  <dt>Gain</dt>
                  <dd className={gain >= 0 ? "pos" : "neg"}>
                    {gain >= 0 ? "+" : "-"}
                    {formatINR(Math.abs(gain))} <small>({formatPercent(gainPct)})</small>
                  </dd>
                </div>
              </dl>
              <div className="inv-row__actions">
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => onView(inv)}>
                  View
                </button>
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => openEdit(inv)}>
                  Edit
                </button>
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => askSell(inv)}>
                  Sell
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <Pagination page={pager.page} totalPages={pager.totalPages} onChange={pager.setPage} />

      {account.activity.length ? (
        <section className="card panel activity" aria-label="Recent activity">
          <div className="panel__head">
            <h3>Recent activity</h3>
          </div>
          <ul className="activity__list">
            {account.activity.slice(0, 6).map((a) => (
              <li key={a.id}>
                <Icon name={a.amount >= 0 ? "arrow" : "chart"} />
                <span>{a.text}</span>
                <time>{formatDate(a.date)}</time>
                <b className={a.amount >= 0 ? "pos" : "neg"}>
                  {a.amount >= 0 ? "+" : "-"}
                  {formatINR(Math.abs(a.amount))}
                </b>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}

/* ============================================================
   ExploreFundsPage
   ============================================================ */

const API = "https://api.mfapi.in/mf";
const PAGE = 15;
const SUGGESTIONS = ["ELSS", "Index fund", "Flexi cap", "Liquid", "Gold", "Small cap"];

function FundDetail({ scheme, onTrack }) {
  const { data, loading, error, refetch } = useFetch(`${API}/${scheme.schemeCode}/latest`);
  const latest = data && data.data && data.data[0];
  const meta = (data && data.meta) || {};

  if (loading) return <Spinner label="Fetching latest NAV…" />;
  if (error) return <ErrorState message={error} onRetry={refetch} />;
  return (
    <div>
      <h4 className="fund__name">{scheme.schemeName}</h4>
      <dl className="fund__facts">
        <div>
          <dt>Latest NAV</dt>
          <dd>{latest ? `₹${latest.nav}` : "Not available"}</dd>
        </div>
        <div>
          <dt>As of</dt>
          <dd>{latest ? latest.date : "—"}</dd>
        </div>
        <div>
          <dt>Fund house</dt>
          <dd>{meta.fund_house || "—"}</dd>
        </div>
        <div>
          <dt>Category</dt>
          <dd>{meta.scheme_category || meta.scheme_type || "—"}</dd>
        </div>
      </dl>
      <p className="field__hint">Data from the free MFAPI.in service (AMFI NAVs). Verify on the fund house or AMFI website.</p>
      <button type="button" className="btn btn--primary" onClick={() => onTrack(scheme)}>
        Track this in my portfolio
      </button>
    </div>
  );
}

/**
 * ExploreFundsPage — third-party API example: debounced search, loading
 * skeleton, error + retry, "infinite scroll" over the results, and a detail dialog.
 */
function ExploreFundsPage({ openAdd }) {
  const [text, setText] = useState("");
  const query = useDebounce(text, 450).trim();
  const url = query.length >= 2 ? `${API}/search?q=${encodeURIComponent(query)}` : null;
  const { data, loading, error, refetch } = useFetch(url);

  const results = Array.isArray(data) ? data : [];

  // Infinite scroll: reveal more rows when the sentinel scrolls into view.
  const [shown, setShown] = useState({ key: "", count: PAGE });
  const count = shown.key === query ? shown.count : PAGE;
  const sentinel = useRef(null);
  const hasMore = count < results.length;

  useEffect(() => {
    const el = sentinel.current;
    if (!el || !hasMore) return undefined;
    const observer = new IntersectionObserver((entries) => {
      if (entries[0].isIntersecting) setShown({ key: query, count: count + PAGE });
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [hasMore, count, query]);

  const [selected, setSelected] = useState(null);

  function track(scheme) {
    setSelected(null);
    openAdd({ name: scheme.schemeName, category: "mutual" });
  }

  return (
    <div className="explore">
      <div className="card panel">
        <div className="panel__head">
          <h3>Search mutual funds</h3>
          <p>Live data from MFAPI.in. Type at least 2 letters — results appear after you stop typing.</p>
        </div>
        <div className="explore__search">
          <label className="sr-only" htmlFor="fund-search">
            Search mutual funds
          </label>
          <input
            id="fund-search"
            type="search"
            className="field__input"
            placeholder="e.g. ELSS, Nifty 50, Parag Parikh…"
            value={text}
            onChange={(e) => setText(e.target.value)}
          />
          <div className="chips">
            {SUGGESTIONS.map((s) => (
              <button type="button" className="chip" key={s} onClick={() => setText(s)}>
                {s}
              </button>
            ))}
          </div>
        </div>
      </div>

      {!url ? (
        <EmptyState title="Search to explore" text="Pick a suggestion above or type a fund name." />
      ) : loading ? (
        <SkeletonRows count={5} />
      ) : error ? (
        <ErrorState message={`Couldn't load funds. ${error}`} onRetry={refetch} />
      ) : results.length === 0 ? (
        <EmptyState title={`No funds found for "${query}"`} text="Try a shorter or different name." />
      ) : (
        <>
          <p className="explore__count">
            {results.length.toLocaleString("en-IN")} funds found — showing {Math.min(count, results.length)}
          </p>
          <ul className="fund-list">
            {results.slice(0, count).map((f) => (
              <li key={f.schemeCode}>
                <span className="fund-list__name">{f.schemeName}</span>
                <button type="button" className="btn btn--ghost btn--sm" onClick={() => setSelected(f)}>
                  View NAV
                </button>
              </li>
            ))}
          </ul>
          {hasMore ? (
            <div ref={sentinel} className="explore__more">
              <Spinner label="Loading more…" />
            </div>
          ) : null}
        </>
      )}

      <Modal open={Boolean(selected)} onClose={() => setSelected(null)} title="Fund details" width={520}>
        {selected ? <FundDetail key={selected.schemeCode} scheme={selected} onTrack={track} /> : null}
      </Modal>
    </div>
  );
}

/* ============================================================
   InvestmentsPage
   ============================================================ */

const VIEWS = [
  { id: "portfolio", label: "My portfolio" },
  { id: "explore", label: "Explore mutual funds" },
];

/**
 * InvestmentsPage — the single /investments route.
 * It owns the summary cards, the add / edit / sell / details dialogs, and the
 * two views (portfolio, explore funds) switched with Tabs —
 * so nothing here changes the URL. The views get what they need as props.
 */
export default function InvestmentsPage() {
  const { user } = useAuth();
  const toast = useToast();
  const account = useFinanceStore(selectAccount(user.email));
  const actions = useFinanceStore((s) => s);

  // "now" is captured once per visit so renders stay pure; values move slowly.
  const [now] = useState(() => Date.now());
  const summary = useMemo(
    () => summarise(account.investments, account.balance, now),
    [account.investments, account.balance, now]
  );

  const [formState, setFormState] = useState({ open: false, editing: null, prefill: null });
  const [fundsOpen, setFundsOpen] = useState(false);
  const [sellTarget, setSellTarget] = useState(null);
  const [view, setView] = useState("portfolio");
  const [detailId, setDetailId] = useState(null);
  const detailInvestment = account.investments.find((i) => i.id === detailId);

  const openAdd = (prefill = null) => setFormState({ open: true, editing: null, prefill });
  const openEdit = (investment) => {
    setDetailId(null);
    setFormState({ open: true, editing: investment, prefill: null });
  };
  const askSell = (investment) => {
    setDetailId(null);
    setSellTarget(investment);
  };
  const closeForm = () => setFormState((s) => ({ ...s, open: false }));

  // Editing may use the money tied up in the investment itself.
  const maxAmount = formState.editing ? account.balance + formState.editing.amount : account.balance;

  function handleSave(values) {
    const result = formState.editing
      ? actions.updateInvestment(user.email, formState.editing.id, values)
      : actions.addInvestment(user.email, values);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    toast.success(formState.editing ? "Investment updated." : `Added ${values.name} to your portfolio.`);
    closeForm();
  }

  function handleFunds(mode, amount) {
    const result = mode === "add" ? actions.addFunds(user.email, amount) : actions.setBalance(user.email, amount);
    if (!result.ok) {
      toast.error(result.error);
      return;
    }
    toast.success(mode === "add" ? `${formatINR(amount)} added to your balance.` : "Balance updated.");
    setFundsOpen(false);
  }

  function confirmSell() {
    const result = actions.sellInvestment(user.email, sellTarget.id);
    if (!result.ok) {
      toast.error(result.error);
    } else {
      toast.success(`Sold ${sellTarget.name}. ${formatINR(result.proceeds)} returned to your balance.`);
    }
    setSellTarget(null);
  }

  const gainTone = summary.gain >= 0 ? "green" : "red";

  return (
    <div className="inv">
      <section className="page-head">
        <div>
          <span className="eyebrow">Investments</span>
          <h1>Your money at a glance</h1>
          <p>See what you hold, what you have invested and how it may be growing.</p>
        </div>
        <div className="page-head__actions">
          <button type="button" className="btn btn--ghost" onClick={() => setFundsOpen(true)}>
            <Icon name="landmark" /> Update balance
          </button>
          <button type="button" className="btn btn--primary" onClick={() => openAdd()}>
            + Add investment
          </button>
        </div>
      </section>

      <Glossary />

      <section className="stat-grid" aria-label="Money summary">
        <StatCard
          label="Available balance"
          value={formatINR(summary.balance)}
          note={summary.balance > 0 ? "Money you can invest now" : "Add your balance to start investing"}
          icon="landmark"
          tone="blue"
        />
        <StatCard
          label="Total invested"
          value={formatINR(summary.invested)}
          note={`${account.investments.length} investment${account.investments.length === 1 ? "" : "s"}`}
          icon="chart"
          tone="gold"
        />
        <StatCard
          label="Estimated current value"
          value={formatINR(summary.current)}
          note={summary.invested > 0 ? `${summary.gain >= 0 ? "+" : "-"}${formatINR(Math.abs(summary.gain))} (${formatPercent(summary.gainPct)})` : "Nothing invested yet"}
          icon="shield"
          tone={summary.invested > 0 ? gainTone : "blue"}
        />
        <StatCard
          label="Total worth"
          value={formatINR(summary.netWorth)}
          note="Available balance + current value"
          icon="umbrella"
          tone="blue"
        />
      </section>

      <AllocationBar balance={summary.balance} byCategory={summary.byCategory} />

      <Tabs tabs={VIEWS} value={view} onChange={setView} label="Investment views" />

      <div role="tabpanel">
        {view === "portfolio" ? (
          <PortfolioPage
            account={account}
            summary={summary}
            openAdd={openAdd}
            openEdit={openEdit}
            askSell={askSell}
            openFunds={() => setFundsOpen(true)}
            onView={(inv) => setDetailId(inv.id)}
          />
        ) : null}
        {view === "explore" ? <ExploreFundsPage openAdd={openAdd} /> : null}
      </div>

      {detailInvestment ? (
        <InvestmentDetailModal investment={detailInvestment} onClose={() => setDetailId(null)} onEdit={openEdit} onSell={askSell} />
      ) : null}

      <InvestmentFormModal
        open={formState.open}
        onClose={closeForm}
        editing={formState.editing}
        prefill={formState.prefill}
        maxAmount={maxAmount}
        onSubmit={handleSave}
      />
      <FundsModal open={fundsOpen} onClose={() => setFundsOpen(false)} balance={account.balance} onSubmit={handleFunds} />

      <Modal
        open={Boolean(sellTarget)}
        onClose={() => setSellTarget(null)}
        title="Sell this investment?"
        width={440}
        footer={
          <>
            <button type="button" className="btn btn--ghost" onClick={() => setSellTarget(null)}>
              Keep it
            </button>
            <button type="button" className="btn btn--primary" onClick={confirmSell}>
              Yes, sell
            </button>
          </>
        }
      >
        {sellTarget ? (
          <p className="modal__lead">
            <b>{sellTarget.name}</b> will be removed from your portfolio and its estimated current value will be added
            back to your available balance.
          </p>
        ) : null}
      </Modal>
    </div>
  );
}
