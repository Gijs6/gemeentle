import { today } from '../day.ts';
import { computeStats, type DayRecord, type Stats } from '../stats.ts';
import type { GameConfig } from '../config.ts';
import type { Board } from '../types.ts';

interface StoredDay {
	board: Board;
	finishedOn: string | null;
}

interface Saved {
	v: 1;
	days: Record<string, StoredDay>;
}

function read(key: string): Record<string, StoredDay> {
	try {
		const saved = JSON.parse(localStorage.getItem(key) ?? 'null') as Saved | null;
		return saved?.v === 1 ? saved.days : {};
	} catch {
		return {};
	}
}

export class GameStore {
	days = $state<Record<string, StoredDay>>({});
	private readonly key: string;
	private readonly config: GameConfig;

	constructor(config: GameConfig) {
		this.config = config;
		this.key = `dle:${config.id}`;
	}

	load() {
		this.days = read(this.key);
		for (const key of this.config.legacyStorageKeys) {
			try {
				localStorage.removeItem(key);
			} catch {}
		}
		window.addEventListener('storage', (event) => {
			if (event.key === this.key) this.days = read(this.key);
		});
	}

	private persist() {
		try {
			const saved: Saved = { v: 1, days: $state.snapshot(this.days) };
			localStorage.setItem(this.key, JSON.stringify(saved));
		} catch {}
	}

	board(date: string): Board | null {
		return this.days[date]?.board ?? null;
	}

	save(board: Board) {
		const finishedOn =
			this.days[board.date]?.finishedOn ??
			(board.status === 'playing' ? null : today(this.config.timezone));
		this.days[board.date] = { board, finishedOn };
		this.persist();
	}

	forget(date?: string) {
		if (date) delete this.days[date];
		else this.days = {};
		this.persist();
	}

	record(date: string): DayRecord | null {
		const day = this.days[date];
		if (!day) return null;
		return {
			status: day.board.status,
			guesses: day.board.guesses.length,
			finishedOn: day.finishedOn
		};
	}

	stats(): Stats {
		const records: Record<string, DayRecord> = {};
		for (const date of Object.keys(this.days)) records[date] = this.record(date)!;
		return computeStats(records, today(this.config.timezone), this.config.maxGuesses);
	}
}
