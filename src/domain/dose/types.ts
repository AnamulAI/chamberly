/**
 * Shared prescription data types.
 * No React or Supabase imports.
 */

import type { MealTiming } from './index';

export interface MedicineLine {
  id: string;
  name: string;
  doseShorthand: string;
  timing: MealTiming;
  days: number;
}

export interface PrescriptionData {
  patientName: string;
  token: number;
  date: string; // ISO date string
  complaint: string;
  diagnosis: string;
  medicines: MedicineLine[];
  advice: string;
  nextVisit: string;
}

export interface DoctorInfo {
  name: string;
  degrees: string[];
  bmdcNo: string;
  chamberName: string;
}
