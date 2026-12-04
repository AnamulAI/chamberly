/**
 * Prescription writing page.
 * Route: /assistant/:sessionId/rx/:appointmentId (staff-only, RequireAuth)
 *
 * - Loads appointment from the session's queue (no extra DB function needed).
 * - Form: complaint, diagnosis, medicine lines (name + dose shorthand +
 *   meal timing + days), advice, next visit.
 * - ENT template pre-fills common advice lines.
 * - Live Bengali dose preview via doseText.
 * - Print: opens browser print dialog; two layouts (full A5 / pad) driven by
 *   settings panel. Settings saved in localStorage.
 * - Nothing is stored in the database — session-only state.
 */

import { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import { useI18n } from '../../i18n';
import { toBengaliDigits } from '../../domain/format';
import { doseText } from '../../domain/dose';
import type { MealTiming } from '../../domain/dose';
import type { MedicineLine, PrescriptionData, DoctorInfo } from '../../domain/dose/types';
import {
  PrintLayout,
  loadPrintSettings,
  savePrintSettings,
} from '../../print/PrintLayout';
import type { PrintSettings } from '../../print/PrintLayout';
import StaffHeader from '../../components/layout/StaffHeader';
import Button from '../../components/ui/Button';
import JudgeTourButton from '../../components/layout/JudgeTourButton';
import type { AppointmentRow } from '../../lib/db/queue';

// ---------------------------------------------------------------------------
// Demo doctor info (write-once from the demo seed)
// ---------------------------------------------------------------------------

const DEMO_DOCTOR: DoctorInfo = {
  name: 'Dr. Farah Naz Islam',
  degrees: ['MBBS', 'DLO', 'MS (ENT)'],
  bmdcNo: 'A-12345',
  chamberName: 'Dhaka ENT & Allergy Centre',
};

// ---------------------------------------------------------------------------
// ENT template advice lines
// ---------------------------------------------------------------------------

const ENT_ADVICE_BN = [
  'নাক দিয়ে নিঃশ্বাস নেওয়ার চেষ্টা করুন।',
  'ঠান্ডা পানীয় ও ঠান্ডা খাবার পরিহার করুন।',
  'ধূমপান থেকে বিরত থাকুন।',
  'পর্যাপ্ত পানি পান করুন।',
  'নির্ধারিত সময়ে ওষুধ খান।',
].join('\n');

const ENT_ADVICE_EN = [
  'Try to breathe through your nose.',
  'Avoid cold drinks and cold food.',
  'Refrain from smoking.',
  'Drink plenty of water.',
  'Take medicines at the scheduled times.',
].join('\n');

// ---------------------------------------------------------------------------
// Helper: generate a unique id for medicine lines
// ---------------------------------------------------------------------------

let _lineCounter = 0;
function newLineId() {
  return `line-${++_lineCounter}-${Date.now()}`;
}

// ---------------------------------------------------------------------------
// DosePreview inline component
// ---------------------------------------------------------------------------

function DosePreview({
  shorthand,
  timing,
  days,
  t,
}: {
  shorthand: string;
  timing: MealTiming;
  days: number;
  t: ReturnType<typeof useI18n>['t'];
}) {
  if (!shorthand.trim()) return null;
  const r = doseText(shorthand, timing, days);
  if (r.ok) {
    return (
      <p className="text-small text-brand-700 mt-1 leading-snug" role="status">
        {r.text}
      </p>
    );
  }
  return (
    <p className="text-small text-warn-700 mt-1 leading-snug" role="alert">
      ⚠ {t.rxDoseUnrecognised}
    </p>
  );
}

// ---------------------------------------------------------------------------
// MedicineRow sub-component
// ---------------------------------------------------------------------------

function MedicineRow({
  line,
  index,
  onChange,
  onRemove,
  t,
}: {
  line: MedicineLine;
  index: number;
  onChange: (updated: MedicineLine) => void;
  onRemove: () => void;
  t: ReturnType<typeof useI18n>['t'];
}) {
  function set<K extends keyof MedicineLine>(key: K, val: MedicineLine[K]) {
    onChange({ ...line, [key]: val });
  }

  const inputClass =
    'w-full border border-ink-200 rounded-btn px-3 h-10 text-small text-ink-900 placeholder:text-ink-400 focus:outline-none focus:ring-2 focus:ring-brand-600 focus:border-transparent transition bg-white';

  return (
    <div className="bg-brand-50 border border-brand-100 rounded-card p-3 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="text-small font-semibold text-ink-700">
          {toBengaliDigits(String(index + 1))}.
        </span>
        <button
          type="button"
          onClick={onRemove}
          className="text-small text-red-500 hover:text-red-700 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 rounded px-1"
          aria-label={t.rxRemoveMedicine}
        >
          {t.rxRemoveMedicine}
        </button>
      </div>

      {/* Name */}
      <div>
        <label className="block text-small font-semibold text-ink-700 mb-1">
          {t.rxMedicineNameLabel}
        </label>
        <input
          type="text"
          value={line.name}
          onChange={(e) => set('name', e.target.value)}
          placeholder={t.rxMedicineNamePlaceholder}
          className={inputClass}
        />
      </div>

      {/* Dose shorthand + preview */}
      <div>
        <label className="block text-small font-semibold text-ink-700 mb-1">
          {t.rxDoseLabel}
        </label>
        <input
          type="text"
          value={line.doseShorthand}
          onChange={(e) => set('doseShorthand', e.target.value)}
          placeholder={t.rxDosePlaceholder}
          className={inputClass}
        />
        <DosePreview
          shorthand={line.doseShorthand}
          timing={line.timing}
          days={line.days}
          t={t}
        />
      </div>

      {/* Timing + Days */}
      <div className="flex gap-2 flex-wrap">
        <div className="flex-1 min-w-[140px]">
          <label className="block text-small font-semibold text-ink-700 mb-1">
            {t.rxMealTimingLabel}
          </label>
          <select
            value={line.timing}
            onChange={(e) => set('timing', e.target.value as MealTiming)}
            className={inputClass}
          >
            <option value="before">{t.rxMealBefore}</option>
            <option value="after">{t.rxMealAfter}</option>
            <option value="any">{t.rxMealAny}</option>
          </select>
        </div>

        <div className="w-24">
          <label className="block text-small font-semibold text-ink-700 mb-1">
            {t.rxDaysLabel}
          </label>
          <input
            type="number"
            min={1}
            max={365}
            value={line.days}
            onChange={(e) => set('days', Math.max(1, parseInt(e.target.value, 10) || 1))}
            className={inputClass}
          />
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// PrintSettingsPanel
// ---------------------------------------------------------------------------

function PrintSettingsPanel({
  settings,
  onChange,
  t,
}: {
  settings: PrintSettings;
  onChange: (s: PrintSettings) => void;
  t: ReturnType<typeof useI18n>['t'];
}) {
  function set<K extends keyof PrintSettings>(key: K, val: PrintSettings[K]) {
    const next = { ...settings, [key]: val };
    onChange(next);
    savePrintSettings(next);
  }

  const inputClass =
    'border border-ink-200 rounded-btn px-3 h-10 text-small text-ink-900 focus:outline-none focus:ring-2 focus:ring-brand-600 focus:border-transparent transition bg-white w-24';

  return (
    <div className="bg-warn-50 border border-warn-200 rounded-card p-4 space-y-3">
      <p className="text-small font-semibold text-ink-700">{t.rxPrintSettings}</p>

      {/* Layout mode */}
      <div>
        <label className="flex items-start gap-2 cursor-pointer">
          <input
            type="checkbox"
            checked={settings.padMode}
            onChange={(e) => set('padMode', e.target.checked)}
            className="mt-0.5 h-4 w-4 rounded border-ink-300 text-brand-600 focus:ring-brand-600"
          />
          <span className="text-small text-ink-800">{t.rxPadModeLabel}</span>
        </label>
        {settings.padMode && (
          <p className="text-small text-ink-500 mt-1 ml-6">{t.rxPadModeNote}</p>
        )}
      </div>

      {/* Offsets (pad mode only) */}
      {settings.padMode && (
        <div className="flex gap-3 flex-wrap">
          <div>
            <label className="block text-small font-semibold text-ink-700 mb-1">
              {t.rxTopOffsetLabel}
            </label>
            <input
              type="number"
              min={0}
              max={200}
              value={settings.topOffsetMm}
              onChange={(e) =>
                set('topOffsetMm', Math.max(0, parseInt(e.target.value, 10) || 0))
              }
              className={inputClass}
            />
          </div>
          <div>
            <label className="block text-small font-semibold text-ink-700 mb-1">
              {t.rxLeftOffsetLabel}
            </label>
            <input
              type="number"
              min={0}
              max={148}
              value={settings.leftOffsetMm}
              onChange={(e) =>
                set('leftOffsetMm', Math.max(0, parseInt(e.target.value, 10) || 0))
              }
              className={inputClass}
            />
          </div>
        </div>
      )}

      {/* Layout label */}
      <p className="text-small text-ink-500">
        {settings.padMode ? t.rxLayoutPad : t.rxLayoutFull}
      </p>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main Page
// ---------------------------------------------------------------------------

export default function PrescriptionPage() {
  const { sessionId, appointmentId } = useParams<{
    sessionId: string;
    appointmentId: string;
  }>();
  const { lang, t } = useI18n();
  const bn = lang === 'bn';

  // Appointment data
  const [appt, setAppt] = useState<AppointmentRow | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Form state
  const [complaint, setComplaint] = useState('');
  const [diagnosis, setDiagnosis] = useState('');
  const [medicines, setMedicines] = useState<MedicineLine[]>([]);
  const [advice, setAdvice] = useState('');
  const [nextVisit, setNextVisit] = useState('');

  // Settings
  const [printSettings, setPrintSettings] = useState<PrintSettings>(
    loadPrintSettings,
  );

  // Print layout visibility
  const printLayoutRef = useRef<HTMLDivElement>(null);

  // ---------------------------------------------------------------------------
  // Load appointment
  // ---------------------------------------------------------------------------

  useEffect(() => {
    if (!appointmentId) return;
    supabase
      .from('appointments')
      .select(
        'id, session_id, token, queue_order, patient_name, patient_phone, source, status, approaching_sent, created_at',
      )
      .eq('id', appointmentId)
      .maybeSingle()
      .then(({ data, error }) => {
        if (error) {
          setLoadError(error.message);
        } else if (!data) {
          setLoadError(t.rxNoAppointment);
        } else {
          setAppt(data as AppointmentRow);
        }
        setLoading(false);
      });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appointmentId]);

  // ---------------------------------------------------------------------------
  // Form helpers
  // ---------------------------------------------------------------------------

  function addMedicine() {
    setMedicines((prev) => [
      ...prev,
      { id: newLineId(), name: '', doseShorthand: '', timing: 'after', days: 7 },
    ]);
  }

  function updateMedicine(id: string, updated: MedicineLine) {
    setMedicines((prev) => prev.map((m) => (m.id === id ? updated : m)));
  }

  function removeMedicine(id: string) {
    setMedicines((prev) => prev.filter((m) => m.id !== id));
  }

  function applyEntTemplate() {
    setAdvice(bn ? ENT_ADVICE_BN : ENT_ADVICE_EN);
  }

  function clearTemplate() {
    setAdvice('');
  }

  // ---------------------------------------------------------------------------
  // Print
  // ---------------------------------------------------------------------------

  function handlePrint() {
    window.print();
  }

  // ---------------------------------------------------------------------------
  // Build prescription data for the layout
  // ---------------------------------------------------------------------------

  const today = new Date().toLocaleDateString('en-GB'); // DD/MM/YYYY

  const rxData: PrescriptionData = {
    patientName: appt?.patient_name ?? '',
    token: appt?.token ?? 0,
    date: today,
    complaint,
    diagnosis,
    medicines,
    advice,
    nextVisit,
  };

  // ---------------------------------------------------------------------------
  // Field classes
  // ---------------------------------------------------------------------------

  const fieldClass =
    'w-full border border-ink-200 rounded-btn px-3 py-2 text-small text-ink-900 placeholder:text-ink-400 focus:outline-none focus:ring-2 focus:ring-brand-600 focus:border-transparent transition bg-white';

  // ---------------------------------------------------------------------------
  // Render
  // ---------------------------------------------------------------------------

  return (
    <div className="min-h-screen bg-surface flex flex-col">
      <StaffHeader variant="staff" />

      <main className="flex-1 max-w-2xl mx-auto w-full px-3 py-4 animate-fade-in">
        {/* Back link */}
        <div className="mb-4">
          <Link
            to={`/assistant/${sessionId}`}
            className="inline-flex items-center gap-1.5 text-small font-medium text-ink-500 hover:text-brand-600 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 rounded py-0.5"
          >
            ← {t.rxBackToQueue}
          </Link>
        </div>

        {/* Page heading */}
        <h1 className="text-h1 font-bold text-ink-900 mb-5">{t.rxTitle}</h1>

        {/* Loading / error states */}
        {loading && (
          <p className="text-ink-400 text-small text-center py-10">
            {t.loadingQueue}
          </p>
        )}
        {loadError && (
          <div
            role="alert"
            className="bg-red-50 border border-red-200 text-red-700 rounded-card px-4 py-3 text-small mb-4"
          >
            {loadError}
          </div>
        )}

        {!loading && !loadError && appt && (
          <div className="space-y-5">
            {/* Patient info card */}
            <div className="bg-surface-card rounded-card border border-ink-100 shadow-card px-4 py-4">
              <div className="flex flex-wrap gap-4 text-small">
                <div>
                  <span className="text-ink-500 font-medium">{t.rxPatientLabel}: </span>
                  <span className="font-semibold text-ink-900">{appt.patient_name}</span>
                </div>
                <div>
                  <span className="text-ink-500 font-medium">{t.rxTokenLabel}: </span>
                  <span className="font-bold text-brand-600 tabular">
                    {bn
                      ? `#${toBengaliDigits(String(appt.token))}`
                      : `#${appt.token}`}
                  </span>
                </div>
                <div>
                  <span className="text-ink-500 font-medium">{t.rxDateLabel}: </span>
                  <span className="font-semibold text-ink-900">{today}</span>
                </div>
              </div>
            </div>

            {/* Complaint */}
            <div className="bg-surface-card rounded-card border border-ink-100 shadow-card px-4 py-4 space-y-4">
              <div>
                <label
                  htmlFor="rx-complaint"
                  className="block text-small font-semibold text-ink-700 mb-1.5"
                >
                  {t.rxComplaintLabel}
                </label>
                <textarea
                  id="rx-complaint"
                  rows={2}
                  value={complaint}
                  onChange={(e) => setComplaint(e.target.value)}
                  placeholder={t.rxComplaintPlaceholder}
                  className={fieldClass + ' resize-none'}
                />
              </div>

              <div>
                <label
                  htmlFor="rx-diagnosis"
                  className="block text-small font-semibold text-ink-700 mb-1.5"
                >
                  {t.rxDiagnosisLabel}
                </label>
                <input
                  id="rx-diagnosis"
                  type="text"
                  value={diagnosis}
                  onChange={(e) => setDiagnosis(e.target.value)}
                  placeholder={t.rxDiagnosisPlaceholder}
                  className={fieldClass}
                />
              </div>
            </div>

            {/* Medicines */}
            <div className="bg-surface-card rounded-card border border-ink-100 shadow-card px-4 py-4">
              <h2 className="text-h2 font-semibold text-ink-900 mb-3">
                {t.rxMedicinesLabel}
              </h2>
              <div className="space-y-3">
                {medicines.map((med, i) => (
                  <MedicineRow
                    key={med.id}
                    line={med}
                    index={i}
                    onChange={(updated) => updateMedicine(med.id, updated)}
                    onRemove={() => removeMedicine(med.id)}
                    t={t}
                  />
                ))}
              </div>
              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={addMedicine}
                className="mt-3"
              >
                {t.rxAddMedicine}
              </Button>
            </div>

            {/* Advice */}
            <div className="bg-surface-card rounded-card border border-ink-100 shadow-card px-4 py-4">
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="rx-advice"
                  className="text-small font-semibold text-ink-700"
                >
                  {t.rxAdviceLabel}
                </label>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={applyEntTemplate}
                    className="text-small text-brand-600 hover:text-brand-800 font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 rounded px-1"
                  >
                    {t.rxEntTemplate}
                  </button>
                  {advice && (
                    <button
                      type="button"
                      onClick={clearTemplate}
                      className="text-small text-ink-400 hover:text-red-500 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-600 rounded px-1"
                    >
                      {t.rxClearTemplate}
                    </button>
                  )}
                </div>
              </div>
              <textarea
                id="rx-advice"
                rows={4}
                value={advice}
                onChange={(e) => setAdvice(e.target.value)}
                placeholder={t.rxAdvicePlaceholder}
                className={fieldClass + ' resize-y'}
              />
            </div>

            {/* Next visit */}
            <div className="bg-surface-card rounded-card border border-ink-100 shadow-card px-4 py-4">
              <label
                htmlFor="rx-next-visit"
                className="block text-small font-semibold text-ink-700 mb-1.5"
              >
                {t.rxNextVisitLabel}
              </label>
              <input
                id="rx-next-visit"
                type="text"
                value={nextVisit}
                onChange={(e) => setNextVisit(e.target.value)}
                placeholder={t.rxNextVisitPlaceholder}
                className={fieldClass}
              />
            </div>

            {/* Print settings */}
            <PrintSettingsPanel
              settings={printSettings}
              onChange={setPrintSettings}
              t={t}
            />

            {/* Print button */}
            <div className="flex justify-end pb-6">
              <Button
                type="button"
                variant="primary"
                size="lg"
                onClick={handlePrint}
              >
                {t.rxPrintBtn}
              </Button>
            </div>
          </div>
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-ink-100 bg-surface-card">
        <div className="max-w-content mx-auto px-4 py-3 text-center text-small text-ink-400">
          Demo with fictional data. SMS messages are simulated.
        </div>
      </footer>

      <JudgeTourButton />

      {/* Print layout — rendered off-screen, activated by window.print() */}
      <div ref={printLayoutRef}>
        <PrintLayout
          rx={rxData}
          doctor={DEMO_DOCTOR}
          settings={printSettings}
        />
      </div>
    </div>
  );
}
