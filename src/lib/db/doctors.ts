/**
 * Typed data functions for doctors.
 * doctors and chambers are publicly readable (RLS: using true).
 */

import { supabase } from '../supabase';

// ---------------------------------------------------------------------------
// DoctorProfile – typed shape for the `profile` JSONB column on `doctors`.
// All fields use safe defaults when missing.
// ---------------------------------------------------------------------------

export interface ServiceItem {
  /** lucide-react icon name, e.g. "ear", "wind", "mic", "file-text", "stethoscope" */
  icon: string;
  bn: string;
  en: string;
}

export interface FaqItem {
  q: { bn: string; en: string };
  a: { bn: string; en: string };
}

export interface EducationItem {
  degree: string;
  /** Bilingual institute name from the profile jsonb */
  institute: { bn: string; en: string };
  year?: number | string;
}

export interface DoctorProfile {
  brand: {
    monogram: string;
    tagline: { bn: string; en: string };
  };
  title: { bn: string; en: string };
  about: { bn: string; en: string };
  education: EducationItem[];
  services: ServiceItem[];
  /** Bilingual languages string, e.g. { bn: "বাংলা, ইংরেজি", en: "Bangla, English" } */
  languages: { bn: string; en: string };
  faq: FaqItem[];
}

/** Returns a DoctorProfile with safe defaults for every field. */
export function parseDoctorProfile(raw: unknown): DoctorProfile {
  const p = (typeof raw === "object" && raw !== null ? raw : {}) as Record<string, unknown>;
  const brand = (typeof p.brand === "object" && p.brand !== null
    ? p.brand
    : {}) as Record<string, unknown>;
  const tagline =
    typeof brand.tagline === "object" && brand.tagline !== null
      ? (brand.tagline as Record<string, string>)
      : {};

  const titleRaw = (typeof p.title === "object" && p.title !== null
    ? p.title
    : {}) as Record<string, string>;

  const aboutRaw = (typeof p.about === "object" && p.about !== null
    ? p.about
    : {}) as Record<string, string>;

  return {
    brand: {
      monogram: typeof brand.monogram === "string" ? brand.monogram : "DR",
      tagline: {
        bn: tagline.bn ?? "",
        en: tagline.en ?? "",
      },
    },
    title: { bn: titleRaw.bn ?? "", en: titleRaw.en ?? "" },
    about: { bn: aboutRaw.bn ?? "", en: aboutRaw.en ?? "" },
    education: Array.isArray(p.education) ? (p.education as EducationItem[]) : [],
    services: Array.isArray(p.services) ? (p.services as ServiceItem[]) : [],
    languages: (typeof p.languages === "object" && p.languages !== null && !Array.isArray(p.languages))
      ? (p.languages as { bn: string; en: string })
      : { bn: "", en: "" },
    faq: Array.isArray(p.faq) ? (p.faq as FaqItem[]) : [],
  };
}

// ---------------------------------------------------------------------------
// Row shapes
// ---------------------------------------------------------------------------

export interface Doctor {
  id: string;
  slug: string;
  name_bn: string;
  name_en: string;
  title: string | null;
  bmdc_no: string | null;
  bio: string | null;
  degrees: string[];
  expertise: string[];
  experience_years: number | null;
  photo_url: string | null;
  assistant_phone: string | null;
  /** Parsed profile jsonb – always present, fields fall back to safe defaults */
  profile: DoctorProfile;
}

export interface Chamber {
  id: string;
  doctor_id: string;
  name: string;
  address: string;
  room: string | null;
  phone: string | null;
  new_fee: number;
  followup_fee: number;
  followup_days: number;
  report_fee: number | null;
  daily_cap: number;
  avg_minutes: number;
}

export interface ChamberSchedule {
  id: string;
  chamber_id: string;
  weekday: number;
  start_time: string;
  end_time: string;
}

// ---------------------------------------------------------------------------
// 1. getDoctorBySlug
// ---------------------------------------------------------------------------

export async function getDoctorBySlug(slug: string): Promise<Doctor | null> {
  const { data, error } = await supabase
    .from('doctors')
    .select(
      'id, slug, name_bn, name_en, title, bmdc_no, bio, degrees, expertise, experience_years, photo_url, assistant_phone, profile',
    )
    .eq('slug', slug)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) return null;

  return {
    id: data.id as string,
    slug: data.slug as string,
    name_bn: data.name_bn as string,
    name_en: data.name_en as string,
    title: (data.title as string | null) ?? null,
    bmdc_no: (data.bmdc_no as string | null) ?? null,
    bio: (data.bio as string | null) ?? null,
    degrees: (data.degrees as string[]) ?? [],
    expertise: (data.expertise as string[]) ?? [],
    experience_years: (data.experience_years as number | null) ?? null,
    photo_url: (data.photo_url as string | null) ?? null,
    assistant_phone: (data.assistant_phone as string | null) ?? null,
    profile: parseDoctorProfile(data.profile),
  };
}

// ---------------------------------------------------------------------------
// 1b. getChamberById
// ---------------------------------------------------------------------------

export async function getChamberById(chamberId: string): Promise<Chamber | null> {
  const { data, error } = await supabase
    .from('chambers')
    .select(
      'id, doctor_id, name, address, room, phone, new_fee, followup_fee, followup_days, report_fee, daily_cap, avg_minutes',
    )
    .eq('id', chamberId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) return null;

  return {
    id: data.id as string,
    doctor_id: data.doctor_id as string,
    name: data.name as string,
    address: data.address as string,
    room: (data.room as string | null) ?? null,
    phone: (data.phone as string | null) ?? null,
    new_fee: data.new_fee as number,
    followup_fee: data.followup_fee as number,
    followup_days: data.followup_days as number,
    report_fee: (data.report_fee as number | null) ?? null,
    daily_cap: data.daily_cap as number,
    avg_minutes: data.avg_minutes as number,
  };
}

// ---------------------------------------------------------------------------
// 2. getChambersByDoctor
// ---------------------------------------------------------------------------

export async function getChambersByDoctor(doctorId: string): Promise<Chamber[]> {
  const { data, error } = await supabase
    .from('chambers')
    .select(
      'id, doctor_id, name, address, room, phone, new_fee, followup_fee, followup_days, report_fee, daily_cap, avg_minutes',
    )
    .eq('doctor_id', doctorId)
    .order('name', { ascending: true });

  if (error) throw new Error(error.message);

  return (data ?? []).map((row) => ({
    id: row.id as string,
    doctor_id: row.doctor_id as string,
    name: row.name as string,
    address: row.address as string,
    room: (row.room as string | null) ?? null,
    phone: (row.phone as string | null) ?? null,
    new_fee: row.new_fee as number,
    followup_fee: row.followup_fee as number,
    followup_days: row.followup_days as number,
    report_fee: (row.report_fee as number | null) ?? null,
    daily_cap: row.daily_cap as number,
    avg_minutes: row.avg_minutes as number,
  }));
}

// ---------------------------------------------------------------------------
// 3. getSchedulesByChamberId
// ---------------------------------------------------------------------------

export async function getSchedulesByChamberId(
  chamberId: string,
): Promise<ChamberSchedule[]> {
  const { data, error } = await supabase
    .from('chamber_schedules')
    .select('id, chamber_id, weekday, start_time, end_time')
    .eq('chamber_id', chamberId)
    .order('weekday', { ascending: true });

  if (error) throw new Error(error.message);

  return (data ?? []).map((row) => ({
    id: row.id as string,
    chamber_id: row.chamber_id as string,
    weekday: row.weekday as number,
    start_time: row.start_time as string,
    end_time: row.end_time as string,
  }));
}
