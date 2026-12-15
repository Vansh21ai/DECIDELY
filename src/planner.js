import { lockYears } from "./utils.js";

// Only products that accept regular monthly deposits.
const MONTHLY = ["govt-ppf", "govt-nps", "govt-ssy", "govt-epf", "pvt-elss", "pvt-index", "pvt-debt", "pvt-gold"];

/** What a cost of `today` rupees will be after `years` of inflation. */
export const futureCost = (today, years, inflation = 6) => today * (1 + inflation / 100) ** years;

/** Monthly deposit (start of month) needed to reach `target`. */
export function monthlyNeeded(target, years, rate) {
  const n = years * 12;
  const r = rate / 1200;
  return r ? (target * r) / (((1 + r) ** n - 1) * (1 + r)) : target / n;
}

/** Test every monthly product against the goal and explain each rejection. */
export function planGoal({ cost, years, age, budget }, policies) {
  const target = futureCost(cost, years);
  return policies
    .filter((p) => MONTHLY.includes(p.id))
    .map((p) => {
      const monthly = Math.ceil(Math.max(monthlyNeeded(target, years, p.rateMin), p.minAnnual / 12));
      const problems = [];
      if (age < p.ageMin || age > p.ageMax) problems.push(`Entry age is ${p.ageMin} to ${p.ageMax}`);
      if (lockYears(p, age) > years) problems.push("Money is still locked when you need it");
      if (p.maxAnnual && monthly * 12 > p.maxAnnual) problems.push("Needs more than the yearly deposit limit");
      if (p.risk >= 4 && years < 5) problems.push("Too risky for a goal under 5 years");
      if (p.requires) problems.push("Has special eligibility, check the scheme page");
      return { policy: p, monthly, problems, affordable: monthly <= budget };
    })
    .sort((a, b) => a.problems.length - b.problems.length || a.monthly - b.monthly);
}
