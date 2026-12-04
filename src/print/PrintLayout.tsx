/**
 * Print layouts for prescriptions.
 *
 * Two modes:
 * - Full A5: doctor header + patient info + body
 * - Pre-printed pad: patient info + body only, with adjustable top/left offsets
 *
 * The layout is rendered off-screen in the DOM. Calling window.print() while
 * it is mounted lets the browser's @media print styles take over.
 *
 * Every printout shows "Chamberly demo · fictional data" in a footer.
 */

import type { PrescriptionData, DoctorInfo } from '../domain/dose/types';
import { doseText } from '../domain/dose';
import { toBengaliDigits } from '../domain/format';
import type { MealTiming } from '../domain/dose';

// ---------------------------------------------------------------------------
// Settings saved in localStorage
// ---------------------------------------------------------------------------

const STORAGE_KEY = 'chamberly_rx_print';

export interface PrintSettings {
  padMode: boolean;
  topOffsetMm: number;
  leftOffsetMm: number;
}

const DEFAULT_SETTINGS: PrintSettings = {
  padMode: false,
  topOffsetMm: 40,
  leftOffsetMm: 10,
};

export function loadPrintSettings(): PrintSettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<PrintSettings>;
    return {
      padMode: typeof parsed.padMode === 'boolean' ? parsed.padMode : DEFAULT_SETTINGS.padMode,
      topOffsetMm:
        typeof parsed.topOffsetMm === 'number'
          ? parsed.topOffsetMm
          : DEFAULT_SETTINGS.topOffsetMm,
      leftOffsetMm:
        typeof parsed.leftOffsetMm === 'number'
          ? parsed.leftOffsetMm
          : DEFAULT_SETTINGS.leftOffsetMm,
    };
  } catch {
    return { ...DEFAULT_SETTINGS };
  }
}

export function savePrintSettings(s: PrintSettings): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
  } catch {
    // ignore — storage may be unavailable
  }
}

// ---------------------------------------------------------------------------
// Helper: render a medicine line's dose text
// ---------------------------------------------------------------------------

function renderDoseLine(
  name: string,
  shorthand: string,
  timing: MealTiming,
  days: number,
): string {
  const r = doseText(shorthand, timing, days);
  if (r.ok) return r.text;
  return shorthand; // show original if unrecognised
}

// ---------------------------------------------------------------------------
// PrintLayout component
// ---------------------------------------------------------------------------

interface PrintLayoutProps {
  rx: PrescriptionData;
  doctor: DoctorInfo;
  settings: PrintSettings;
}

/**
 * Renders an invisible (screen: sr-only) element with @media print styles.
 * When window.print() is called this becomes the visible page content.
 */
