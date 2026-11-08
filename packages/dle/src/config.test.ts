import { describe, expect, it } from 'vitest';
import { defineConfig } from './config.ts';

const base = { id: 'x', name: 'X', url: 'https://x.test', description: '', epoch: '2026-01-01' };

describe('defineConfig', () => {
	it('fills in the defaults', () => {
		const config = defineConfig({ ...base, noun: { word: 'gemeente', article: 'de' } });
		expect(config).toMatchObject({
			timezone: 'Europe/Amsterdam',
			locale: 'nl-NL',
			maxGuesses: 6,
			legacyStorageKeys: []
		});
	});

	it('derives the text from the noun', () => {
		expect(defineConfig({ ...base, noun: { word: 'gemeente', article: 'de' } }).text).toEqual({
			label: 'Gemeente',
			placeholder: 'Typ een gemeente...',
			noResults: 'Geen gemeente gevonden',
			invalid: 'Geen geldige gemeente. Kies een naam uit de lijst.',
			duplicate: 'Je hebt deze gemeente al geraden.',
			next: 'Volgende gemeente over',
			daily: 'Elke dag om middernacht is er een nieuwe gemeente.'
		});
		expect(defineConfig({ ...base, noun: { word: 'station', article: 'het' } }).text).toEqual({
			label: 'Station',
			placeholder: 'Typ een station...',
			noResults: 'Geen station gevonden',
			invalid: 'Geen geldig station. Kies een naam uit de lijst.',
			duplicate: 'Je hebt dit station al geraden.',
			next: 'Volgende station over',
			daily: 'Elke dag om middernacht is er een nieuw station.'
		});
	});

	it('lets a game override single texts', () => {
		const config = defineConfig({
			...base,
			noun: { word: 'station', article: 'het' },
			text: { placeholder: 'Zoek een station...' }
		});
		expect(config.text.placeholder).toBe('Zoek een station...');
		expect(config.text.label).toBe('Station');
	});
});
