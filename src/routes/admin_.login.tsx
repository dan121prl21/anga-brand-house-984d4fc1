import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useState, type FormEvent } from "react";
import { LoaderCircle } from "lucide-react";
import { AdminShell } from "@/components/admin/admin-shell";
import { admin } from "@/i18n/admin";
import { supabase } from "@/integrations/supabase/client";
import { requestAdminAccess } from "@/lib/admin.functions";
import { usePreferredLang } from "@/lib/lang-preference";

export const Route = createFileRoute("/admin_/login")({
  head: () => ({
    meta: [
      { title: "Administration | ANGA" },
      { name: "description", content: "Accès réservé à l’équipe ANGA." },
      { name: "robots", content: "noindex, nofollow" },
      { property: "og:title", content: "Administration | ANGA" },
      { property: "og:description", content: "Accès réservé à l’équipe ANGA." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const lang = usePreferredLang();
  const text = admin[lang].login;
  const navigate = useNavigate();
  const askAccess = useServerFn(requestAdminAccess);
  const [mode, setMode] = useState<"login" | "access">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<{ kind: "error" | "success"; text: string } | null>(null);

  // Someone already signed in goes straight to the panel.
  useEffect(() => {
    let active = true;
    void supabase.auth.getSession().then(({ data }) => {
      if (active && data.session) void navigate({ to: "/admin", replace: true });
    });
    return () => {
      active = false;
    };
  }, [navigate]);

  async function signIn(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setMessage(null);
    const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
    setBusy(false);
    if (error) {
      setMessage({ kind: "error", text: text.invalid });
      return;
    }
    void navigate({ to: "/admin", replace: true });
  }

  async function sendLink(event: FormEvent) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setMessage(null);
    try {
      const result = await askAccess({ data: { email } });
      setMessage(
        result.ok
          ? { kind: "success", text: text.accessSent }
          : { kind: "error", text: text.accessError },
      );
    } catch {
      setMessage({ kind: "error", text: text.accessError });
    }
    setBusy(false);
  }

  const access = mode === "access";
  return (
    <AdminShell lang={lang} narrow>
      <section className="admin-card admin-auth-card" aria-labelledby="admin-login-title">
        <h1 id="admin-login-title">{access ? text.accessTitle : text.title}</h1>
        <p>{access ? text.accessIntro : text.intro}</p>
        <form className="admin-form" onSubmit={access ? sendLink : signIn} noValidate>
          <label className="field">
            <span>{text.email}</span>
            <input
              type="email"
              required
              autoComplete="username"
              value={email}
              maxLength={254}
              onChange={(event) => setEmail(event.target.value)}
            />
          </label>
          {!access && (
            <label className="field">
              <span>{text.password}</span>
              <input
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
              />
            </label>
          )}
          <button className="button button-primary" type="submit" disabled={busy}>
            {busy && <LoaderCircle aria-hidden="true" className="spinner-icon" />}
            {access ? text.accessSubmit : busy ? text.submitting : text.submit}
          </button>
          {message && (
            <p
              className={`form-feedback form-feedback-${message.kind}`}
              role={message.kind === "error" ? "alert" : "status"}
            >
              {message.text}
            </p>
          )}
        </form>
        <button
          className="admin-link-button"
          type="button"
          onClick={() => {
            setMode(access ? "login" : "access");
            setMessage(null);
          }}
        >
          {access ? text.backToLogin : text.accessLink}
        </button>
      </section>
    </AdminShell>
  );
}
