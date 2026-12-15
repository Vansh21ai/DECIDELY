import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { Icon, TextField } from "../components/ui.jsx";
import { APP_NAME, APP_TAGLINE, LOGO } from "../constants.js";
import { useForm } from "../hooks.js";
import { useAuth, useToast } from "../state.jsx";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;

// Validation rules live outside the component so they are created once.
const RULES = {
  name: (v) => (v.trim().length < 2 ? "Please enter your name (at least 2 letters)." : ""),
  email: (v) => (!EMAIL_RE.test(v.trim()) ? "Please enter a valid email address." : ""),
};
const INITIAL = { name: "", email: "" };
const MODES = [
  ["login", "Log in"],
  ["signup", "Sign up"],
];

/** Demo sign-in / sign-up form. Both tabs collect name + email; there is no real account system. */
function LoginForm({ onLogin }) {
  const [mode, setMode] = useState("login");
  const form = useForm(INITIAL, RULES);

  const submit = form.handleSubmit((v) => onLogin({ name: v.name.trim(), email: v.email.trim().toLowerCase(), mode }));

  return (
    <form className="login-card" noValidate onSubmit={submit}>
      <div className="login-tabs" role="tablist">
        {MODES.map(([id, text]) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={mode === id}
            className={`login-tab ${mode === id ? "login-tab--active" : ""}`}
            onClick={() => setMode(id)}
          >
            {text}
          </button>
        ))}
      </div>

      <p className="login-card__head-text">
        {mode === "login" ? "Enter your details to open your dashboard." : "Create a demo account to get started."}
      </p>

      <TextField label="Name" placeholder="Your name" autoComplete="name" {...form.field("name")} />
      <TextField label="Email" type="email" placeholder="name@example.com" autoComplete="email" {...form.field("email")} />

      <button type="submit" className="btn btn--primary btn--block">
        {mode === "login" ? "Log in" : "Create account"} <Icon name="arrow" />
      </button>
    </form>
  );
}

/** LoginPage — /login. After signing in, returns to the page the user originally wanted. */
export default function LoginPage() {
  const { user, login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || "/";

  if (user) return <Navigate to={from} replace />;

  function handleLogin({ name, email, mode }) {
    login({ name, email });
    const first = name.split(" ")[0];
    toast.success(mode === "signup" ? `Welcome to ${APP_NAME}, ${first}!` : `Welcome back, ${first}.`);
    navigate(from, { replace: true });
  }

  return (
    <main className="login-page">
      <div className="login-page__inner">
        <div className="login-brand">
          <span className="login-brand__mark" aria-hidden="true">
            <img src={LOGO} alt="" />
          </span>
          <span className="login-brand__name">{APP_NAME}</span>
        </div>
        <p className="login-page__tagline">{APP_TAGLINE}</p>

        <LoginForm onLogin={handleLogin} />

        <p className="login-meta">
          Demo only — your name and email are saved in this browser so the greeting survives a refresh. Never enter passwords, OTPs, or
          real financial details here.
        </p>
      </div>
    </main>
  );
}
