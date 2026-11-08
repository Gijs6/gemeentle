import { describe, expect, it } from 'vitest';
import { addDays, dayNumber, isDate, nextDayStart, today, weekday } from './day.ts';

describe('day helpers', () => {
	it('validates ISO dates', () => {
		expect(isDate('2026-02-28')).toBe(true);
		expect(isDate('2026-02-30')).toBe(false);
		expect(isDate('2026-2-3')).toBe(false);
	});

	it('does date arithmetic across months and years', () => {
		expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
		expect(addDays('2026-03-01', -1)).toBe('2026-02-28');
		expect(dayNumber('2026-05-28', '2026-05-28')).toBe(1);
		expect(dayNumber('2026-05-28', '2026-11-01')).toBe(158);
	});

	it('uses the game timezone for today', () => {
		const lateUtc = new Date('2026-07-01T22:30:00Z');
		expect(today('Europe/Amsterdam', lateUtc)).toBe('2026-07-02');
		expect(today('UTC', lateUtc)).toBe('2026-07-01');
	});

	it('finds the next local midnight, also around DST changes', () => {
		expect(nextDayStart('Europe/Amsterdam', new Date('2026-07-01T12:00:00Z'))).toBe(
			Date.parse('2026-07-01T22:00:00Z')
		);
		expect(nextDayStart('Europe/Amsterdam', new Date('2026-03-28T12:00:00Z'))).toBe(
			Date.parse('2026-03-28T23:00:00Z')
		);
		expect(nextDayStart('Europe/Amsterdam', new Date('2026-03-29T12:00:00Z'))).toBe(
			Date.parse('2026-03-29T22:00:00Z')
		);
	});

	it('numbers weekdays from monday', () => {
		expect(weekday('2026-11-02')).toBe(0);
		expect(weekday('2026-11-01')).toBe(6);
	});
});
