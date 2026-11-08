import type { MaskToken } from '../types.ts';
import { PyRandom } from './random.ts';

const LETTER = /\p{L}/u;

function roundHalfEven(value: number): number {
	const floor = Math.floor(value);
	const diff = value - floor;
	if (diff > 0.5) return floor + 1;
	if (diff < 0.5) return floor;
	return floor % 2 === 0 ? floor : floor + 1;
}

function spreadOut(positions: number[]): number[] {
	const apart: number[] = [];
	const adjacent: number[] = [];
	const taken = new Set<number>();
	for (const p of positions) {
		if (taken.has(p - 1) || taken.has(p + 1)) {
			adjacent.push(p);
		} else {
			apart.push(p);
			taken.add(p);
		}
	}
	return [...apart, ...adjacent];
}

export function revealedLetters(name: string, wrong: number, maxGuesses: number): Set<number> {
	const letters = [...name].filter((c) => LETTER.test(c)).length;
	if (letters <= 1 || wrong < 2) return new Set();
	const positions = new PyRandom(name).shuffle(
		Array.from({ length: letters - 1 }, (_, i) => i + 1)
	);
	const count = roundHalfEven(((letters - 1) * (wrong - 1)) / (maxGuesses * 2));
	return new Set(spreadOut(positions).slice(0, count));
}

export function maskName(name: string, wrong: number, maxGuesses: number): MaskToken[] {
	const revealed = revealedLetters(name, wrong, maxGuesses);
	let index = 0;
	return [...name].map((c): MaskToken => {
		if (c === ' ') return { type: 'space' };
		if (!LETTER.test(c)) return { type: 'mark', char: c };
		return { type: 'letter', char: revealed.has(index++) ? c : null };
	});
}
