import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { AdminShell } from "@/components/admin/admin-shell";
import { admin } from "@/i18n/admin";
import { supabase } from "@/integrations/supabase/client";
import { usePreferredLang } from "@/lib/lang-preference";

export const Route = createFileRoute("/admin_/set-password")({
  head: () => ({
    meta: [
      { title: "Mot de passe | ANGA" },
      { name: "description", content: "Définir le mot de passe du compte administrateur." },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: "Mot de passe | ANGA" },
      { property: "og:description", content: "Définir le mot de passe du compte administrateur." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: SetPasswordPage,
});

function SetPasswordPage() {
  const lang = usePreferredLang();
  const copy = admin[lang];
  const text = copy.password;
  const navigate = useNavigate();
  // The emailed link signs the person in; without that session the link is not valid any more.
  const [session, setSession] = useState<"checking" | "ready" | "missing">("checking");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const { data } = supabase.auth.onAuthStateChange((_event, current) => {
      if (active && current) setSession("ready");
    });
    const timer = window.setTimeout(() => {
      void supabase.auth.getSession().then(({ data: found }) => {
        if (active) setSession(found.session ? "ready" : "missing");
      });
    }, 1500);
    return () => {
      active = false;
      window.clearTimeout(timer);
      data.subscription.unsubscribe();
    };
  }, []);

  async function save(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    if (password.length < 8) return setError(text.tooShort);
    if (password !== confirm) return setError(text.mismatch);
    setBusy(true);
    setError(null);
    const { error: updateError } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (updateError) return setError(text.error);
    void navigate({ to: "/admin", replace: true });
  }

  return (
    <AdminShell lang={lang} narrow>
      <section className="admin-card admin-auth-card" aria-labelledby="admin-password-title">
        <h1 id="admin-password-title">{text.title}</h1>
        {session === "checking" && <p role="status">{text.checking}</p>}
        {session === "missing" && (
          <>
            <p className="form-feedback form-feedback-error" role="alert">
              {text.expired}
            </p>
            <Link className="button button-outline" to="/admin/login">
              {copy.login.backToLogin}
            </Link>
          </>
        )}
        {session === "ready" && (
          <>
            <p>{text.intro}</p>
            <form className="admin-form" onSubmit={save} noValidate>
              <label className="field">
                <span>{text.newPassword}</span>
                <input
                  type="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                />
              </label>
              <label className="field">
                <span>{text.confirm}</span>
                <input
                  type="password"
                  required
                  minLength={8}
                  autoComplete="new-password"
                  value={confirm}
                  onChange={(event) => setConfirm(event.target.value)}
                />
              </label>
              <button className="button button-primary" type="submit" disabled={busy}>
                {text.submit}
              </button>
              {error && (
                <p className="form-feedback form-feedback-error" role="alert">
                  {error}
                </p>
              )}
            </form>
          </>
        )}
      </section>
    </AdminShell>
  );
}
