export interface Noun {
	word: string;
	article: 'de' | 'het';
}

export interface GameText {
	label: string;
	placeholder: string;
	noResults: string;
	invalid: string;
	duplicate: string;
	next: string;
	daily: string;
}

export interface GameConfig {
	id: string;
	name: string;
	url: string;
	description: string;
	epoch: string;
	noun: Noun;
	timezone: string;
	locale: string;
	maxGuesses: number;
	legacyStorageKeys: string[];
	text: GameText;
}

const DEFAULTS = {
	timezone: 'Europe/Amsterdam',
	locale: 'nl-NL',
	maxGuesses: 6,
	legacyStorageKeys: [] as string[]
};

type Defaulted = keyof typeof DEFAULTS;

export interface ConfigInput
	extends Omit<GameConfig, Defaulted | 'text'>, Partial<Pick<GameConfig, Defaulted>> {
	text?: Partial<GameText>;
}

function nounText({ word, article }: Noun): GameText {
	const de = article === 'de';
	return {
		label: word[0].toUpperCase() + word.slice(1),
		placeholder: `Typ een ${word}...`,
		noResults: `Geen ${word} gevonden`,
		invalid: `Geen geldig${de ? 'e' : ''} ${word}. Kies een naam uit de lijst.`,
		duplicate: `Je hebt ${de ? 'deze' : 'dit'} ${word} al geraden.`,
		next: `Volgende ${word} over`,
		daily: `Elke dag om middernacht is er een ${de ? 'nieuwe' : 'nieuw'} ${word}.`
	};
}

export function defineConfig({ text, ...input }: ConfigInput): GameConfig {
	return {
		...DEFAULTS,
		...input,
		text: { ...nounText(input.noun), ...text }
	};
}
