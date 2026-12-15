# Decidely

Compare government schemes and private products, and track your own investments.
React 19 + Vite + React Router + Zustand. No backend: data is saved in the browser.

```bash
npm install
npm run dev      # start
npm run build    # production build
npm run lint
```

## File layout

```
src/
  main.jsx  App.jsx  styles.css
  constants.js   utils.js   hooks.js   state.jsx
  components/  ui.jsx  layout.jsx  policy.jsx
  pages/       LoginPage  DashboardPage  InvestmentsPage  ComparePage
```

Each page file also contains its own sub-components (tabs, modals, cards); only things used by several pages live in `components/`.

## The project in 8 parts

Read the parts in order: each one is a little harder than the one before.
All styles live in one file, `src/styles.css`, with a labelled section per part.

| # | Part | Level | Files |
|---|------|-------|-------|
| 1 | **Start-up and routing** | Basic | `main.jsx`, `App.jsx` (also holds the 404 page), `styles.css` |
| 2 | **Static data and helpers** | Basic | `constants.js` (app data), `utils.js` (formatting) |
| 3 | **Layout shell** (navbar, footer, route guard) | Basic | `components/layout.jsx` |
| 4 | **UI kit** (modal, tabs, dropdown, fields, cards) | Basic to medium | `components/ui.jsx` |
| 5 | **Auth, toasts, product popup** (React Context) | Medium | `state.jsx`, `pages/LoginPage.jsx`, `components/policy.jsx` |
| 6 | **Product details** (cards, details popup) | Medium | `components/policy.jsx`, `constants.js` (policies) |
| 7 | **Investments** (Zustand store, forms, money maths) | Complex | `state.jsx` (store), `utils.js`, `pages/InvestmentsPage.jsx` |
| 8 | **Compare engine** (questionnaire, scoring, results) | Most complex | `constants.js` (questions), `utils.js` (scoring), `pages/ComparePage.jsx` |

### Part 1 · Start-up and routing (basic)
`main.jsx` mounts `<App />` and loads the CSS. `App.jsx` is the route map:
`/login` is public; everything else sits inside `ProtectedRoute` (needs a user) and `AppLayout` (navbar + footer).

**Navigation rule:** the navbar is the only place that changes the page. Each navbar item is one route
(`/`, `/investments`, `/compare`). Cards, tables and buttons never link to other routes:
product and investment details open in popups, and the Investments views are tabs.

### Part 2 · Static data and helpers (basic)
Plain constants (`constants.js`: app name, nav links, policies, questionnaire) and helper functions (`utils.js`: ₹ amounts, dates, investment maths, recommendation scoring). No React.

### Part 3 · Layout shell (basic)
`Navbar` (active links, simple Logout button, mobile drawer), `Footer`, `AppLayout` (scroll to top on navigation), `ProtectedRoute` (redirects to `/login`).

### Part 4 · UI kit (basic to medium)
Small reusable pieces that know nothing about the app's data: `Modal` (portal, focus trap, Esc), `Dropdown` (keyboard support), `Tabs`, `Pagination`, `States` (spinner, skeleton, error, empty), `Fields` (text, select, radio, checkbox), `StatCard`, `Icon`.

### Part 5 · Auth and toasts (medium)
Three Contexts so any component can call `useAuth()` / `useToast()` / `useOpenPolicy()` without prop drilling. `useOpenPolicy()(id)` opens the product details popup from any card or table row. The demo "account" is `{ name, email }` stored through `useLocalStorage` in `hooks.js`.

### Part 6 · Product details (medium)
All scheme and product details live on the Compare page only. `PolicyCard` and the details popup in `components/policy.jsx` are used there; `useOpenPolicy()(id)` opens the popup.

### Part 7 · Investments (complex)
- `useFinanceStore` in `state.jsx` — Zustand store, one account per user email, saved to localStorage. Every action returns `{ ok }` or `{ ok:false, error }`.
- `utils.js` (investments section) — compound-growth estimate, totals, 10-year projection.
- `InvestmentsPage` owns the summary cards, the add / edit / sell / details dialogs, and switches between Portfolio and Explore funds with `Tabs` (no extra routes).
- The Explore tab (inside `InvestmentsPage.jsx`) calls the free MFAPI.in API with `useFetch` from `hooks.js` (loading, error, retry, cancel) and infinite scroll.
- Forms use `useForm` from `hooks.js` (values, errors, touched, validation rules).

### Part 8 · Compare engine (most complex)
Two ways to compare, the user chooses:
- **Free:** `FreeCompare` — all products in a table, tick up to 3, view side by side. No questions.
- **Personalised (optional):** press “Fill the form”; the steps below then replace the free view. “Back to free compare” clears the answers.

1. `Questionnaire` — multi-step form driven by `QUESTION_STEPS` in `constants.js`.
2. `utils.js` (`rankPolicies`) — checks eligibility, then scores each product out of 100 (goals 40, risk 20, horizon 15, liquidity 10, tax 10, budget 5, plus gap bonuses) and records reasons and cautions.
3. `Results` — best government / private picks, budget split, and tabs for `FullTable` (all products) and `SideBySide` (compare up to 3).

## Styles

`src/styles.css` holds every rule in one file, in this order: base tokens, UI kit, layout, auth, dashboard, policies, compare, investments. Colours, radius and shadows are CSS variables in the `base` section at the top; change the theme there.

## Evaluation-III

- `npm test` runs planner unit tests and React Testing Library component tests.
- `npm run build` outputs to `dist/`. Deploy on Vercel with the Vite preset; no environment variables are needed.
- Pages are code-split with `React.lazy` and `Suspense`.
