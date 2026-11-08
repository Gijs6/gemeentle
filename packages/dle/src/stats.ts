import { addDays } from './day.ts';
import type { Status } from './types.ts';

export interface DayRecord {
	status: Status;
	guesses: number;
	finishedOn: string | null;
}

export interface Stats {
	played: number;
	won: number;
	winRate: number;
	currentStreak: number;
	bestStreak: number;
	distribution: number[];
	lost: number;
}

function onTime(record: DayRecord | undefined, date: string): boolean {
	return record?.status === 'won' && record.finishedOn === date;
}

export function computeStats(
	records: Record<string, DayRecord>,
	today: string,
	maxGuesses: number
): Stats {
	const finished = Object.entries(records).filter(([, r]) => r.status !== 'playing');
	const won = finished.filter(([, r]) => r.status === 'won');
	const distribution = Array.from({ length: maxGuesses }, () => 0);
	for (const [, r] of won) {
		if (r.guesses >= 1 && r.guesses <= maxGuesses) distribution[r.guesses - 1]++;
	}

	let bestStreak = 0;
	for (const [date] of won) {
		if (!onTime(records[date], date) || onTime(records[addDays(date, -1)], addDays(date, -1))) {
			continue;
		}
		let length = 0;
		for (let d = date; onTime(records[d], d); d = addDays(d, 1)) length++;
		bestStreak = Math.max(bestStreak, length);
	}

	let start = today;
	if (!onTime(records[today], today) && (records[today]?.status ?? 'playing') === 'playing') {
		start = addDays(today, -1);
	}
	let currentStreak = 0;
	for (let d = start; onTime(records[d], d); d = addDays(d, -1)) currentStreak++;

	return {
		played: finished.length,
		won: won.length,
		winRate: finished.length ? Math.round((won.length / finished.length) * 100) : 0,
		currentStreak,
		bestStreak,
		distribution,
		lost: finished.length - won.length
	};
}
