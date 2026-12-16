import { Hours } from '../data/types';

const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number);
  return h * 60 + m;
};

export function isOpenAt(hours: Hours, date = new Date()): boolean {
  const now = date.getHours() * 60 + date.getMinutes();
  const o = toMin(hours.open);
  const c = toMin(hours.close);
  // Close time after midnight, e.g. 20:00–03:00
  return c > o ? now >= o && now < c : now >= o || now < c;
}

export function fmt12(hhmm: string): string {
  const [h, m] = hhmm.split(':').map(Number);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const h12 = h % 12 === 0 ? 12 : h % 12;
  return m === 0 ? `${h12} ${suffix}` : `${h12}:${String(m).padStart(2, '0')} ${suffix}`;
}

export function hoursLabel(hours: Hours): string {
  return `${fmt12(hours.open)} – ${fmt12(hours.close)}`;
}

/** Short status line such as "Open · closes 10 PM" or "Closed · opens 8 PM". */
export function statusLabel(hours: Hours, date = new Date()): string {
  return isOpenAt(hours, date)
    ? `Open · closes ${fmt12(hours.close)}`
    : `Closed · opens ${fmt12(hours.open)}`;
}
