import { SHUFFLE_SEED } from '$app/env/private';
import { createDle, feedback, hint } from 'dle/server';
import { config } from '#lib/config.ts';
import stations from './stations.json';

export const dle = createDle({
	config,
	seed: SHUFFLE_SEED,
	entries: stations,
	hints: (s) => [hint.fact('Provincie', s.provincie), hint.fact('Gemeente', s.gemeente)],
	feedback: (guess, answer) => [
		feedback.distance(guess, answer),
		feedback.match('Provincie', guess.provincie, answer.provincie)
	]
});
