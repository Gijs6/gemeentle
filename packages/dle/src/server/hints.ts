import type { Fact, Feedback, Hint } from '../types.ts';
import { bearing, distanceKm, type Point } from './geo.ts';

export interface ImageSource {
	slot: string;
	url: string | null | undefined;
	alt: string;
}

export type HintSource = Hint<ImageSource>;

type Value = string | number | null | undefined;

type FactInput = [label: string, value: Value, unit?: string];

function fact([label, value, unit]: FactInput): Fact {
	return unit ? { label, value: value ?? null, unit } : { label, value: value ?? null };
}

export const hint = {
	fact: (...input: FactInput): HintSource => ({ kind: 'fact', fact: fact(input) }),

	facts: (...facts: FactInput[]): HintSource => ({ kind: 'facts', facts: facts.map(fact) }),

	images: (label: string, ...images: ImageSource[]): HintSource => ({
		kind: 'images',
		label,
		variant: 'row',
		images
	}),

	image: (label: string, image: ImageSource): HintSource => ({
		kind: 'images',
		label,
		variant: 'feature',
		images: [image]
	}),

	list: (label: string, items: string[] = []): HintSource => ({ kind: 'list', label, items }),

	custom: (component: string, data: unknown): HintSource => ({ kind: 'custom', component, data })
};

export const feedback = {
	distance: (guess: Point, answer: Point): Feedback => ({
		kind: 'distance',
		km: distanceKm(guess, answer),
		bearing: bearing(guess, answer)
	}),

	match: (label: string, guess: string, answer: string): Feedback => ({
		kind: 'match',
		label,
		value: guess,
		match: guess === answer
	}),

	custom: (component: string, data: unknown): Feedback => ({ kind: 'custom', component, data })
};
