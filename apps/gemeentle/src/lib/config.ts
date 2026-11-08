import { defineConfig } from 'dle';

export const config = defineConfig({
	id: 'gemeentle',
	name: 'Gemeentle',
	url: 'https://gemeentle.gijs6.nl',
	description: 'Raad elke dag een Nederlandse gemeente aan de hand van hints.',
	epoch: '2026-05-28',
	noun: { word: 'gemeente', article: 'de' },
	legacyStorageKeys: ['gemeentle_stats', 'gemeentle_history']
});
