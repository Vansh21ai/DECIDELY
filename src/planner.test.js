import { describe, expect, it } from "vitest";
import { POLICIES } from "./constants.js";
import { futureCost, monthlyNeeded, planGoal } from "./planner.js";

describe("goal planner", () => {
  it("splits evenly at 0% return", () => expect(monthlyNeeded(12000, 1, 0)).toBe(1000));
  it("rejects a 15-year lock-in for a 5-year goal", () => {
    const ppf = planGoal({ cost: 100000, years: 5, age: 30, budget: 5000 }, POLICIES).find((r) => r.policy.id === "govt-ppf");
    expect(ppf.problems.join()).toMatch(/locked/);
  });
});

describe("planner edge cases", () => {
  const goal = { cost: 500000, years: 7, age: 25, budget: 6000 };
  it("inflates the goal cost", () => expect(futureCost(1000, 2, 10)).toBeCloseTo(1210));
  it("needs less per month when the return is higher", () =>
    expect(monthlyNeeded(100000, 5, 12)).toBeLessThan(monthlyNeeded(100000, 5, 6)));
  it("lists options without problems first", () => {
    const counts = planGoal(goal, POLICIES).map((r) => r.problems.length);
    expect(counts).toEqual([...counts].sort((a, b) => a - b));
  });
  it("marks a plan affordable only within budget", () =>
    planGoal(goal, POLICIES).forEach((r) => expect(r.affordable).toBe(r.monthly <= goal.budget)));
});
