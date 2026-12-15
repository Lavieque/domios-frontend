import { Busy } from "../components/Busy";
import { useState, type FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH, register } from "../api/auth";
import { ApiError } from "../api/http";
import { signIn } from "../auth/actions";
import { describeError } from "../auth/errors";
import { AuthSheet } from "../components/AuthSheet";
import { inviteFromHash } from "../auth/links";
import { useSession } from "../auth/useSession";
import { legalUrl, REQUEST_ACCESS_URL } from "../siteUrl";
import { getLanguage, useLanguage, useT } from "../i18n";


export function RegisterPage() {
  const t = useT();
  const lang = useLanguage();
  const WEAK_PASSWORD = t.auth.weakPassword(PASSWORD_MIN_LENGTH, PASSWORD_MAX_LENGTH);
  const INVALID_INVITE = t.auth.invalidInvite;
  const session = useSession();
  const navigate = useNavigate();
  const location = useLocation();
  // O convite vem no fragmento do link do email. Lembra-se o último visto:
  // sobrevive a um re-render mesmo que o fragmento desapareça do URL.
  const hashInvite = inviteFromHash(location.hash);
  const [lastInvite, setLastInvite] = useState<string | null>(hashInvite);
  // Ajuste durante o render (padrão do React para estado que segue uma prop): sem efeito nem ref.
  if (hashInvite && hashInvite !== lastInvite) setLastInvite(hashInvite);
  const invite = hashInvite ?? lastInvite;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [duplicateEmail, setDuplicateEmail] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  if (session && !submitting) {
    return <Navigate to="/conta" replace />;
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setDuplicateEmail(false);

    if (password.length < PASSWORD_MIN_LENGTH || password.length > PASSWORD_MAX_LENGTH) {
      setError(WEAK_PASSWORD);
      return;
    }
    if (password !== confirmation) {
      setError(t.auth.passwordsDiffer);
      return;
    }

    setSubmitting(true);
    try {
      await register(email.trim(), password, invite ?? undefined, getLanguage());
      // O registo não faz login: entra-se a seguir com os mesmos dados.
      await signIn(email, password);
      navigate("/conta", {
        replace: true,
        state: {
          notice: t.auth.accountCreated,
        },
      });
    } catch (err) {
      if (err instanceof ApiError && err.type === "duplicate-email") {
        setDuplicateEmail(true);
      } else {
        setError(
          describeError(err, {
            "weak-password": WEAK_PASSWORD,
            "invalid-invite": INVALID_INVITE,
            "invite-required": INVALID_INVITE,
          }),
        );
      }
      setSubmitting(false);
    }
  }

  if (!invite) {
    return (
      <AuthSheet title={t.auth.createAccount}>
        <p>{t.auth.inviteOnly}</p>
        <p>
          <a className="button-primary" href={REQUEST_ACCESS_URL}>
            {t.common.requestAccess}
          </a>
        </p>
        <p className="form-links">
          {t.auth.haveAccount} <Link to="/entrar">{t.common.signIn}</Link>
        </p>
      </AuthSheet>
    );
  }

  return (
    <AuthSheet title={t.auth.createAccount}>
      <p className="muted">{t.auth.inviteApproved}</p>

      <form className="auth-form" onSubmit={handleSubmit}>
        <label className="form-field">
          <span>{t.common.email}</span>
          <input type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
        </label>
        <label className="form-field">
          <span>{t.common.password}</span>
          <input
            type="password"
            autoComplete="new-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <small className="muted">{t.auth.passwordLength(PASSWORD_MIN_LENGTH, PASSWORD_MAX_LENGTH)}</small>
        </label>
        <label className="form-field">
          <span>{t.auth.repeatPassword}</span>
          <input
            type="password"
            autoComplete="new-password"
            required
            value={confirmation}
            onChange={(e) => setConfirmation(e.target.value)}
          />
        </label>
        {error && (
          <p className="form-error" role="alert">
            {error}
          </p>
        )}
        {duplicateEmail && (
          <p className="form-error" role="alert">
            {t.auth.duplicateEmail} <Link to="/entrar">{t.common.signIn}</Link> {t.auth.or}{" "}
            <Link to="/esqueci-password">{t.auth.recoverPassword}</Link>.
          </p>
        )}
        <button type="submit" className="button-primary" disabled={submitting}>
          {submitting ? <Busy>{t.auth.creatingAccount}</Busy> : t.auth.createAccount}
        </button>
        <p className="muted form-legal">
          {t.auth.acceptTerms}{" "}
          <a href={legalUrl("terms", lang)} target="_blank" rel="noreferrer">
            {t.auth.termsLink}
          </a>{" "}
          {t.auth.acceptTermsAnd}{" "}
          <a href={legalUrl("privacy", lang)} target="_blank" rel="noreferrer">
            {t.auth.privacyLink}
          </a>
          .
        </p>
      </form>

      <p className="form-links">
        {t.auth.haveAccount} <Link to="/entrar">{t.common.signIn}</Link>
      </p>
    </AuthSheet>
  );
}
