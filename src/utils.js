import { POLICIES } from "./constants.js";

/* ============================================================
   format
   ============================================================ */

const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

export function formatINR(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return "₹0";
  return inr.format(Math.round(n));
}

/** 1,50,000 -> ₹1.5 L, 2,50,00,000 -> ₹2.5 Cr */
export function formatCompactINR(value) {
  const n = Math.abs(Number(value) || 0);
  const sign = Number(value) < 0 ? "-" : "";
  if (n >= 1e7) return `${sign}₹${(n / 1e7).toFixed(2).replace(/\.?0+$/, "")} Cr`;
  if (n >= 1e5) return `${sign}₹${(n / 1e5).toFixed(2).replace(/\.?0+$/, "")} L`;
  return `${sign}${formatINR(n)}`;
}

export function formatPercent(value, digits = 1) {
  const n = Number(value);
  if (!Number.isFinite(n)) return "0%";
  return `${n >= 0 ? "" : "-"}${Math.abs(n).toFixed(digits)}%`;
}

export function formatDate(iso) {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

export function todayISO() {
  const d = new Date();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

/* ============================================================
   investments
   ============================================================ */

/** Investment categories a user can pick when logging an investment. */
export const INVESTMENT_CATEGORIES = [
  { id: "govt", label: "Government scheme", defaultRate: 7.4 },
  { id: "fd", label: "Fixed deposit", defaultRate: 7 },
  { id: "mutual", label: "Mutual fund", defaultRate: 12 },
  { id: "stocks", label: "Stocks", defaultRate: 12 },
  { id: "gold", label: "Gold", defaultRate: 8 },
  { id: "pension", label: "Pension / retirement", defaultRate: 8.5 },
  { id: "insurance", label: "Insurance-linked", defaultRate: 6 },
  { id: "other", label: "Other", defaultRate: 6 },
];

export function categoryLabel(id) {
  const found = INVESTMENT_CATEGORIES.find((c) => c.id === id);
  return found ? found.label : "Other";
}

export function defaultRateFor(id) {
  const found = INVESTMENT_CATEGORIES.find((c) => c.id === id);
  return found ? found.defaultRate : 6;
}

const MS_PER_YEAR = 365.25 * 24 * 60 * 60 * 1000;

/**
 * Estimated current value: the amount compounded at the expected yearly rate
 * for the time held. It is an estimate — real market values will differ.
 */
export function estimateValue(investment, now = Date.now()) {
  const start = new Date(investment.startDate).getTime();
  const years = Number.isFinite(start) ? Math.max(0, (now - start) / MS_PER_YEAR) : 0;
  const rate = Number(investment.expectedRate) || 0;
  return investment.amount * Math.pow(1 + rate / 100, years);
}

/** Totals for the summary cards on the Investments page. */
export function summarise(investments, balance, now = Date.now()) {
  let invested = 0;
  let current = 0;
  const byCategory = {};
  for (const inv of investments) {
    const value = estimateValue(inv, now);
    invested += inv.amount;
    current += value;
    byCategory[inv.category] = (byCategory[inv.category] || 0) + value;
  }
  const gain = current - invested;
  return {
    balance,
    invested,
    current,
    gain,
    gainPct: invested > 0 ? (gain / invested) * 100 : 0,
    netWorth: balance + current,
    byCategory,
  };
}

/** Year-by-year projection for the investment detail page. */
export function projectGrowth(investment, years = 10) {
  const rate = Number(investment.expectedRate) || 0;
  const rows = [];
  for (let y = 1; y <= years; y += 1) {
    rows.push({ year: y, value: investment.amount * Math.pow(1 + rate / 100, y) });
  }
  return rows;
}

/* ============================================================
   recommend
   ============================================================ */

/**
 * Recommendation engine for the Compare page.
 *
 * It does NOT give personal advice — it ranks every product by how well its
 * published features fit the answers the user typed in, and it explains each
 * score so the user can check the reasoning against the official source.
 *
 * Score (0–100):  goals 40 · risk 20 · time horizon 15 · liquidity 10 · tax 10 · gap/other 5
 *                 + bonuses for real coverage gaps (health / life) − penalties (budget, preference)
 */

export const HORIZON_YEARS = { lt3: 2, "3to5": 4, "5to10": 7.5, "10to15": 12, "15+": 20 };
const INCOME_RANK = { lt3: 1, "3to7": 2, "7to12": 3, "12to24": 4, gt24: 5 };

const clamp = (n, lo, hi) => Math.min(hi, Math.max(lo, n));

export function lockYears(policy, age) {
  if (policy.lockInYears === "retirement") return Math.max(1, 60 - (Number(age) || 30));
  return Number(policy.lockInYears) || 0;
}

/** Hard eligibility checks. Returns a list of reasons the user can't join. */
function eligibilityBlockers(policy, a) {
  const blockers = [];
  const age = Number(a.age);
  const req = policy.requires || {};

  if (age < policy.ageMin) blockers.push(`Minimum age is ${policy.ageMin}.`);
  if (age > policy.ageMax) blockers.push(`Maximum entry age is ${policy.ageMax}.`);

  if (req.girlChild && a.girlChild !== "yes") {
    blockers.push("Needs a girl child below 10 years.");
  }
  if (req.senior) {
    const ok = age >= 60 || (age >= 55 && a.employment === "retired");
    if (!ok) blockers.push("For age 60+ (or 55+ if retired).");
  }
  if (req.salaried && a.employment !== "salaried") {
    blockers.push("Only for salaried employees covered by EPFO.");
  }
  if (req.nonTaxpayer && INCOME_RANK[a.income] >= INCOME_RANK["12to24"]) {
    blockers.push("Not open to income-tax payers.");
  }
  if (req.lowIncomeOrSenior70) {
    const eligible = age >= 70 || a.lowIncomeHousehold === "yes" || a.lowIncomeHousehold === "unsure";
    if (!eligible) blockers.push("Limited to low-income households (SECC list) or age 70+.");
  }
  return blockers;
}

/** Score one policy against the answers. */
function evaluate(policy, a) {
  const blockers = eligibilityBlockers(policy, a);
  if (blockers.length) {
    return { policy, eligible: false, blockers, score: 0, reasons: [], cautions: [] };
  }

  const reasons = [];
  const cautions = [];
  const goals = a.goals || [];
  const risk = Number(a.risk);
  const years = HORIZON_YEARS[a.horizon] || 5;
  const budget = Number(a.budget) || 0;
  const lock = lockYears(policy, a.age);
  const insure = policy.kind === "insure";

  // 1) Goals — 40
  const matched = policy.goals.filter((g) => goals.includes(g));
  const goalFit = goals.length ? Math.min(1, matched.length / Math.min(2, goals.length)) : 0.5;
  let score = 40 * goalFit;
  if (matched.length) reasons.push(`Serves your goal${matched.length > 1 ? "s" : ""}: ${matched.map(goalName).join(", ")}.`);
  else cautions.push("Does not directly match the goals you picked.");

  // 2) Risk — 20 (insurance is protection, so risk comfort is not relevant)
  if (insure) {
    score += 20;
  } else {
    const diff = policy.risk - risk;
    const fit = diff <= 0 ? 1 - Math.min(0.5, -diff * 0.1) : Math.max(0, 1 - diff * 0.4);
    score += 20 * fit;
    if (diff <= 0 && policy.risk >= risk - 1) reasons.push("Risk level matches your comfort.");
    if (diff === 1) cautions.push("Slightly riskier than you said you are comfortable with.");
    if (diff >= 2) cautions.push("Much riskier than your stated comfort level.");
    if (diff <= -3) cautions.push("Very safe — returns may not beat inflation over a long time.");
  }

  // 3) Time horizon — 15
  if (lock > years) {
    score += 15 * Math.max(0, 1 - (lock - years) / lock);
    cautions.push(`Money is locked for about ${Math.round(lock)} years, longer than your ${labelHorizon(a.horizon)} horizon.`);
  } else {
    score += 15;
    if (lock > 0) reasons.push(`Lock-in (${Math.round(lock)} yrs) fits your horizon.`);
  }

  // 4) Liquidity — 10
  const liq = policy.liquidity;
  let liqFit = 1;
  if (a.liquidity === "anytime") liqFit = liq >= 4 ? 1 : liq === 3 ? 0.5 : 0;
  if (a.liquidity === "some") liqFit = liq >= 3 ? 1 : liq === 2 ? 0.6 : 0.2;
  score += 10 * liqFit;
  if (a.liquidity === "anytime" && liq >= 4) reasons.push("You can withdraw easily when needed.");
  if (a.liquidity === "anytime" && liq <= 2 && !insure) cautions.push("Hard to withdraw early — you said you need easy access.");

  // 5) Tax — 10
  const hasDeduction = policy.taxSec.length > 0;
  if (goals.includes("tax")) {
    let fit = 0.2;
    if (hasDeduction) fit = a.regime === "old" ? 1 : a.regime === "unsure" ? 0.6 : 0.3;
    if (policy.taxSec.includes("80CCD(2)") && a.employment === "salaried") fit = Math.max(fit, 0.7);
    score += 10 * fit;
    if (hasDeduction && a.regime === "old") reasons.push(`Tax deduction available: ${policy.taxSec.join(", ")}.`);
    if (hasDeduction && a.regime === "new") cautions.push("Most deductions (80C / 80D) do not apply in the new tax regime.");
  } else {
    score += 5 + (hasDeduction && a.regime !== "new" ? 2 : 0);
  }

  // 6) Other fit — 5 (budget)
  if (budget && budget < policy.minAnnual) {
    cautions.push(`Needs at least about ${rupees(policy.minAnnual)} a year; your budget is ${rupees(budget)}.`);
    score -= 15;
  } else {
    score += 5;
    if (policy.maxAnnual && budget > policy.maxAnnual && !insure) {
      cautions.push(`Yearly limit is ${rupees(policy.maxAnnual)} — put the rest elsewhere.`);
    }
  }

  // Coverage gaps — bonus even when the user did not tick the goal
  if (policy.category === "health" || policy.goals.includes("health")) {
    if (a.healthCover === "none") {
      score += 12;
      reasons.push("You have no health cover — this closes a real gap.");
    } else if (a.healthCover === "employer" || a.healthCover === "personal-small") {
      score += 6;
      reasons.push("Your current health cover may be too small or tied to your job.");
    } else if (a.healthCover === "personal-good" && policy.category === "health") {
      score -= 6;
    }
    if (a.preexisting === "yes" && policy.type === "private" && policy.category !== "accident") {
      cautions.push("Pre-existing conditions usually have a 2–3 year waiting period.");
    }
    if (a.preexisting === "yes" && policy.id === "govt-pmjay") {
      reasons.push("PM-JAY covers pre-existing diseases from day one.");
    }
  }
  if (policy.id === "pvt-term" || policy.id === "govt-pmjjby") {
    const dependents = a.dependents !== "0";
    if (dependents && a.lifeCover === "none") {
      score += 12;
      reasons.push("You have dependents and no life cover.");
    } else if (dependents && a.lifeCover === "some") {
      score += 5;
    } else if (!dependents) {
      score -= 8;
    }
  }
  if (policy.id === "govt-ssy") {
    score += 8;
    reasons.push("Highest-rate government scheme for a girl child.");
  }
  if (policy.id === "govt-scss" && age65(a)) score += 6;
  if (policy.id === "govt-pmjay") {
    score += 4;
  }

  // Provider preference
  if (a.providerPref && a.providerPref !== "either" && a.providerPref !== policy.type) {
    score -= 10;
    cautions.push(`You prefer ${a.providerPref === "govt" ? "government" : "private"} options.`);
  }

  return {
    policy,
    eligible: true,
    blockers: [],
    score: Math.round(clamp(score, 0, 100)),
    reasons,
    cautions,
  };
}

function age65(a) {
  return Number(a.age) >= 60;
}

const GOAL_NAMES = {
  safe: "safe savings",
  tax: "tax saving",
  growth: "wealth growth",
  retirement: "retirement",
  health: "health cover",
  life: "life cover",
  child: "child's future",
  income: "regular income",
};
function goalName(id) {
  return GOAL_NAMES[id] || id;
}
function labelHorizon(h) {
  return { lt3: "under 3 year", "3to5": "3–5 year", "5to10": "5–10 year", "10to15": "10–15 year", "15+": "15+ year" }[h] || "chosen";
}
function rupees(n) {
  return `₹${Number(n).toLocaleString("en-IN")}`;
}

/** Rank every policy for the given answers. Ineligible ones are returned separately. */
export function rankPolicies(answers, policies = POLICIES) {
  const results = policies.map((p) => evaluate(p, answers));
  const eligible = results.filter((r) => r.eligible).sort((x, y) => y.score - x.score);
  const ineligible = results.filter((r) => !r.eligible);
  return { eligible, ineligible };
}

/**
 * Illustrative future value if `yearly` is invested at the product's rate
 * range every year for `years` years. Not a promise — shown with a disclaimer.
 */
export function projectReturn(policy, yearly, years) {
  if (policy.kind !== "invest" || !policy.rateMax || !yearly || !years) return null;
  const cap = policy.maxAnnual ? Math.min(yearly, policy.maxAnnual) : yearly;
  const fv = (rate) => {
    const r = rate / 100;
    return cap * ((Math.pow(1 + r, years) - 1) / r);
  };
  return { yearly: cap, years, low: fv(policy.rateMin), high: fv(policy.rateMax), total: cap * years };
}

/**
 * Suggest how a yearly budget could be shared across the best-fitting
 * investment products (insurance premiums are listed separately).
 */
export function suggestSplit(eligibleResults, budget) {
  const picks = eligibleResults
    .filter((r) => r.policy.kind === "invest" && r.score >= 45 && budget >= r.policy.minAnnual)
    .slice(0, 3);
  if (!picks.length || !budget) return [];
  const totalScore = picks.reduce((s, r) => s + r.score, 0);
  let remaining = budget;
  const split = picks.map((r, i) => {
    let share = i === picks.length - 1 ? remaining : Math.round((budget * r.score) / totalScore / 500) * 500;
    if (r.policy.maxAnnual) share = Math.min(share, r.policy.maxAnnual);
    share = Math.max(0, Math.min(share, remaining));
    remaining -= share;
    return { policy: r.policy, amount: share, score: r.score };
  });
  if (remaining > 0 && split.length) split[0].amount += remaining; // give any leftover to the best fit
  return split.filter((s) => s.amount > 0);
}

export const ANSWER_DEFAULTS = {
  age: "",
  employment: "",
  income: "",
  regime: "",
  dependents: "",
  goals: [],
  risk: "",
  horizon: "",
  budget: "",
  liquidity: "",
  healthCover: "",
  lifeCover: "",
  girlChild: "",
  preexisting: "",
  lowIncomeHousehold: "",
  providerPref: "either",
};
