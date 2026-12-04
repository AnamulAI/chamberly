import { useEffect, useState } from "react";
import { getDoctorBySlug, getChambersByDoctor } from "./db/doctors";
import type { Doctor, Chamber } from "./db/doctors";

/**
 * The doctor's brand for pages that are not the doctor home (booking, live queue),
 * so the header and footer look the same everywhere. Loaded once and cached.
 */
export interface DoctorBrand {
  doctor: Doctor;
  chambers: Chamber[];
}

const DEMO_DOCTOR_SLUG = "demo-doctor";
let cache: Promise<DoctorBrand | null> | null = null;

function loadBrand(): Promise<DoctorBrand | null> {
  if (!cache) {
    cache = getDoctorBySlug(DEMO_DOCTOR_SLUG)
      .then(async (doctor) => {
        if (!doctor) return null;
        const chambers = await getChambersByDoctor(doctor.id);
        return { doctor, chambers };
      })
      .catch(() => {
        cache = null;
        return null;
      });
  }
  return cache;
}

export function useDoctorBrand(): DoctorBrand | null {
  const [brand, setBrand] = useState<DoctorBrand | null>(null);
  useEffect(() => {
    let alive = true;
    loadBrand().then((value) => {
      if (alive) setBrand(value);
    });
    return () => {
      alive = false;
    };
  }, []);
  return brand;
}
