import { describe, expect, it } from 'vitest';
import { defineConfig } from '../config.ts';
import { Game } from './game.ts';
import { hint } from './hints.ts';

const config = defineConfig({
	id: 'test',
	name: 'Testle',
	url: 'https://example.test',
	description: '',
	epoch: '2026-01-01',
	noun: { word: 'plek', article: 'de' },
	maxGuesses: 3
});

type Place = { name: string; x: number; flag?: string };

const entries: Place[] = [
	{ name: 'Alfa', x: 0, flag: 'https://example.test/alfa.svg' },
	{ name: 'Bravo', x: 10 },
	{ name: 'Charlie', x: 20 },
	{ name: 'Súdwest', x: 30 }
];

const game = new Game<Place>({
	config,
	seed: 'seed',
	entries,
	hints: (place) => [
		hint.images('Vlag', { slot: 'vlag', url: place.flag, alt: 'Vlag' }),
		hint.fact('two', place.x),
		hint.fact('three', place.x, 'km'),
		hint.fact('four', null)
	],
	feedback: (guess, answer) => [{ kind: 'distance', km: Math.abs(guess.x - answer.x), bearing: 0 }]
});

const [alfa, bravo, charlie, sudwest] = entries;
const date = '2026-01-05';

describe('Game.board', () => {
	it('starts with one hint, a mask and no answer', () => {
		const board = game.board(date, [], alfa);
		expect(board.status).toBe('playing');
		expect(board.number).toBe(5);
		expect(board.hints).toHaveLength(1);
		expect(board.mask?.filter((t) => t.type === 'letter')).toHaveLength(4);
		expect(board.answer).toBeNull();
	});

	it('serves images through the proxy and drops missing ones', () => {
		expect(game.board(date, [], alfa).hints[0]).toEqual({
			kind: 'images',
			label: 'Vlag',
			variant: 'row',
			images: [{ src: `/img/${date}/vlag`, alt: 'Vlag' }]
		});
		expect(game.board(date, [], bravo).hints[0]).toMatchObject({ images: [] });
		expect(game.imageUrl(alfa, 'vlag')).toBe(alfa.flag);
		expect(game.imageUrl(bravo, 'vlag')).toBeNull();
	});

	it('unlocks a hint per wrong guess and gives feedback', () => {
		const board = game.board(date, [bravo, charlie], alfa);
		expect(board.hints).toHaveLength(3);
		expect(board.guesses.map((g) => g.feedback)).toEqual([
			[{ kind: 'distance', km: 10, bearing: 0 }],
			[{ kind: 'distance', km: 20, bearing: 0 }]
		]);
	});

	it('wins on the correct guess and reveals the answer', () => {
		const board = game.board(date, [bravo, alfa], alfa);
		expect(board.status).toBe('won');
		expect(board.answer).toBe('Alfa');
		expect(board.mask).toBeNull();
		expect(board.hints).toHaveLength(4);
		expect(board.guesses.at(-1)).toEqual({ name: 'Alfa', correct: true, feedback: [] });
	});

	it('loses after the maximum number of guesses and ignores extra ones', () => {
		const board = game.board(date, [bravo, charlie, sudwest, alfa], alfa);
		expect(board.status).toBe('lost');
		expect(board.guesses).toHaveLength(3);
		expect(board.answer).toBe('Alfa');
	});
});

describe('Game.guess', () => {
	it('accepts names regardless of case and accents', () => {
		const outcome = game.guess(date, [], 'sudwest', alfa);
		expect(outcome.error).toBeNull();
		expect(outcome.board.guesses[0].name).toBe('Súdwest');
	});

	it('rejects unknown names', () => {
		expect(game.guess(date, [], 'Delta', alfa).error).toBe('invalid');
	});

	it('rejects duplicates', () => {
		expect(game.guess(date, [bravo], 'BRAVO', alfa).error).toBe('duplicate');
	});

	it('rejects guesses on a finished board', () => {
		expect(game.guess(date, [alfa], 'Bravo', alfa).error).toBe('finished');
	});
});

describe('Game schedule', () => {
	it('cycles through every entry before repeating', () => {
		const first = Array.from({ length: 4 }, (_, i) => game.answer(`2026-01-0${i + 1}`).name);
		expect(new Set(first).size).toBe(4);
		expect(game.answer('2026-01-05')).toBe(game.answer('2026-01-01'));
	});

	it('honours an override', () => {
		expect(game.answer(date, 'charlie')).toBe(charlie);
		expect(game.answer(date, 'nope')).toBe(game.answer(date));
	});
});
