import { createHash } from 'node:crypto';

// A port of CPython's MT19937-based `random.Random`, limited to string seeds and
// `shuffle`. Schedules made by the original Python app depend on reproducing it exactly.

const N = 624;
const M = 397;
const UPPER = 0x80000000;
const LOWER = 0x7fffffff;
const MAG = [0, 0x9908b0df];

export class PyRandom {
	private mt = new Uint32Array(N);
	private index = N;

	constructor(seed: string) {
		this.initByArray(seedKey(seed));
	}

	private initGenrand(s: number) {
		const mt = this.mt;
		mt[0] = s;
		for (let i = 1; i < N; i++) {
			mt[i] = Math.imul(1812433253, mt[i - 1] ^ (mt[i - 1] >>> 30)) + i;
		}
		this.index = N;
	}

	private initByArray(key: Uint32Array) {
		const mt = this.mt;
		this.initGenrand(19650218);
		let i = 1;
		let j = 0;
		for (let k = Math.max(N, key.length); k > 0; k--) {
			mt[i] = (mt[i] ^ Math.imul(mt[i - 1] ^ (mt[i - 1] >>> 30), 1664525)) + key[j] + j;
			i++;
			j++;
			if (i >= N) {
				mt[0] = mt[N - 1];
				i = 1;
			}
			if (j >= key.length) j = 0;
		}
		for (let k = N - 1; k > 0; k--) {
			mt[i] = (mt[i] ^ Math.imul(mt[i - 1] ^ (mt[i - 1] >>> 30), 1566083941)) - i;
			i++;
			if (i >= N) {
				mt[0] = mt[N - 1];
				i = 1;
			}
		}
		mt[0] = UPPER;
	}

	private uint32(): number {
		const mt = this.mt;
		if (this.index >= N) {
			let kk = 0;
			for (; kk < N - M; kk++) {
				const y = (mt[kk] & UPPER) | (mt[kk + 1] & LOWER);
				mt[kk] = mt[kk + M] ^ (y >>> 1) ^ MAG[y & 1];
			}
			for (; kk < N - 1; kk++) {
				const y = (mt[kk] & UPPER) | (mt[kk + 1] & LOWER);
				mt[kk] = mt[kk + (M - N)] ^ (y >>> 1) ^ MAG[y & 1];
			}
			const y = (mt[N - 1] & UPPER) | (mt[0] & LOWER);
			mt[N - 1] = mt[M - 1] ^ (y >>> 1) ^ MAG[y & 1];
			this.index = 0;
		}
		let y = mt[this.index++];
		y ^= y >>> 11;
		y ^= (y << 7) & 0x9d2c5680;
		y ^= (y << 15) & 0xefc60000;
		y ^= y >>> 18;
		return y >>> 0;
	}

	private getrandbits(k: number): number {
		if (k === 0) return 0;
		if (k > 32) throw new RangeError('getrandbits is limited to 32 bits');
		return this.uint32() >>> (32 - k);
	}

	private randbelow(n: number): number {
		const k = 32 - Math.clz32(n);
		let r = this.getrandbits(k);
		while (r >= n) r = this.getrandbits(k);
		return r;
	}

	shuffle<T>(items: T[]): T[] {
		for (let i = items.length - 1; i > 0; i--) {
			const j = this.randbelow(i + 1);
			[items[i], items[j]] = [items[j], items[i]];
		}
		return items;
	}
}

function seedKey(seed: string): Uint32Array {
	const text = Buffer.from(seed, 'utf8');
	const bytes = Buffer.concat([text, createHash('sha512').update(text).digest()]);
	const words: number[] = [];
	for (let end = bytes.length; end > 0; end -= 4) {
		let word = 0;
		for (let i = Math.max(0, end - 4); i < end; i++) word = (word << 8) | bytes[i];
		words.push(word >>> 0);
	}
	while (words.length > 1 && words[words.length - 1] === 0) words.pop();
	return Uint32Array.from(words);
}
