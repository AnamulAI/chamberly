import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Stethoscope,
  CalendarDays,
  Users,
  LogIn,
  ArrowUpDown,
  Smartphone,
  MonitorPlay,
  Copy,
  Check,
  ArrowRight,
} from "lucide-react";
import { useI18n } from "../i18n";
import PageShell from "../components/ui/PageShell";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import StaffHeader from "../components/layout/StaffHeader";
import { useDemoLinks } from "../lib/demoLinks";

const DEMO_EMAIL = "demo.assistant@chamberly.example";
const DEMO_PASSWORD = "ChamberlyDemo-7Qk4x";

function CopyButton({ value }: { value: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // silent — select-all still works
    }
  }

  return (
    <button
      onClick={handleCopy}
      aria-label={copied ? "Copied" : `Copy ${value}`}
      className="p-1.5 rounded text-ink-400 hover:text-brand-600 hover:bg-brand-50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 shrink-0"
    >
      {copied ? (
        <Check size={16} strokeWidth={1.75} className="text-green-600" />
      ) : (
        <Copy size={16} strokeWidth={1.75} />
      )}
    </button>
  );
}

export default function DemoTourPage() {
  const { t, lang } = useI18n();
  const bn = lang === "bn";
  const navigate = useNavigate();

  // Direct links into the open demo session.
  const links = useDemoLinks();
  const bookTo = links.book;
  const queueTo = links.queue;
  const assistantTo = links.assistant;
  const smsTo = links.sms;
  const studioTo = links.studio;

  function handleSignInAsDemo() {
    const params = new URLSearchParams({
      email: DEMO_EMAIL,
      password: DEMO_PASSWORD,
      next: links.assistant,
    });
    navigate(`/login?${params.toString()}`);
  }

  const steps = [
    {
      num: 1,
      icon: <Stethoscope size={22} strokeWidth={1.75} />,
      title: t.tourStep1Title,
      desc: t.tourStep1Desc,
      to: "/",
      link: t.tourStep1Link,
    },
    {
      num: 2,
      icon: <CalendarDays size={22} strokeWidth={1.75} />,
      title: t.tourStep2Title,
      desc: t.tourStep2Desc,
      to: bookTo,
      link: t.tourStep2Link,
    },
    {
      num: 3,
      icon: <Users size={22} strokeWidth={1.75} />,
      title: t.tourStep3Title,
      desc: t.tourStep3Desc,
      to: queueTo,
      link: t.tourStep3Link,
    },
    {
      num: 4,
      icon: <LogIn size={22} strokeWidth={1.75} />,
      title: t.tourStep4Title,
      desc: t.tourStep4Desc,
      to: `/login?email=${encodeURIComponent(DEMO_EMAIL)}&next=${encodeURIComponent(assistantTo)}`,
      link: t.tourStep4Link,
    },
    {
      num: 5,
      icon: <ArrowUpDown size={22} strokeWidth={1.75} />,
      title: t.tourStep5Title,
      desc: t.tourStep5Desc,
      to: assistantTo,
      link: t.tourStep5Link,
    },
    {
      num: 6,
      icon: <Smartphone size={22} strokeWidth={1.75} />,
      title: t.tourStep6Title,
      desc: t.tourStep6Desc,
      to: smsTo,
      link: t.tourStep6Link,
    },
    {
      num: 7,
      icon: <MonitorPlay size={22} strokeWidth={1.75} />,
      title: t.tourStep7Title,
      desc: t.tourStep7Desc,
      to: studioTo,
      link: t.tourStep7Link,
    },
  ];

  return (
    <PageShell
      bare
      header={<StaffHeader variant="demo" />}
      footer={
        <footer className="border-t border-ink-100 bg-surface-card">
          <div className="max-w-content mx-auto px-4 py-3 text-center text-small text-ink-400">
            {bn
              ? "কাল্পনিক তথ্য দিয়ে ডেমো। SMS বার্তা সিমুলেটেড।"
              : "Demo with fictional data. SMS messages are simulated."}
          </div>
        </footer>
      }
      showLangToggle
    >
      {/* Demo banner */}
      <div className="bg-warn-50 border-b border-warn-200 px-4 py-2.5 text-center text-small text-warn-700 font-medium">
        {bn
          ? "কাল্পনিক তথ্য দিয়ে ডেমো। SMS বার্তা সিমুলেটেড।"
          : "Demo with fictional data. SMS messages are simulated."}
      </div>

      <div className="max-w-2xl mx-auto px-4 py-10 animate-fade-in">
        {/* Header */}
        <div className="text-center mb-10">
          <span className="inline-block text-small font-semibold text-brand-600 tracking-widest uppercase mb-3">
            {bn ? "বিচারক ট্যুর" : "Judge tour"}
          </span>
          <h1 className="text-h1 font-bold text-ink-900 mb-3">
            {t.tourTitle}
          </h1>
          <p className="text-body text-ink-500 max-w-sm mx-auto leading-relaxed">
            {t.tourSubtitle}
          </p>
        </div>

        {/* Step cards */}
        <div className="space-y-3 mb-10">
          {steps.map((step, i) => (
            <Card
              key={step.num}
              padding="md"
              className="animate-fade-in hover:shadow-md transition-shadow"
              style={{ animationDelay: `${i * 50}ms` } as React.CSSProperties}
            >
              <div className="flex items-start gap-4">
                {/* Step number + icon */}
                <div className="flex flex-col items-center gap-1 shrink-0 pt-0.5">
                  <span className="text-h2 font-bold text-brand-600 tabular leading-none w-7 text-center">
                    {step.num}
                  </span>
                  <span className="text-brand-400">{step.icon}</span>
                </div>

                {/* Text */}
                <div className="flex-1 min-w-0">
                  <h2 className="text-body font-semibold text-ink-900 mb-0.5">
                    {step.title}
                  </h2>
                  <p className="text-small text-ink-500 leading-relaxed mb-3">
                    {step.desc}
                  </p>
                  <Link
                    to={step.to}
                    className="inline-flex items-center gap-1.5 text-small font-semibold text-brand-600 hover:text-brand-800 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 rounded"
                  >
                    {step.link}
                    <ArrowRight size={14} strokeWidth={1.75} aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Demo credentials card */}
        <Card padding="md" className="mb-6">
          <h2 className="text-body font-bold text-ink-900 mb-4">
            {t.tourCredentialsTitle}
          </h2>

          <div className="space-y-3">
            {/* Email */}
            <div>
              <label className="block text-small font-semibold text-ink-700 mb-1">
                {bn ? "ইমেইল" : "Email"}
              </label>
              <div className="flex items-center gap-2 bg-ink-50 rounded-btn border border-ink-200 px-3 h-10">
                <span className="flex-1 text-small text-ink-800 font-mono tabular select-all truncate">
                  {DEMO_EMAIL}
                </span>
                <CopyButton value={DEMO_EMAIL} />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-small font-semibold text-ink-700 mb-1">
                {bn ? "পাসওয়ার্ড" : "Password"}
              </label>
              <div className="flex items-center gap-2 bg-ink-50 rounded-btn border border-ink-200 px-3 h-10">
                <span className="flex-1 text-small text-ink-800 font-mono tabular select-all">
                  {DEMO_PASSWORD}
                </span>
                <CopyButton value={DEMO_PASSWORD} />
              </div>
            </div>
          </div>

          <div className="mt-5">
            <Button
              variant="primary"
              size="md"
              className="w-full"
              onClick={handleSignInAsDemo}
            >
              {t.tourSignInBtn}
            </Button>
          </div>
        </Card>

        {/* Back to doctor page */}
        <div className="text-center">
          <Link
            to="/"
            className="text-small text-ink-400 hover:text-brand-600 underline underline-offset-2 transition-colors"
          >
            ← {bn ? "ডাক্তারের পাতায় যান" : "Doctor public page"}
          </Link>
        </div>
      </div>
    </PageShell>
  );
}
