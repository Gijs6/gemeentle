import { describe, expect, it } from 'vitest';
import { maskName, revealedLetters } from './mask.ts';

const NAMES = [
	'Groningen',
	"'s-Hertogenbosch",
	'Súdwest-Fryslân',
	'Alphen aan den Rijn',
	'Ede',
	'Midden-Groningen',
	'Capelle aan den IJssel',
	'Westerkwartier',
	'Hardinxveld-Giessendam'
];

const reveals = (name: string) =>
	Array.from({ length: 6 }, (_, wrong) =>
		[...revealedLetters(name, wrong, 6)].sort((a, b) => a - b)
	);

describe('revealedLetters', () => {
	it('reveals a stable set of letters per name', () => {
		expect(reveals('Groningen')).toEqual([[], [], [2], [2], [2, 8], [2, 4, 8]]);
		expect(reveals('Midden-Groningen')).toEqual([
			[],
			[],
			[11],
			[8, 11],
			[3, 8, 11, 14],
			[1, 3, 8, 11, 14]
		]);
		expect(reveals('Ede')).toEqual([[], [], [], [], [], [1]]);
	});

	it('never reveals two neighbouring letters', () => {
		for (const name of NAMES) {
			for (const revealed of reveals(name)) {
				expect(revealed.filter((p) => revealed.includes(p + 1))).toEqual([]);
			}
		}
	});

	it('only ever adds letters', () => {
		for (const name of NAMES) {
			const rows = reveals(name);
			rows.slice(1).forEach((row, i) => expect(row).toEqual(expect.arrayContaining(rows[i])));
		}
	});

	it('never reveals the first letter', () => {
		for (const name of NAMES) expect(revealedLetters(name, 5, 6).has(0)).toBe(false);
	});
});

describe('maskName', () => {
	it('keeps spaces and punctuation visible', () => {
		expect(maskName("'s-Gr a", 0, 6)).toEqual([
			{ type: 'mark', char: "'" },
			{ type: 'letter', char: null },
			{ type: 'mark', char: '-' },
			{ type: 'letter', char: null },
			{ type: 'letter', char: null },
			{ type: 'space' },
			{ type: 'letter', char: null }
		]);
	});
});
