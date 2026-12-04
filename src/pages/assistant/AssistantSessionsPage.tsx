import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { listOpenSessions } from "../../lib/db/sessions";
import { signOut } from "../../lib/auth";
import { useSession } from "../../lib/auth";
import { useI18n } from "../../i18n";
import PageShell from "../../components/ui/PageShell";
import Card from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import type { SessionWithChamber } from "../../lib/db/sessions";

function formatTime(time: string): string {
  return time.slice(0, 5);
}

/**
 * /assistant – lists open sessions the signed-in staff member can manage.
 * Post-login, RequireAuth redirects here via ?next=/assistant.
 */
export default function AssistantSessionsPage() {
  const { t, lang } = useI18n();
  const bn = lang === "bn";
  const navigate = useNavigate();
  const session = useSession();
  const userEmail =
    session.status === "signed_in"
      ? session.session.user?.email ?? ""
      : "";

  const [sessions, setSessions] = useState<SessionWithChamber[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    listOpenSessions()
      .then(setSessions)
      .catch((err) =>
        setError(err instanceof Error ? err.message : "Failed to load sessions."),
      )
      .finally(() => setLoading(false));
  }, []);

  async function handleSignOut() {
    try {
      await signOut();
      navigate("/login");
    } catch {
      // ignore
    }
  }

  return (
    <PageShell
      bare
      header={
        <header className="sticky top-0 z-30 bg-surface-card/90 backdrop-blur-sm border-b border-ink-100">
          <div className="max-w-2xl mx-auto px-3 h-12 flex items-center justify-between gap-2">
            {/* Brand */}
            <span className="text-body font-bold text-brand-600 tracking-tight shrink-0">
              Chamberly
            </span>

            {/* Quick links — hidden on xs, shown from sm */}
            <nav
              aria-label={bn ? "সহকারী নেভিগেশন" : "Assistant navigation"}
              className="hidden sm:flex items-center gap-1 text-small"
            >
              <Link
                to="/q"
                className="px-2 py-1 rounded text-ink-600 hover:text-brand-700 hover:bg-brand-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
              >
                {bn ? "লাইভ কিউ" : "Public queue"}
              </Link>
              <Link
                to="/demo"
                className="px-2 py-1 rounded text-ink-600 hover:text-brand-700 hover:bg-brand-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
              >
                {bn ? "ডেমো ফোন" : "Demo phone"}
              </Link>
              <Link
                to="/demo/studio"
                className="px-2 py-1 rounded text-ink-600 hover:text-brand-700 hover:bg-brand-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
              >
                {bn ? "ডেমো স্টুডিও" : "Demo studio"}
              </Link>
              <Link
                to="/demo"
                className="px-2 py-1 rounded text-ink-600 hover:text-brand-700 hover:bg-brand-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600"
              >
                {bn ? "বিচারক ট্যুর" : "Judge tour"}
              </Link>
            </nav>

            {/* Sign out */}
            <button
              onClick={handleSignOut}
              className="text-small text-ink-500 hover:text-ink-700 border border-ink-200 rounded-btn px-3 h-8 min-h-[32px] transition-colors bg-surface-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 shrink-0"
            >
              {t.assistantSignOut}
            </button>
          </div>
        </header>
      }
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
      <div className="max-w-2xl mx-auto px-4 py-8 animate-fade-in">
        {/* Page heading */}
        <div className="mb-6">
          <h1 className="text-h1 font-bold text-ink-900">
            {bn ? "সেশন তালিকা" : "Open sessions"}
          </h1>
          {userEmail && (
            <p className="text-small text-ink-400 mt-1">{userEmail}</p>
          )}
        </div>

        {loading ? (
          <div className="space-y-4 animate-pulse">
            <div className="bg-surface-card rounded-card border border-ink-100 h-32" />
            <div className="bg-surface-card rounded-card border border-ink-100 h-32" />
          </div>
        ) : error ? (
          <div
            role="alert"
            className="bg-red-50 border border-red-200 text-red-700 rounded-card px-5 py-4 text-small"
          >
            {error}
          </div>
        ) : sessions.length === 0 ? (
          <Card padding="lg" className="text-center">
            <p className="text-body font-semibold text-ink-600 mb-2">
              {bn ? "কোনো সেশন খোলা নেই।" : "No open sessions right now."}
            </p>
            <p className="text-small text-ink-400">
              {bn
                ? "সেশন শুরু হলে এখানে দেখাবে।"
                : "Sessions will appear here when the chamber is open."}
            </p>
          </Card>
        ) : (
          <div className="space-y-4">
            {sessions.map((sess, i) => (
              <Card
                key={sess.id}
                padding="md"
                className="animate-fade-in"
                style={{ animationDelay: `${i * 60}ms` } as React.CSSProperties}
              >
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h2 className="text-h2 font-bold text-ink-900">
                      {sess.chamber_name}
                    </h2>
                    <p className="text-small text-ink-400 mt-0.5">
                      {sess.session_date} · {formatTime(sess.start_time)}
                    </p>
                  </div>
                  <Badge variant="success" className="mt-0.5 shrink-0">
                    {bn ? "খোলা" : "Open"}
                  </Badge>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Link to={`/assistant/${sess.id}`} className="contents">
                    <Button variant="primary" size="sm">
                      {bn ? "কিউ পরিচালনা করুন" : "Manage queue"}
                    </Button>
                  </Link>
                  <Link to={`/q/${sess.id}`} className="contents">
                    <Button variant="ghost" size="sm">
                      {bn ? "লাইভ কিউ" : "Public queue"}
                    </Button>
                  </Link>
                  <Link to={`/demo/sms/${sess.id}`} className="contents">
                    <Button variant="ghost" size="sm">
                      {bn ? "ডেমো ফোন" : "Demo phone"}
                    </Button>
                  </Link>
                  <Link to={`/demo/studio/${sess.id}`} className="contents">
                    <Button variant="ghost" size="sm">
                      {bn ? "ডেমো স্টুডিও" : "Demo studio"}
                    </Button>
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </PageShell>
  );
}
