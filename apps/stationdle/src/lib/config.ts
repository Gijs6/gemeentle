import { defineConfig } from 'dle';

export const config = defineConfig({
	id: 'stationdle',
	name: 'Stationdle',
	url: 'https://stationdle.gijs6.nl',
	description: 'Raad elke dag een Nederlands treinstation.',
	epoch: '2026-11-01',
	noun: { word: 'station', article: 'het' }
});
