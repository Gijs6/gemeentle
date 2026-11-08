import { IMAGE_CACHE_DIR, SHUFFLE_SEED } from '$app/env/private';
import { createDle, hint } from 'dle/server';
import { config } from '#lib/config.ts';
import data from './gemeenten.json';

interface Gemeente {
	name: string;
	provincie?: string;
	inwoners?: number;
	oppervlakte?: number;
	burgemeester?: string;
	vlag?: string;
	wapen?: string;
	kaart?: string;
	buren?: string[];
}

const gemeenten: Gemeente[] = Object.entries(data as Record<string, Omit<Gemeente, 'name'>>).map(
	([name, info]) => ({ name, ...info })
);

export const dle = createDle({
	config,
	seed: SHUFFLE_SEED,
	imageDir: IMAGE_CACHE_DIR,
	clearCookies: ['session'],
	entries: gemeenten,
	hints: (g) => [
		hint.images(
			'Vlag en wapen',
			{ slot: 'vlag', url: g.vlag, alt: 'Vlag van de gemeente' },
			{ slot: 'wapen', url: g.wapen, alt: 'Gemeentewapen' }
		),
		hint.fact('Burgemeester', g.burgemeester),
		hint.facts(['Inwoners', g.inwoners], ['Oppervlakte', g.oppervlakte, 'km²']),
		hint.fact('Provincie', g.provincie),
		hint.image('Kaart', { slot: 'kaart', url: g.kaart, alt: 'Kaart van de gemeente' }),
		hint.list('Buurgemeenten', g.buren)
	]
});
