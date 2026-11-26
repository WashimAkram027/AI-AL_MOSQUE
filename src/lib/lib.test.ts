import { describe, expect, it } from 'vitest';
import { fmtMin, fmtSec, iqamahConflict, nextIqamah, toMin, validateSchedule } from './time';
import { giftTotals, processingFee } from './money';
import { PRAYERS } from '../data/seed';

describe('time', () => {
  it('parses and formats', () => {
    expect(toMin('5:33 PM')).toBe(17 * 60 + 33);
    expect(toMin('12:05 am')).toBe(5);
    expect(toMin('13:00 PM')).toBeNull();
    expect(toMin('abc')).toBeNull();
    expect(fmtMin(17 * 60 + 33)).toBe('5:33 PM');
    expect(fmtSec(62340)).toBe('5:19 PM');
    expect(fmtSec(62347, true)).toBe('5:19:07 PM');
  });

  it('validates the seed schedule and blocks an Iqamah before Adhan', () => {
    expect(validateSchedule(PRAYERS).ok).toBe(true);
    const broken = PRAYERS.map((p) => (p.key === 'maghrib' ? { ...p, iqamah: '5:25 PM' } : p));
    const r = validateSchedule(broken);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.message).toContain('cannot precede Adhan (5:28 PM)');
  });

  it('finds iqamah conflicts for imam-led bookings', () => {
    expect(iqamahConflict(PRAYERS, '1:00 PM', 120)).toContain('Dhuhr');
    expect(iqamahConflict(PRAYERS, '2:00 PM', 120)).toBeNull();
  });

  it('counts down to the next iqamah from the 5:19 PM demo clock', () => {
    const r = nextIqamah(PRAYERS, 62340);
    expect(r.next.key).toBe('maghrib');
    expect(r.countdown).toBe('14:00');
  });
});

describe('money', () => {
  it('computes fees', () => {
    expect(processingFee(100, 'card')).toBe(2.5);
    expect(processingFee(100, 'ach')).toBe(0.8);
    expect(processingFee(5000, 'ach')).toBe(5);
    expect(giftTotals(100, 'card', true)).toEqual({ fee: 2.5, charged: 102.5, masjidReceives: 100 });
  });
});
