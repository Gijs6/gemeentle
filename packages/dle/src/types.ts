export type Status = 'playing' | 'won' | 'lost';

export interface Fact {
	label: string;
	value: string | number | null;
	unit?: string;
}

export interface Image {
	src: string;
	alt: string;
}

export type Hint<I = Image> =
	| { kind: 'images'; label: string; variant: 'row' | 'feature'; images: I[] }
	| { kind: 'fact'; fact: Fact }
	| { kind: 'facts'; facts: Fact[] }
	| { kind: 'list'; label: string; items: string[] }
	| { kind: 'custom'; component: string; data: unknown };

export type Feedback =
	| { kind: 'distance'; km: number; bearing: number }
	| { kind: 'match'; label: string; value: string; match: boolean }
	| { kind: 'custom'; component: string; data: unknown };

export interface Guess {
	name: string;
	correct: boolean;
	feedback: Feedback[];
}

export type MaskToken =
	{ type: 'letter'; char: string | null } | { type: 'space' } | { type: 'mark'; char: string };

export interface Board {
	date: string;
	number: number;
	status: Status;
	guesses: Guess[];
	hints: Hint[];
	mask: MaskToken[] | null;
	answer: string | null;
}

export type GuessError = 'invalid' | 'duplicate' | 'finished';

export interface GuessOutcome {
	board: Board;
	error: GuessError | null;
}

export interface DayData {
	date: string;
	today: string;
	number: number;
	isToday: boolean;
	prev: string | null;
	next: string | null;
	initial: Board;
}
