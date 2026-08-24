export const APP_CSS = `
/* ===========================================================
   Decidely — dark theme design tokens
   =========================================================== */

:root {
  /* backgrounds */
  --bg: #090d16;
  --bg-soft: #0d1220;
  --surface: #10182a;
  --surface-2: #151f36;
  --line: #223050;
  --line-soft: #1a2540;

  /* text */
  --ink: #eef2f9;
  --ink-soft: #a9b5cc;
  --ink-muted: #76839c;

  /* accents — blue matches the brand mark, gold is the highlight color */
  --blue: #4f8dfd;
  --blue-dark: #2f6fed;
  --blue-soft: rgba(79, 141, 253, 0.14);
  --gold: #f2c14e;
  --gold-soft: rgba(242, 193, 78, 0.14);
  --green: #34d399;
  --green-soft: rgba(52, 211, 153, 0.14);
  --red: #f87171;
  --red-soft: rgba(248, 113, 113, 0.14);

  --radius-sm: 10px;
  --radius: 16px;
  --radius-lg: 24px;

  --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.35);
  --shadow: 0 12px 30px -14px rgba(0, 0, 0, 0.55);
  --shadow-lg: 0 30px 70px -30px rgba(0, 0, 0, 0.65);

  --font: "Plus Jakarta Sans", "Inter", system-ui, -apple-system, "Segoe UI",
    Roboto, Helvetica, Arial, sans-serif;

  --shell: 1180px;
}

/* ===========================================================
   Base
   =========================================================== */

* {
  box-sizing: border-box;
}

html,
body {
  margin: 0;
  padding: 0;
}

body {
  font-family: var(--font);
  color: var(--ink);
  background: var(--bg);
  -webkit-font-smoothing: antialiased;
  text-rendering: optimizeLegibility;
}

h1,
h2,
h3,
h4,
p {
  margin: 0;
}

h1,
h2,
h3,
h4 {
  letter-spacing: -0.02em;
  font-weight: 800;
  color: var(--ink);
}

a {
  color: var(--blue);
  text-decoration: none;
}

a:hover {
  text-decoration: underline;
}

button {
  font-family: inherit;
}

ul {
  list-style: none;
  margin: 0;
  padding: 0;
}

.shell {
  width: 100%;
  max-width: var(--shell);
  margin: 0 auto;
  padding: 0 24px;
}

.app {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: var(--bg);
}

.icon {
  width: 18px;
  height: 18px;
  fill: none;
  stroke: currentColor;
  stroke-width: 1.9;
  stroke-linecap: round;
  stroke-linejoin: round;
  flex-shrink: 0;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  border: 0;
}

/* ===========================================================
   Buttons & tags
   =========================================================== */

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 11px 20px;
  font-size: 0.88rem;
  font-weight: 700;
  border-radius: 999px;
  border: 1px solid transparent;
  cursor: pointer;
  transition: transform 0.12s ease, box-shadow 0.12s ease, background 0.12s ease,
    border-color 0.12s ease;
}

.btn .icon {
  width: 15px;
  height: 15px;
}

.btn--primary {
  background: linear-gradient(135deg, var(--blue) 0%, var(--blue-dark) 100%);
  color: #fff;
  box-shadow: 0 10px 24px -10px rgba(79, 141, 253, 0.55);
}

.btn--primary:hover {
  transform: translateY(-1px);
  box-shadow: 0 14px 28px -10px rgba(79, 141, 253, 0.65);
}

.btn--ghost {
  background: transparent;
  border-color: var(--line);
  color: var(--ink-soft);
}

.btn--ghost:hover {
  border-color: var(--blue);
  color: var(--ink);
}

.btn--sm {
  padding: 7px 14px;
  font-size: 0.78rem;
}

.btn--block {
  width: 100%;
}

.btn:active {
  transform: translateY(1px);
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
  box-shadow: none;
  transform: none;
}

.tag {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 12px;
  border-radius: 999px;
  font-size: 0.68rem;
  font-weight: 800;
  letter-spacing: 0.07em;
  text-transform: uppercase;
  border: 1px solid transparent;
}

.tag--demo {
  background: var(--gold-soft);
  color: var(--gold);
  border-color: rgba(242, 193, 78, 0.35);
}

.tag--neutral {
  background: var(--surface-2);
  color: var(--ink-soft);
  border-color: var(--line);
}

.tag--verified {
  background: var(--blue-soft);
  color: var(--blue);
  border-color: rgba(79, 141, 253, 0.35);
}

.tag--historical {
  background: var(--gold-soft);
  color: var(--gold);
  border-color: rgba(242, 193, 78, 0.35);
}

.eyebrow {
  display: inline-block;
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--blue);
}

/* ===========================================================
   Navbar
   =========================================================== */

.nav {
  position: sticky;
  top: 0;
  z-index: 30;
  background: rgba(9, 13, 22, 0.86);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid var(--line-soft);
}

.nav__inner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 20px;
  padding: 14px 0;
}

.nav__brand {
  display: flex;
  align-items: center;
  gap: 10px;
  background: none;
  border: none;
  padding: 0;
  cursor: pointer;
  font-weight: 800;
  font-size: 1.05rem;
  color: var(--ink);
}

.nav__mark {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  overflow: hidden;
  background: #fff;
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

.nav__mark img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.nav__links {
  display: flex;
  align-items: center;
  gap: 4px;
}

.nav__link {
  background: none;
  border: none;
  padding: 8px 14px;
  border-radius: 999px;
  font-size: 0.86rem;
  font-weight: 600;
  color: var(--ink-soft);
  cursor: pointer;
}

.nav__link:hover {
  color: var(--ink);
  background: var(--surface-2);
}

.nav__right {
  display: flex;
  align-items: center;
  gap: 10px;
}

.nav__user {
  position: relative;
}

.nav__trigger {
  display: flex;
  align-items: center;
  gap: 8px;
  background: var(--surface);
  border: 1px solid var(--line);
  padding: 6px 12px 6px 6px;
  border-radius: 999px;
  cursor: pointer;
  color: var(--ink);
}

.nav__trigger:hover {
  border-color: var(--blue);
}

.avatar {
  width: 26px;
  height: 26px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: linear-gradient(135deg, var(--blue) 0%, var(--blue-dark) 100%);
  color: #fff;
  font-size: 0.76rem;
  font-weight: 800;
}

.nav__name {
  font-size: 0.84rem;
  font-weight: 700;
}

.nav__caret {
  width: 13px;
  height: 13px;
  color: var(--ink-muted);
  transition: transform 0.15s ease;
}

.nav__caret--open {
  transform: rotate(180deg);
}

.nav__menu {
  position: absolute;
  right: 0;
  top: calc(100% + 10px);
  min-width: 210px;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--radius-sm);
  box-shadow: var(--shadow);
  padding: 8px;
  z-index: 40;
}

.nav__menu-mail {
  padding: 8px 10px 10px;
  border-bottom: 1px solid var(--line-soft);
  margin-bottom: 6px;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.nav__menu-mail b {
  font-size: 0.86rem;
  color: var(--ink);
}

.nav__menu-mail span {
  font-size: 0.76rem;
  color: var(--ink-muted);
}

.nav__menu button {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 9px 10px;
  border-radius: 8px;
  background: none;
  border: none;
  text-align: left;
  font-size: 0.86rem;
  color: var(--ink-soft);
  cursor: pointer;
}

.nav__menu button:hover {
  background: var(--surface-2);
  color: var(--ink);
}

.nav__burger {
  display: none;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 10px;
  width: 38px;
  height: 38px;
  align-items: center;
  justify-content: center;
  color: var(--ink);
  cursor: pointer;
}

.nav__drawer {
  display: none;
  flex-direction: column;
  gap: 4px;
  padding: 12px 0 16px;
  border-top: 1px solid var(--line-soft);
}

.nav__drawer .nav__link {
  text-align: left;
  border-radius: 8px;
}

.nav__drawer-logout {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-top: 6px;
  padding: 10px 14px;
  border-radius: 8px;
  background: var(--surface-2);
  border: 1px solid var(--line);
  color: var(--ink);
  font-size: 0.86rem;
  font-weight: 700;
  cursor: pointer;
}

@media (max-width: 860px) {
  .nav__links {
    display: none;
  }

  .nav__user {
    display: none;
  }

  .nav__burger {
    display: inline-flex;
  }

  .nav__drawer {
    display: flex;
  }
}

/* ===========================================================
   Hero
   =========================================================== */

.hero {
  position: relative;
  margin-top: 24px;
  padding: 36px 32px;
  border-radius: var(--radius-lg);
  border: 1px solid var(--line-soft);
  background: radial-gradient(120% 160% at 100% 0%, rgba(79, 141, 253, 0.18) 0%, transparent 55%),
    radial-gradient(90% 140% at 0% 100%, rgba(242, 193, 78, 0.12) 0%, transparent 55%),
    var(--surface);
  overflow: hidden;
}

.hero__inner {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;
  flex-wrap: wrap;
}

.hero__eyebrow {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 0.72rem;
  font-weight: 800;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--gold);
}

.hero__eyebrow i {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--gold);
}

.hero h1 {
  margin-top: 10px;
  font-size: clamp(1.7rem, 4vw, 2.5rem);
  color: var(--ink);
}

.hero h1 em {
  font-style: normal;
  color: var(--blue);
}

.hero__text {
  margin-top: 10px;
  max-width: 52ch;
  font-size: 0.95rem;
  line-height: 1.6;
  color: var(--ink-soft);
}

.hero__side {
  flex-shrink: 0;
}

.hero__date {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 0.84rem;
  font-weight: 600;
  color: var(--ink-soft);
  background: var(--surface-2);
  border: 1px solid var(--line);
  padding: 9px 16px;
  border-radius: 999px;
}

/* ===========================================================
   Sections, cards, grids
   =========================================================== */

.section {
  margin-top: 34px;
}

.section-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 16px;
}

.section-head h2 {
  font-size: 1.3rem;
}

.section-head p {
  margin-top: 4px;
  font-size: 0.86rem;
  color: var(--ink-muted);
}

.card {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  padding: 20px;
  box-shadow: var(--shadow-sm);
}

.panel p {
  color: var(--ink-soft);
  line-height: 1.65;
  font-size: 0.92rem;
}

.panel__head h3 {
  font-size: 1.05rem;
}

.panel__head p {
  margin-top: 4px;
  font-size: 0.85rem;
  color: var(--ink-muted);
}

.grid-cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 16px;
}

.grid-actions {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
  gap: 16px;
}

/* ===========================================================
   InfoCard
   =========================================================== */

.info-card {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  padding: 18px;
  transition: transform 0.15s ease, border-color 0.15s ease;
}

.info-card:hover {
  transform: translateY(-2px);
  border-color: var(--line-soft);
}

.info-card__top {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 10px;
}

.info-card__label {
  font-size: 0.86rem;
  font-weight: 700;
  color: var(--ink);
  line-height: 1.4;
}

.info-card__icon {
  width: 34px;
  height: 34px;
  border-radius: 10px;
  display: grid;
  place-items: center;
  flex-shrink: 0;
}

.info-card__icon--navy {
  background: var(--blue-soft);
  color: var(--blue);
}

.info-card__icon--gold {
  background: var(--gold-soft);
  color: var(--gold);
}

.info-card__value {
  margin-top: 14px;
  font-size: 1.05rem;
  font-weight: 800;
  color: var(--ink);
}

.info-card__note {
  margin-top: 4px;
  font-size: 0.78rem;
  color: var(--ink-muted);
}

/* ===========================================================
   QuickAction (dashboard action cards) + Footer
   =========================================================== */

.action-card {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  padding: 20px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  transition: transform 0.15s ease, border-color 0.15s ease;
}

.action-card:hover {
  transform: translateY(-2px);
  border-color: var(--blue);
}

.action-card__icon {
  width: 38px;
  height: 38px;
  border-radius: 10px;
  display: grid;
  place-items: center;
  background: var(--blue-soft);
  color: var(--blue);
  margin-bottom: 4px;
}

.action-card h4 {
  font-size: 1rem;
}

.action-card p {
  font-size: 0.84rem;
  line-height: 1.55;
  color: var(--ink-muted);
  flex: 1;
}

.action-card .btn {
  align-self: flex-start;
  margin-top: 6px;
}

.footer {
  margin-top: 40px;
  padding: 34px 0 28px;
  border-top: 1px solid var(--line-soft);
  background: var(--bg-soft);
}

.footer__grid {
  display: grid;
  grid-template-columns: 1.4fr 1fr 1fr;
  gap: 24px;
}

.footer__brand {
  display: flex;
  align-items: center;
  gap: 9px;
  font-weight: 800;
  color: var(--ink);
}

.footer__col-title {
  font-size: 0.74rem;
  font-weight: 800;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--ink-muted);
  margin-bottom: 10px;
}

.footer__links {
  display: flex;
  flex-direction: column;
  gap: 9px;
  font-size: 0.86rem;
}

.footer__links button,
.footer__links a {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  background: none;
  border: none;
  padding: 0;
  cursor: pointer;
  color: var(--ink-soft);
  font: inherit;
  text-align: left;
}

.footer__links button:hover,
.footer__links a:hover {
  color: var(--blue);
  text-decoration: none;
}

.footer__links a .icon {
  width: 13px;
  height: 13px;
}

.footer__disclaimer {
  margin-top: 24px;
  padding: 14px 16px;
  border-left: 3px solid var(--gold);
  background: var(--gold-soft);
  border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
  font-size: 0.8rem;
  line-height: 1.6;
  color: #e6cd8c;
  max-width: 90ch;
}

.footer__bottom {
  margin-top: 14px;
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 6px;
}

.footer__meta {
  font-size: 0.74rem;
  color: var(--ink-muted);
}

@media (max-width: 640px) {
  .footer__grid {
    grid-template-columns: 1fr;
    gap: 22px;
  }
}

/* ===========================================================
   Login / sign-up page
   =========================================================== */

.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 20px;
  background: radial-gradient(90% 60% at 50% 0%, rgba(79, 141, 253, 0.16) 0%, transparent 60%),
    var(--bg);
}

.login-page__inner {
  width: 100%;
  max-width: 400px;
  text-align: center;
}

.login-brand {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
  margin-bottom: 10px;
}

.login-brand__mark {
  width: 40px;
  height: 40px;
  border-radius: 12px;
  overflow: hidden;
  background: #fff;
  display: grid;
  place-items: center;
}

.login-brand__mark img {
  width: 100%;
  height: 100%;
  object-fit: contain;
}

.login-brand__name {
  font-size: 1.35rem;
  font-weight: 800;
  color: var(--ink);
}

.login-page__tagline {
  margin: 0 auto 24px;
  max-width: 36ch;
  font-size: 0.92rem;
  line-height: 1.6;
  color: var(--ink-soft);
}

.login-card {
  text-align: left;
  padding: 22px;
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
}

.login-tabs {
  display: flex;
  gap: 6px;
  padding: 4px;
  margin-bottom: 16px;
  background: var(--bg-soft);
  border-radius: var(--radius-sm);
}

.login-tab {
  flex: 1;
  padding: 8px 10px;
  border: none;
  border-radius: 8px;
  background: none;
  font: inherit;
  font-weight: 700;
  font-size: 0.85rem;
  color: var(--ink-soft);
  cursor: pointer;
}

.login-tab--active {
  background: var(--surface-2);
  color: var(--ink);
  box-shadow: var(--shadow-sm);
}

.login-card__head-text {
  margin-bottom: 16px;
  font-size: 0.86rem;
  color: var(--ink-soft);
}

.field {
  margin-bottom: 14px;
}

.field__label {
  display: block;
  margin-bottom: 6px;
  font-size: 0.8rem;
  font-weight: 700;
  color: var(--ink-soft);
}

.field__input,
.region__select {
  width: 100%;
  padding: 10px 12px;
  font-size: 0.94rem;
  font-family: inherit;
  color: var(--ink);
  background: var(--bg-soft);
  border: 1px solid var(--line);
  border-radius: var(--radius-sm);
}

.field__input:focus,
.region__select:focus {
  outline: none;
  border-color: var(--blue);
  box-shadow: 0 0 0 3px var(--blue-soft);
}

.field--error .field__input {
  border-color: var(--red);
}

.field__error {
  margin-top: 6px;
  font-size: 0.78rem;
  color: var(--red);
}

.login-meta {
  margin-top: 18px;
  font-size: 0.76rem;
  line-height: 1.55;
  color: var(--ink-muted);
}

@media (max-width: 480px) {
  .login-card {
    padding: 18px;
  }
}

/* ===========================================================
   Section placeholder pages (Investments / Insurance / Government)
   =========================================================== */

.placeholder {
  margin-top: 24px;
}

.placeholder__intro {
  margin-top: 14px;
  max-width: 68ch;
  font-size: 0.94rem;
  line-height: 1.65;
  color: var(--ink-soft);
}

.placeholder__cols {
  margin-top: 26px;
  display: grid;
  grid-template-columns: 1.1fr 0.9fr;
  gap: 20px;
}

.check-list {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.check-list li {
  display: flex;
  align-items: flex-start;
  gap: 10px;
  font-size: 0.88rem;
  color: var(--ink-soft);
}

.check-list .icon {
  color: var(--green);
  margin-top: 2px;
}

@media (max-width: 760px) {
  .placeholder__cols {
    grid-template-columns: 1fr;
  }
}

/* ===========================================================
   Compare page
   =========================================================== */

.compare-hero {
  position: relative;
  margin-top: 24px;
  padding: 34px 30px;
  border-radius: var(--radius-lg);
  border: 1px solid var(--line-soft);
  background: radial-gradient(120% 160% at 100% 0%, rgba(79, 141, 253, 0.22) 0%, transparent 55%),
    radial-gradient(90% 140% at 0% 100%, rgba(242, 193, 78, 0.16) 0%, transparent 55%),
    var(--surface);
  overflow: hidden;
}

.compare-hero h1 {
  margin-top: 12px;
  font-size: clamp(1.5rem, 4.2vw, 2.15rem);
  letter-spacing: -0.03em;
}

.compare-hero p {
  margin-top: 10px;
  max-width: 65ch;
  color: var(--ink-soft);
  font-size: 0.94rem;
  line-height: 1.62;
}

/* static preference survey (preview only) */

.survey {
  margin-top: 24px;
  margin-bottom: 24px;
}

.survey__questions {
  display: grid;
  gap: 16px;
  margin: 16px 0 18px;
}

.survey__question {
  border: 1px solid var(--line);
  border-radius: var(--radius-sm);
  padding: 14px 16px;
  margin: 0;
  background: var(--bg-soft);
}

.survey__question legend {
  padding: 0 4px;
  font-weight: 700;
  font-size: 0.92rem;
  color: var(--ink);
}

.survey__option {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 2px;
  font-size: 0.88rem;
  color: var(--ink-soft);
  cursor: pointer;
}

.survey__option input {
  accent-color: var(--blue);
  width: 15px;
  height: 15px;
}

.compare-table-wrapper {
  margin-top: 8px;
  border: 1px solid var(--line);
  border-radius: var(--radius);
  overflow: hidden;
  background: var(--surface);
}

.compare-table {
  width: 100%;
  border-collapse: collapse;
}

.compare-table thead tr {
  background: var(--bg-soft);
}

.compare-table th,
.compare-table td {
  padding: 16px 18px;
  border-bottom: 1px solid var(--line);
  text-align: left;
  vertical-align: top;
}

.compare-table tbody tr:last-child th,
.compare-table tbody tr:last-child td {
  border-bottom: none;
}

.compare-table tbody tr:hover td {
  background: rgba(255, 255, 255, 0.02);
}

.col-feature {
  width: 190px;
  font-size: 0.84rem;
  font-weight: 700;
  color: var(--ink-muted);
}

.col-product {
  min-width: 220px;
  border-left: 1px solid var(--line);
}

.col-product--govt {
  box-shadow: inset 0 2px 0 var(--blue);
}

.col-product--private {
  box-shadow: inset 0 2px 0 var(--gold);
}

.col-head-box h4 {
  margin-top: 8px;
  font-size: 1rem;
  color: var(--ink);
}

.feature-label span {
  display: inline-block;
}

.cell-content {
  font-size: 0.9rem;
  color: var(--ink-soft);
  line-height: 1.5;
}

.notice {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 16px 18px;
  border-radius: var(--radius-sm);
  border: 1px solid var(--line);
  background: var(--surface);
  font-size: 0.88rem;
  color: var(--ink-soft);
  line-height: 1.6;
}

.notice b {
  color: var(--ink);
}

.notice .icon {
  margin-top: 2px;
}

@media (max-width: 700px) {
  .compare-table-wrapper {
    overflow-x: auto;
  }

  .compare-table {
    min-width: 560px;
  }
}
`;
