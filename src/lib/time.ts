import type { Prayer, PrayerKey } from '../types';

/** "5:33 PM" → minutes after midnight (1053). Returns null when the format is wrong. */
export function toMin(str: string | null | undefined): number | null {
  const m = /^\s*(\d{1,2}):(\d{2})\s*([AaPp])\.?\s*[Mm]\.?\s*$/.exec(String(str ?? ''));
  if (!m) return null;
  let h = Number(m[1]);
  const mi = Number(m[2]);
  if (h < 1 || h > 12 || mi > 59) return null;
  const pm = m[3].toUpperCase() === 'P';
  if (h === 12) h = 0;
  return (h + (pm ? 12 : 0)) * 60 + mi;
}

/** 1053 → "5:33 PM". Wraps around midnight. */
export function fmtMin(min: number): string {
  const t = ((Math.round(min) % 1440) + 1440) % 1440;
  let h = Math.floor(t / 60);
  const m = t % 60;
  const ap = h >= 12 ? 'PM' : 'AM';
  h %= 12;
  if (h === 0) h = 12;
  return `${h}:${String(m).padStart(2, '0')} ${ap}`;
}

/** Seconds after midnight → "5:19 PM" or "5:19:07 PM". */
export function fmtSec(sec: number, withSeconds = false): string {
  const t = ((Math.floor(sec) % 86400) + 86400) % 86400;
  const base = fmtMin(Math.floor(t / 60));
  if (!withSeconds) return base;
  const [hm, ap] = base.split(' ');
  return `${hm}:${String(t % 60).padStart(2, '0')} ${ap}`;
}

/** Strip AM/PM: "1:15 PM" → "1:15". */
export const shortTime = (t: string) => t.replace(/\s*[AP]M$/i, '');

export type ScheduleCheck =
  | { ok: true; message: string }
  | { ok: false; prayer: PrayerKey; field: 'adhan' | 'iqamah'; message: string };

/**
 * The "sanity check" from the Website & Lobby TV tab: every time must parse and
 * every Iqamah must come after its Adhan (Khutbah for Jumu'ah).
 */
export function validateSchedule(prayers: Prayer[]): ScheduleCheck {
  for (const p of prayers) {
    const a = toMin(p.adhan);
    const i = toMin(p.iqamah);
    const first = p.key === 'jumuah' ? 'Khutbah' : 'Adhan';
    if (a === null || i === null) {
      return {
        ok: false,
        prayer: p.key,
        field: a === null ? 'adhan' : 'iqamah',
        message: `Blocked: ${p.name} ${a === null ? first : 'Iqamah'} must look like 5:33 PM — fixes broken prayer boards`,
      };
    }
    if (i <= a) {
      return {
        ok: false,
        prayer: p.key,
        field: 'iqamah',
        message: `Blocked: ${p.name} Iqamah (${p.iqamah}) cannot precede ${first} (${p.adhan}) — fixes broken prayer boards`,
      };
    }
  }
  const m = prayers.find((p) => p.key === 'maghrib');
  if (!m) return { ok: true, message: 'Validated' };
  const gap = (toMin(m.iqamah) ?? 0) - (toMin(m.adhan) ?? 0);
  return { ok: true, message: `Validated: Iqamah (${m.iqamah}) is ${gap} min after Adhan (${m.adhan}) · Prevents Broken Timings` };
}

/**
 * Imam-led bookings may not overlap a daily Iqamah (15-minute buffer each side).
 * Returns a human message for the first conflict, or null.
 */
export function iqamahConflict(prayers: Prayer[], start: string, durationMin: number, bufferMin = 15): string | null {
  const st = toMin(start);
  if (st === null) return null;
  const en = st + durationMin;
  for (const p of prayers) {
    if (p.key === 'jumuah') continue;
    const iq = toMin(p.iqamah);
    if (iq !== null && iq >= st - bufferMin && iq < en + bufferMin) {
      return `Imam Kareem leads ${p.name} Iqamah at ${p.iqamah} — this slot overlaps its ${bufferMin}-minute buffer.`;
    }
  }
  return null;
}

/** Next daily prayer (Jumu'ah excluded) after `clockSec`, plus an "iqamah now" window of 2 minutes. */
export function nextIqamah(prayers: Prayer[], clockSec: number) {
  const daily = prayers.filter((p) => p.key !== 'jumuah');
  const now = daily.find((p) => {
    const t = (toMin(p.iqamah) ?? 0) * 60;
    return clockSec >= t && clockSec < t + 120;
  });
  let next = daily.find((p) => (toMin(p.iqamah) ?? 0) * 60 > clockSec);
  let target: number;
  if (next) target = (toMin(next.iqamah) ?? 0) * 60;
  else {
    next = daily[0];
    target = (toMin(next.iqamah) ?? 0) * 60 + 86400;
  }
  const diff = Math.max(0, target - clockSec);
  const pad = (n: number) => String(n).padStart(2, '0');
  const h = Math.floor(diff / 3600);
  const countdown = h > 0 ? `${h}:${pad(Math.floor((diff % 3600) / 60))}:${pad(diff % 60)}` : `${pad(Math.floor(diff / 60))}:${pad(diff % 60)}`;
  return { now: now ?? null, next, countdown, secondsLeft: diff };
}
