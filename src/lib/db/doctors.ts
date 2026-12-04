/**
 * Typed data functions for doctors.
 * doctors and chambers are publicly readable (RLS: using true).
 */

import { supabase } from '../supabase';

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
      'id, slug, name_bn, name_en, title, bmdc_no, bio, degrees, expertise, experience_years, photo_url, assistant_phone',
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
