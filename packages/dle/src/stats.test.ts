import { describe, expect, it } from 'vitest';
import { computeStats, type DayRecord } from './stats.ts';

const won = (guesses: number, finishedOn: string): DayRecord => ({
	status: 'won',
	guesses,
	finishedOn
});
const lost = (finishedOn: string): DayRecord => ({ status: 'lost', guesses: 6, finishedOn });

describe('computeStats', () => {
	it('is empty without records', () => {
		expect(computeStats({}, '2026-03-10', 6)).toEqual({
			played: 0,
			won: 0,
			winRate: 0,
			currentStreak: 0,
			bestStreak: 0,
			distribution: [0, 0, 0, 0, 0, 0],
			lost: 0
		});
	});

	it('counts archive games but not for streaks', () => {
		const stats = computeStats(
			{
				'2026-03-07': won(2, '2026-03-07'),
				'2026-03-08': won(3, '2026-03-10'),
				'2026-03-09': won(1, '2026-03-09'),
				'2026-03-10': won(4, '2026-03-10')
			},
			'2026-03-10',
			6
		);
		expect(stats.played).toBe(4);
		expect(stats.won).toBe(4);
		expect(stats.distribution).toEqual([1, 1, 1, 1, 0, 0]);
		expect(stats.currentStreak).toBe(2);
		expect(stats.bestStreak).toBe(2);
	});

	it('keeps the streak alive while today is still unplayed', () => {
		const records = {
			'2026-03-08': won(2, '2026-03-08'),
			'2026-03-09': won(2, '2026-03-09'),
			'2026-03-10': { status: 'playing', guesses: 1, finishedOn: null } as DayRecord
		};
		expect(computeStats(records, '2026-03-10', 6).currentStreak).toBe(2);
	});

	it('breaks the streak on a loss or a skipped day', () => {
		expect(
			computeStats(
				{ '2026-03-09': won(2, '2026-03-09'), '2026-03-10': lost('2026-03-10') },
				'2026-03-10',
				6
			).currentStreak
		).toBe(0);
		expect(
			computeStats({ '2026-03-08': won(2, '2026-03-08') }, '2026-03-10', 6).currentStreak
		).toBe(0);
	});

	it('finds the best streak anywhere in history', () => {
		const records: Record<string, DayRecord> = {};
		for (const d of ['01', '02', '03', '05', '06'])
			records[`2026-03-${d}`] = won(3, `2026-03-${d}`);
		records['2026-03-04'] = lost('2026-03-04');
		const stats = computeStats(records, '2026-03-06', 6);
		expect(stats.bestStreak).toBe(3);
		expect(stats.currentStreak).toBe(2);
		expect(stats.winRate).toBe(83);
		expect(stats.lost).toBe(1);
	});
});
