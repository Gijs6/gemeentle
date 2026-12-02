import type { GameConfig } from '../config.ts';
import { addDays, dayNumber, isDate, today } from '../day.ts';
import { normalize } from '../names.ts';
import type { Board, DayData, Feedback, Guess, GuessOutcome, Hint, Status } from '../types.ts';
import type { HintSource, ImageSource } from './hints.ts';
import { maskName } from './mask.ts';
import { PyRandom } from './random.ts';

export interface Entry {
	name: string;
}

export interface GameDefinition<E extends Entry> {
	config: GameConfig;
	seed: string | undefined;
	entries: E[];
	hints?: (answer: E) => HintSource[];
	feedback?: (guess: E, answer: E) => Feedback[];
	mask?: boolean;
	initialHints?: number;
}

export const imagePath = (date: string, slot: string) => `/img/${date}/${slot}`;

function images(hints: HintSource[]): ImageSource[] {
	return hints.flatMap((h) => (h.kind === 'images' ? h.images : []));
}

function publish(hint: HintSource, date: string): Hint {
	if (hint.kind !== 'images') return hint;
	return {
		...hint,
		images: hint.images
			.filter((image) => image.url)
			.map((image) => ({ src: imagePath(date, image.slot), alt: image.alt }))
	};
}

export class Game<E extends Entry = Entry> {
	readonly config: GameConfig;
	readonly names: string[];
	private readonly def: GameDefinition<E>;
	private readonly byName: Map<string, E>;
	private shuffled: E[] | null = null;

	constructor(def: GameDefinition<E>) {
		this.def = def;
		this.config = def.config;
		this.names = def.entries.map((e) => e.name);
		this.byName = new Map(def.entries.map((e) => [normalize(e.name), e]));
	}

	schedule(): E[] {
		if (!this.shuffled) {
			if (!this.def.seed) throw new Error(`${this.config.id}: SHUFFLE_SEED is not set`);
			this.shuffled = new PyRandom(this.def.seed).shuffle([...this.def.entries]);
		}
		return this.shuffled;
	}

	today(): string {
		return today(this.config.timezone);
	}

	number(date: string): number {
		return dayNumber(this.config.epoch, date);
	}

	isPlayable(date: string): boolean {
		return isDate(date) && date >= this.config.epoch && date <= this.today();
	}

	find(name: string): E | undefined {
		return this.byName.get(normalize(name));
	}

	resolve(names: string[]): E[] | null {
		const entries = names.map((n) => this.find(n));
		return entries.every((e) => e !== undefined) ? entries : null;
	}

	answer(date: string, override?: string | null): E {
		const forced = override ? this.find(override) : undefined;
		const schedule = this.schedule();
		return forced ?? schedule[(this.number(date) - 1) % schedule.length];
	}

	imageUrl(entry: E, slot: string): string | null {
		return images(this.hints(entry)).find((image) => image.slot === slot)?.url || null;
	}

	imageUrls(entry: E): string[] {
		return images(this.hints(entry)).flatMap((image) => (image.url ? [image.url] : []));
	}

	board(date: string, guesses: E[], answer: E): Board {
		const { results, status } = this.play(guesses, answer);
		const wrong = results.filter((g) => !g.correct).length;
		const playing = status === 'playing';
		const shown = playing ? (this.def.initialHints ?? 1) + wrong : undefined;
		const mask = this.def.mask ?? true;

		return {
			date,
			number: this.number(date),
			status,
			guesses: results,
			hints: this.hints(answer)
				.slice(0, shown)
				.map((h) => publish(h, date)),
			mask: playing && mask ? maskName(answer.name, wrong, this.config.maxGuesses) : null,
			answer: playing ? null : answer.name
		};
	}

	guess(date: string, prior: E[], input: string, answer: E): GuessOutcome {
		const board = this.board(date, prior, answer);
		if (board.status !== 'playing') return { board, error: 'finished' };
		const entry = this.find(input);
		if (!entry) return { board, error: 'invalid' };
		if (prior.includes(entry)) return { board, error: 'duplicate' };
		return { board: this.board(date, [...prior, entry], answer), error: null };
	}

	day(date: string, answer: E): DayData {
		const now = this.today();
		return {
			date,
			today: now,
			number: this.number(date),
			isToday: date === now,
			prev: date > this.config.epoch ? addDays(date, -1) : null,
			next: date < now ? addDays(date, 1) : null,
			initial: this.board(date, [], answer)
		};
	}

	private hints(entry: E): HintSource[] {
		return this.def.hints?.(entry) ?? [];
	}

	private play(guesses: E[], answer: E): { results: Guess[]; status: Status } {
		const results: Guess[] = [];
		for (const entry of guesses) {
			const correct = entry === answer;
			results.push({
				name: entry.name,
				correct,
				feedback: correct ? [] : (this.def.feedback?.(entry, answer) ?? [])
			});
			if (correct) return { results, status: 'won' };
			if (results.length >= this.config.maxGuesses) return { results, status: 'lost' };
		}
		return { results, status: 'playing' };
	}
}
