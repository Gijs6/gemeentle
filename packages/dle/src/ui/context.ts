import { getContext, setContext, type Component } from 'svelte';
import type { GameConfig } from '../config.ts';
import type { GameStore } from './store.svelte.ts';

export type CustomComponents = Record<string, Component<{ data: unknown }>>;

export interface DleContext {
	config: GameConfig;
	names: string[];
	store: GameStore;
	components: CustomComponents;
}

const KEY = Symbol('dle');

export function setDle(context: DleContext) {
	setContext(KEY, context);
}

export function useDle(): DleContext {
	return getContext<DleContext>(KEY);
}
