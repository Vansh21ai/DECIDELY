import { useState } from "react";
import Icon from "../Icon.jsx";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;

function validate(name, email) {
  const found = {};
  if (!name.trim()) found.name = "Please enter your name.";
  if (!email.trim() || !EMAIL_RE.test(email.trim())) {
    found.email = "Please enter a valid email address.";
  }
  return found;
}

/**
 * LoginForm — a demo sign-in / sign-up form. Both tabs collect the same
 * name + email and call onLogin; there is no real account system yet.
 */
export default function LoginForm({ onLogin }) {
  const [mode, setMode] = useState("login"); // "login" | "signup"
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [errors, setErrors] = useState({});

  function handleSubmit(event) {
    event.preventDefault();
    const found = validate(name, email);
    setErrors(found);
    if (Object.keys(found).length === 0) {
      onLogin({ name: name.trim(), email: email.trim() });
    }
  }

  return (
    <form className="login-card" noValidate onSubmit={handleSubmit}>
      <div className="login-tabs" role="tablist">
        <button
          type="button"
          role="tab"
          aria-selected={mode === "login"}
          className={`login-tab ${mode === "login" ? "login-tab--active" : ""}`}
          onClick={() => setMode("login")}
        >
          Log in
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mode === "signup"}
          className={`login-tab ${mode === "signup" ? "login-tab--active" : ""}`}
          onClick={() => setMode("signup")}
        >
          Sign up
        </button>
      </div>

      <p className="login-card__head-text">
        {mode === "login"
          ? "Enter your details to open your dashboard."
          : "Create a demo account to get started."}
      </p>

      <div className={`field ${errors.name ? "field--error" : ""}`}>
        <label className="field__label" htmlFor="name">
          Name
        </label>
        <input
          id="name"
          type="text"
          className="field__input"
          placeholder="Your name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        {errors.name ? <p className="field__error">{errors.name}</p> : null}
      </div>

      <div className={`field ${errors.email ? "field--error" : ""}`}>
        <label className="field__label" htmlFor="email">
          Email
        </label>
        <input
          id="email"
          type="email"
          className="field__input"
          placeholder="name@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        {errors.email ? <p className="field__error">{errors.email}</p> : null}
      </div>

      <button type="submit" className="btn btn--primary btn--block">
        {mode === "login" ? "Log in" : "Create account"}
        <Icon name="arrow" className="icon" />
      </button>
    </form>
  );
}
