export const APP_NAME = "Decidely";
export const APP_TAGLINE =
  "Decide Smart. Grow Better. Compare government schemes and private company policies in one simple place.";

export const NAV_LINKS = [
  { id: "dashboard", label: "Dashboard" },
  { id: "investments", label: "Investments" },
  { id: "insurance", label: "Insurance" },
  { id: "government", label: "Government" },
  { id: "compare", label: "Compare" },
];

export const DISCLAIMER =
  "Information can change. Please verify important details on the official source. Decidely provides information only and does not give personal financial, insurance, tax, or government advice.";

/** External regulator/government links shown in the footer. */
export const OFFICIAL_RESOURCES = [
  { label: "SEBI", url: "https://www.sebi.gov.in/" },
  { label: "RBI", url: "https://www.rbi.org.in/" },
  { label: "IRDAI", url: "https://www.irdai.gov.in/" },
  { label: "MyGov", url: "https://www.mygov.in/" },
];

/** Placeholder content for the sections that will be built out in later evaluations. */
export const SECTIONS = {
  investments: {
    eyebrow: "Coming soon",
    title: "Investments",
    intro:
      "This section will explain investment types in plain language and link to official regulators. For now it holds a preview of the structure.",
    points: [
      "Product types: mutual funds, bonds, deposits, and pensions",
      "Plain-language risk and fee explanations",
      "Regulator links so you can verify every provider",
    ],
    sources: ["SEBI", "RBI", "EPFO"],
  },
  insurance: {
    eyebrow: "Coming soon",
    title: "Insurance",
    intro:
      "This section will compare policy features side by side, with the disclosures you should always ask for.",
    points: [
      "Health, life, motor, and travel policy checklists",
      "What a policy document must disclose",
      "Grievance and ombudsman routes",
    ],
    sources: ["IRDAI", "Insurance Ombudsman"],
  },
  government: {
    eyebrow: "Coming soon",
    title: "Government",
    intro:
      "This section will group official schemes by need, eligibility, and the documents required to apply.",
    points: [
      "Schemes grouped by need: savings, health, housing, work",
      "Eligibility summaries with official links",
      "Direct links to the real application pages",
    ],
    sources: ["MyGov", "India.gov.in", "National Portal of India"],
  },
};

/**
 * Quick action cards shown on the dashboard. Each links to a section
 * that is either a working demo (compare) or a preview page.
 */
export const QUICK_ACTIONS = [
  {
    id: "compare",
    icon: "chart",
    title: "Compare Now",
    text: "Pick one government scheme and one private policy and see them side by side.",
    action: "Try the demo",
  },
  {
    id: "investments",
    icon: "landmark",
    title: "Explore investments",
    text: "Browse explained product types, risk language, and official regulators.",
    action: "Open section",
  },
  {
    id: "insurance",
    icon: "umbrella",
    title: "Explore insurance",
    text: "See what a policy should disclose and how to compare cover fairly.",
    action: "Open section",
  },
  {
    id: "government",
    icon: "shield",
    title: "Find government schemes",
    text: "Search schemes by need and continue to the official application page.",
    action: "Open section",
  },
];

/**
 * A small, hand-picked set of products used by the Compare demo.
 * category: 'savings' | 'pension' | 'health'
 */
export const POLICIES = [
  // --- GOVERNMENT SCHEMES ---
  {
    id: "govt-ppf",
    type: "govt",
    category: "savings",
    name: "Public Provident Fund (PPF)",
    provider: "Government of India (via Banks/Post Office)",
    returns: "7.1% p.a., fixed and revised quarterly",
    risk: "Zero risk — backed by the Government of India",
    taxBenefit: "EEE: deduction under Sec 80C, interest and maturity tax-free",
    lockIn: "15 years (partial withdrawal allowed from year 7)",
    officialLink: "https://www.indiapost.gov.in/",
  },
  {
    id: "govt-nps",
    type: "govt",
    category: "pension",
    name: "National Pension System (NPS)",
    provider: "PFRDA / Central Government",
    returns: "9.5% - 12.5% p.a., market-linked (historical)",
    risk: "Low to moderate — mix of equity and government bonds",
    taxBenefit: "Sec 80C plus an extra ₹50,000 under Sec 80CCD(1B)",
    lockIn: "Until age 60, with limited partial exits",
    officialLink: "https://www.npstrust.org.in/",
  },
  {
    id: "govt-pmjay",
    type: "govt",
    category: "health",
    name: "Ayushman Bharat PM-JAY",
    provider: "National Health Authority (Govt of India)",
    returns: "₹5,00,000 health cover per family per year",
    risk: "Not applicable — fully government sponsored",
    taxBenefit: "Not applicable (free for eligible families)",
    lockIn: "Annual renewal, continuous coverage",
    officialLink: "https://pmjay.gov.in/",
  },

  // --- PRIVATE COMPANY POLICIES ---
  {
    id: "pvt-fd",
    type: "private",
    category: "savings",
    name: "Corporate Fixed Deposit",
    provider: "Bajaj Finance / HDFC Bank / Axis Bank",
    returns: "7.75% - 8.25% p.a., fixed interest",
    risk: "Low — AAA-rated and DICGC insured up to ₹5 lakh",
    taxBenefit: "Interest is taxable as per income slab",
    lockIn: "1 to 5 years",
    officialLink: "https://www.rbi.org.in/",
  },
  {
    id: "pvt-elss",
    type: "private",
    category: "savings",
    name: "ELSS Tax Saver Mutual Fund",
    provider: "Mirae Asset / SBI Mutual / Nippon India",
    returns: "12% - 15% p.a. (historical 5-year average)",
    risk: "High — returns move with the equity market",
    taxBenefit: "Sec 80C deduction plus LTCG tax allowance",
    lockIn: "3 years (shortest among Sec 80C options)",
    officialLink: "https://www.sebi.gov.in/",
  },
  {
    id: "pvt-health",
    type: "private",
    category: "health",
    name: "Comprehensive Private Health Cover",
    provider: "Care Insurance / Star Health / HDFC Ergo",
    returns: "₹10,00,000 to ₹1 crore health cover",
    risk: "Low — regulated and solvency-protected by IRDAI",
    taxBenefit: "Deduction up to ₹25,000-₹75,000 under Sec 80D",
    lockIn: "Annual renewal, multi-year option available",
    officialLink: "https://www.irdai.gov.in/",
  },
];

/** Rows shown in the Compare demo table. */
export const COMPARISON_FIELDS = [
  { id: "provider", label: "Provider" },
  { id: "returns", label: "Returns" },
  { id: "risk", label: "Risk level" },
  { id: "taxBenefit", label: "Tax benefit" },
  { id: "lockIn", label: "Lock-in period" },
];

/**
 * A short survey shown on the Compare page as a preview only. For this
 * evaluation the answers are not wired up to anything — picking an option
 * does not change the table. Turning these answers into a real
 * recommendation is planned for the next evaluation.
 */
export const SURVEY_QUESTIONS = [
  {
    id: "goal",
    question: "What is your main goal?",
    options: [
      "Safe savings and tax benefits",
      "Long-term growth",
      "Retirement income",
      "Health protection",
    ],
  },
  {
    id: "risk",
    question: "How comfortable are you with risk?",
    options: [
      "I want zero risk",
      "I can accept a little risk for better returns",
      "I'm comfortable with market ups and downs",
    ],
  },
];
