import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { listOpenSessions } from "../lib/db/sessions";
import { useI18n } from "../i18n";
import PageShell from "../components/ui/PageShell";
import Card from "../components/ui/Card";
import Badge from "../components/ui/Badge";
import Button from "../components/ui/Button";
import type { SessionWithChamber } from "../lib/db/sessions";

function formatTime(time: string): string {
  return time.slice(0, 5);
}

export default function HomePage() {
  const { t } = useI18n();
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

  return (
    <PageShell showLangToggle>
      {/* Demo banner */}
      <div className="bg-warn-50 border-b border-warn-200 px-4 py-2.5 text-center text-small text-warn-700 font-medium">
        Demo with fictional data. SMS messages are simulated.
      </div>

      <div className="max-w-2xl mx-auto px-4 py-10">
        {/* Header */}
        <div className="text-center mb-10 animate-fade-in">
          <h1 className="text-hero font-bold text-ink-900 tracking-tight mb-3">
            Chamberly
          </h1>
          <p className="text-body text-ink-500 max-w-sm mx-auto leading-relaxed">
            {t.demoHubSubtitle}
          </p>
        </div>

        {loading ? (
          <div className="space-y-4 animate-pulse">
            <div className="bg-surface-card rounded-card border border-ink-100 h-48" />
            <div className="bg-surface-card rounded-card border border-ink-100 h-48" />
          </div>
        ) : error ? (
          <div
            role="alert"
            className="bg-red-50 border border-red-200 text-red-700 rounded-card px-5 py-4 text-small text-center"
          >
            {error}
          </div>
        ) : sessions.length === 0 ? (
          <Card padding="lg" className="text-center animate-fade-in">
            <p className="text-body font-semibold text-ink-600 mb-2">
              {t.demoNoSessions}
            </p>
            <p className="text-small text-ink-400">{t.demoNoSessionsBody}</p>
          </Card>
        ) : (
          <div className="space-y-4">
            {sessions.map((session, i) => (
              <Card
                key={session.id}
                padding="md"
                className="animate-fade-in"
                style={{ animationDelay: `${i * 60}ms` } as React.CSSProperties}
              >
                <div className="flex items-start justify-between mb-5">
                  <div>
                    <h2 className="text-h2 font-bold text-ink-900">
                      {session.chamber_name}
                    </h2>
                    <p className="text-small text-ink-400 mt-1">
                      {session.session_date} · {t.demoStarts}{" "}
                      {formatTime(session.start_time)}
                    </p>
                  </div>
                  <Badge variant="success" className="mt-0.5 shrink-0">
                    {t.demoSessionOpen}
                  </Badge>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <Link to={`/book/${session.chamber_id}`} className="contents">
                    <Button variant="primary" size="md" className="w-full">
                      {t.demoBookSlot}
                    </Button>
                  </Link>

                  <Link to={`/q/${session.id}`} className="contents">
                    <Button variant="secondary" size="md" className="w-full">
                      {t.demoLiveQueue}
                    </Button>
                  </Link>

                  <Link to={`/assistant/${session.id}`} className="contents">
                    <Button variant="ghost" size="md" className="w-full">
                      {t.demoStaffLogin}
                    </Button>
                  </Link>

                  <Link to={`/demo/sms/${session.id}`} className="contents">
                    <Button variant="ghost" size="md" className="w-full">
                      {t.demoDemoPhone}
                    </Button>
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* Doctor page link */}
        <div className="mt-8 text-center animate-fade-in" style={{ animationDelay: "200ms" }}>
          <Link
            to="/"
            className="text-small text-ink-400 hover:text-brand-600 underline underline-offset-2 transition-colors"
          >
            ← Doctor public page
          </Link>
        </div>
      </div>
    </PageShell>
  );
}
