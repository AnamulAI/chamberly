import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { signIn } from "../lib/auth";
import { useI18n } from "../i18n";
import PageShell from "../components/ui/PageShell";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import StaffHeader from "../components/layout/StaffHeader";
import PageHeader from "../components/layout/PageHeader";

export default function LoginPage() {
  const navigate = useNavigate();
  const { lang, t } = useI18n();
  const bn = lang === "bn";
  const nextPath =
    new URLSearchParams(window.location.search).get("next") ?? "/assistant";

  const searchParams = new URLSearchParams(window.location.search);
  const [email, setEmail] = useState(searchParams.get("email") ?? "");
  const [password, setPassword] = useState(searchParams.get("password") ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      await signIn(email.trim(), password);
      navigate(nextPath, { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign-in failed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <PageShell
      bare
      header={<StaffHeader variant="staff" />}
      footer={
        <footer className="border-t border-ink-100 bg-surface-card">
          <div className="max-w-content mx-auto px-4 py-3 text-center text-small text-ink-400">
            {bn
              ? "কাল্পনিক তথ্য দিয়ে ডেমো। SMS বার্তা সিমুলেটেড।"
              : "Demo with fictional data. SMS messages are simulated."}
          </div>
        </footer>
      }
    >
      <PageHeader
        backTo="/"
        backLabel={bn ? "মূল পাতায় ফিরুন" : "Back to home"}
        title={t.loginTitle}
        subtitle={bn ? "Chamberly স্টাফ পোর্টাল" : "Chamberly staff portal"}
        crumbs={[
          { label: bn ? "মূল পাতা" : "Home", to: "/" },
          { label: bn ? "লগইন" : "Sign in" },
        ]}
      />

      <div className="max-w-sm mx-auto px-4 py-10 animate-fade-in">
        <Card padding="lg">
          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <div>
              <label
                htmlFor="login-email"
                className="block text-small font-semibold text-ink-700 mb-1.5"
              >
                {t.loginEmailLabel}
              </label>
              <input
                id="login-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border border-ink-200 rounded-btn px-3 h-11 text-body text-ink-900 placeholder:text-ink-400 focus:outline-none focus:ring-2 focus:ring-brand-600 focus:border-transparent transition"
              />
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-small font-semibold text-ink-700 mb-1.5"
              >
                {t.loginPasswordLabel}
              </label>
              <input
                id="login-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border border-ink-200 rounded-btn px-3 h-11 text-body text-ink-900 placeholder:text-ink-400 focus:outline-none focus:ring-2 focus:ring-brand-600 focus:border-transparent transition"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="bg-red-50 border border-red-200 text-red-700 rounded-btn px-4 py-3 text-small"
              >
                {error}
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              loading={submitting}
              className="w-full"
            >
              {submitting ? t.loginSubmitting : t.loginSubmit}
            </Button>
          </form>

          <p className="text-small text-ink-400 mt-6 text-center">
            {t.loginDemoNote}
          </p>
        </Card>
      </div>
    </PageShell>
  );
}