export function PrintLayout({ rx, doctor, settings }: PrintLayoutProps) {
  const { padMode, topOffsetMm, leftOffsetMm } = settings;

  const bodyStyles: React.CSSProperties = padMode
    ? {
        position: 'absolute',
        top: `${topOffsetMm}mm`,
        left: `${leftOffsetMm}mm`,
        right: '10mm',
      }
    : {};

  return (
    <div
      id="chamberly-print-root"
      aria-hidden="true"
      style={{ position: 'absolute', left: '-9999px', top: 0, width: '148mm' }}
    >
      <style>{`
        @page {
          size: A5 portrait;
          margin: 0;
        }
        @media print {
          body > *:not(#chamberly-print-root) {
            display: none !important;
          }
          #chamberly-print-root {
            position: static !important;
            left: auto !important;
            top: auto !important;
            width: 100% !important;
          }
          .rx-screen-only {
            display: none !important;
          }
        }
      `}</style>

      <div
        className="rx-print-page"
        style={{
          width: '148mm',
          minHeight: '210mm',
          fontFamily: '"Hind Siliguri", "Noto Sans Bengali", sans-serif',
          fontSize: '11pt',
          color: '#0f172a',
          position: 'relative',
          backgroundColor: '#ffffff',
          padding: padMode ? '0' : '10mm',
          boxSizing: 'border-box',
        }}
      >
        {/* Full A5 header — hidden in pad mode */}
        {!padMode && (
          <div
            style={{
              borderBottom: '2px solid #0F766E',
              paddingBottom: '4mm',
              marginBottom: '4mm',
            }}
          >
            <div style={{ fontWeight: 700, fontSize: '14pt' }}>{doctor.name}</div>
            <div style={{ fontSize: '10pt', color: '#475569' }}>
              {doctor.degrees.join(', ')}
            </div>
            <div style={{ fontSize: '9pt', color: '#64748B', marginTop: '1mm' }}>
              BMDC: {doctor.bmdcNo} &nbsp;·&nbsp; {doctor.chamberName}
            </div>
          </div>
        )}

        {/* Body (positioned in pad mode, normal flow in full A5) */}
        <div style={bodyStyles}>
          {/* Patient row */}
          <div
            style={{
              display: 'flex',
              gap: '8mm',
              marginBottom: '3mm',
              fontSize: '10pt',
            }}
          >
            <div>
              <span style={{ color: '#64748B' }}>Name: </span>
              <strong>{rx.patientName}</strong>
            </div>
            <div>
              <span style={{ color: '#64748B' }}>Token: </span>
              <strong>{toBengaliDigits(String(rx.token))}</strong>
            </div>
            <div>
              <span style={{ color: '#64748B' }}>Date: </span>
              <strong>{rx.date}</strong>
            </div>
          </div>

          {/* Complaint + Diagnosis */}
          {rx.complaint && (
            <div style={{ marginBottom: '2mm', fontSize: '10pt' }}>
              <span style={{ color: '#64748B' }}>C/C: </span>
              {rx.complaint}
            </div>
          )}
          {rx.diagnosis && (
            <div style={{ marginBottom: '3mm', fontSize: '10pt' }}>
              <span style={{ color: '#64748B' }}>Dx: </span>
              {rx.diagnosis}
            </div>
          )}

          {/* Medicines */}
          {rx.medicines.length > 0 && (
            <div style={{ marginBottom: '3mm' }}>
              <div
                style={{
                  fontWeight: 600,
                  fontSize: '10pt',
                  color: '#0F766E',
                  marginBottom: '1.5mm',
                  borderTop: '1px solid #e2e8f0',
                  paddingTop: '2mm',
                }}
              >
                Rx
              </div>
              <ol style={{ margin: 0, paddingLeft: '5mm' }}>
                {rx.medicines.map((med, i) => (
                  <li key={med.id} style={{ marginBottom: '2mm', fontSize: '10.5pt' }}>
                    <strong>{i + 1}. {med.name}</strong>
                    {med.doseShorthand && (
                      <div style={{ marginLeft: '4mm', fontSize: '10pt', color: '#334155' }}>
                        {renderDoseLine(med.name, med.doseShorthand, med.timing, med.days)}
                      </div>
                    )}
                  </li>
                ))}
              </ol>
            </div>
          )}

          {/* Advice */}
          {rx.advice && (
            <div
              style={{
                borderTop: '1px solid #e2e8f0',
                paddingTop: '2mm',
                marginBottom: '2mm',
                fontSize: '10pt',
              }}
            >
              <div style={{ color: '#64748B', marginBottom: '1mm' }}>Advice:</div>
              <div style={{ whiteSpace: 'pre-wrap' }}>{rx.advice}</div>
            </div>
          )}

          {/* Next visit */}
          {rx.nextVisit && (
            <div style={{ fontSize: '10pt', marginTop: '2mm' }}>
              <span style={{ color: '#64748B' }}>Next visit: </span>
              {rx.nextVisit}
            </div>
          )}

          {/* Doctor info on pad (always shown so every printout has name + reg) */}
          {padMode && (
            <div
              style={{
                marginTop: '6mm',
                borderTop: '1px solid #e2e8f0',
                paddingTop: '2mm',
                fontSize: '9pt',
                color: '#64748B',
              }}
            >
              {doctor.name} · BMDC: {doctor.bmdcNo}
            </div>
          )}
        </div>

        {/* Footer — always shown */}
        <div
          style={{
            position: 'absolute',
            bottom: '4mm',
            left: '10mm',
            right: '10mm',
            fontSize: '8pt',
            color: '#94A3B8',
            borderTop: '1px solid #f1f5f9',
            paddingTop: '2mm',
            textAlign: 'center',
          }}
        >
          Chamberly demo · fictional data
        </div>
      </div>
    </div>
  );
}
