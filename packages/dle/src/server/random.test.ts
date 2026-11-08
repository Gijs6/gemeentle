import { describe, expect, it } from 'vitest';
import { PyRandom } from './random.ts';

describe('PyRandom', () => {
	it('matches CPython random.Random(seed).shuffle', () => {
		const items = new PyRandom('dle-test-seed').shuffle([...Array(20).keys()]);
		expect(items).toEqual([2, 5, 10, 12, 14, 8, 4, 17, 18, 15, 7, 19, 6, 9, 3, 13, 0, 11, 1, 16]);
	});
});
