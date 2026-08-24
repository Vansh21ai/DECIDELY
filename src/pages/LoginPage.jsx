import { APP_NAME, APP_TAGLINE } from "../data.js";
import LoginForm from "../components/LoginForm.jsx";
import logo from "../assets/decidely-logo.jpeg";

/** LoginPage — sign-in/sign-up screen shown whenever there is no signed-in user. */
export default function LoginPage({ onLogin }) {
  return (
    <main className="login-page">
      <div className="login-page__inner">
        <div className="login-brand">
          <span className="login-brand__mark" aria-hidden="true">
            <img src={logo} alt="" />
          </span>
          <span className="login-brand__name">{APP_NAME}</span>
        </div>
        <p className="login-page__tagline">{APP_TAGLINE}</p>

        <LoginForm onLogin={onLogin} />

        <p className="login-meta">
          Demo only — your name and email are saved in this browser so the greeting survives a
          refresh. Never enter passwords, OTPs, or real financial details here.
        </p>
      </div>
    </main>
  );
}
