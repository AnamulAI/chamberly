import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CalendarDays } from "lucide-react";
import { listOpenSessions, listScheduledSessions, openSession } from "../../lib/db/sessions";
import { signOut } from "../../lib/auth";
import { useSession } from "../../lib/auth";
import { useI18n } from "../../i18n";
import PageShell from "../../components/ui/PageShell";
import Card from "../../components/ui/Card";
import Badge from "../../components/ui/Badge";
import Button from "../../components/ui/Button";
import StaffHeader from "../../components/layout/StaffHeader";
import type { SessionWithChamber } from "../../lib/db/sessions";

function formatTime(time: string): string {
  return time.slice(0, 5);
}

/**
 * /assistant – lists open sessions and upcoming scheduled sessions
 * the signed-in staff member can manage.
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

  const [openSessions, setOpenSessions] = useState<SessionWithChamber[]>([]);
  const [scheduledSessions, setScheduledSessions] = useState<SessionWithChamber[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Per-session open state
  const [openingId, setOpeningId] = useState<string | null>(null);
  const [openConfirmId, setOpenConfirmId] = useState<string | null>(null);
  const [openError, setOpenError] = useState<string | null>(null);
  const [openSuccessId, setOpenSuccessId] = useState<string | null>(null);

  async function loadSessions() {
    try {
      const [open, scheduled] = await Promise.all([
        listOpenSessions(),
        listScheduledSessions(),
      ]);
      setOpenSessions(open);
      setScheduledSessions(scheduled);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load sessions.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadSessions();
  }, []);

  async function handleOpenSession(sessionId: string) {
    setOpeningId(sessionId);
    setOpenError(null);
    setOpenConfirmId(null);
    try {
      await openSession(sessionId);
      setOpenSuccessId(sessionId);
      // Reload the lists to reflect the status change
      await loadSessions();
    } catch (err) {
      setOpenError(err instanceof Error ? err.message : "Failed to open session.");
    } finally {
      setOpeningId(null);
    }
  }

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
        <StaffHeader
          variant="staff"
          right={
            <button
              onClick={handleSignOut}
              className="text-small text-ink-500 hover:text-ink-700 border border-ink-200 rounded-btn px-3 h-8 min-h-[32px] transition-colors bg-surface-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 shrink-0"
            >
              {t.assistantSignOut}
            </button>
          }
        />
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
            {bn ? "সেশন তালিকা" : "Sessions"}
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
        ) : (
          <>
            {/* ── Open sessions ── */}
            {openSessions.length > 0 && (
              <section className="mb-8">
                <h2 className="text-h2 font-bold text-ink-900 mb-4">
                  {bn ? "খোলা সেশন" : "Open sessions"}
                </h2>
                <div className="space-y-4">
                  {openSessions.map((sess, i) => (
                    <Card
                      key={sess.id}
                      padding="md"
                      className="animate-fade-in"
                      style={{ animationDelay: `${i * 60}ms` } as React.CSSProperties}
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h3 className="text-h2 font-bold text-ink-900">
                            {sess.chamber_name}
                          </h3>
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
              </section>
            )}

            {/* ── Scheduled sessions ── */}
            {scheduledSessions.length > 0 && (
              <section>
                <h2 className="text-h2 font-bold text-ink-900 mb-4">
                  {t.assistantUpcomingSessions}
                </h2>
                <div className="space-y-4">
                  {scheduledSessions.map((sess, i) => {
                    const isOpening = openingId === sess.id;
                    const isConfirming = openConfirmId === sess.id;
                    const justOpened = openSuccessId === sess.id;

                    return (
                      <Card
                        key={sess.id}
                        padding="md"
                        className="animate-fade-in"
                        style={{ animationDelay: `${i * 60}ms` } as React.CSSProperties}
                      >
                        <div className="flex items-start justify-between mb-4">
                          <div>
                            <h3 className="text-h2 font-bold text-ink-900">
                              {sess.chamber_name}
                            </h3>
                            <p className="text-small text-ink-400 mt-0.5 flex items-center gap-1.5">
                              <CalendarDays size={13} strokeWidth={1.75} className="shrink-0" aria-hidden="true" />
                              {sess.session_date} · {formatTime(sess.start_time)}
                            </p>
                          </div>
                          <Badge
                            variant="brand"
                            className="mt-0.5 shrink-0"
                          >
                            {bn ? "নির্ধারিত" : "Scheduled"}
                          </Badge>
                        </div>

                        {/* Success notice */}
                        {justOpened && (
                          <p className="text-small text-green-700 mb-3" role="status">
                            {t.assistantOpenSuccess}
                          </p>
                        )}

                        {/* Error notice */}
                        {openError && openConfirmId === null && openingId === null && (
                          <p className="text-small text-red-600 mb-3" role="alert">
                            {openError}
                          </p>
                        )}

                        {/* Confirm inline */}
                        {isConfirming ? (
                          <div className="bg-warn-50 border border-warn-200 rounded-btn px-3 py-3 mb-3">
                            <p className="text-small text-ink-700 mb-3">
                              {t.assistantOpenSessionConfirm}
                            </p>
                            <div className="flex gap-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => setOpenConfirmId(null)}
                              >
                                {t.assistantMoveCancelBtn}
                              </Button>
                              <Button
                                variant="primary"
                                size="sm"
                                loading={isOpening}
                                onClick={() => void handleOpenSession(sess.id)}
                              >
                                {isOpening ? t.assistantOpening : t.assistantOpenSession}
                              </Button>
                            </div>
                          </div>
                        ) : (
                          <Button
                            variant="secondary"
                            size="sm"
                            onClick={() => setOpenConfirmId(sess.id)}
                          >
                            {t.assistantOpenSession}
                          </Button>
                        )}
                      </Card>
                    );
                  })}
                </div>
              </section>
            )}

            {/* Empty state — no sessions at all */}
            {openSessions.length === 0 && scheduledSessions.length === 0 && (
              <Card padding="lg" className="text-center">
                <p className="text-body font-semibold text-ink-600 mb-2">
                  {bn ? "কোনো সেশন নেই।" : "No sessions right now."}
                </p>
                <p className="text-small text-ink-400">
                  {bn
                    ? "সেশন শুরু হলে বা নির্ধারিত থাকলে এখানে দেখাবে।"
                    : "Sessions will appear here when the chamber is open or scheduled."}
                </p>
              </Card>
            )}
          </>
        )}
      </div>
    </PageShell>
  );
}
