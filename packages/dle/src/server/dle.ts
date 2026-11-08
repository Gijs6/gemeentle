import { json, redirect, type Cookies, type RequestEvent } from '@sveltejs/kit';
import type { Handle, HandleServerError, ServerInit } from '@sveltejs/kit/hooks';
import { building, dev } from '$app/env';
import { addDays } from '../day.ts';
import type { GuessError } from '../types.ts';
import { registerProcessErrors, report, setVersion } from './errors.ts';
import { Game, type Entry, type GameDefinition } from './game.ts';
import { ImageCache } from './images.ts';

declare const __APP_BUILD__: string;

const DEV_ANSWER_COOKIE = 'dle-dev-answer';
const PREFETCH_DAYS = 3;
const PREFETCH_INTERVAL_MS = 60 * 60_000;
const IMAGE_PATH = /^\/img\/([^/]+)\/([^/]+)$/;

const STATUS: Record<GuessError, number> = { invalid: 422, duplicate: 409, finished: 409 };

export interface DleDefinition<E extends Entry> extends GameDefinition<E> {
	imageDir?: string;
	clearCookies?: string[];
}

const isStrings = (value: unknown): value is string[] =>
	Array.isArray(value) && value.every((v) => typeof v === 'string');

const text = (status: number, body: string) => new Response(body, { status });

export function createDle<E extends Entry>(def: DleDefinition<E>) {
	const game = new Game(def);
	const { config } = game;

	setVersion(config.id, __APP_BUILD__);

	const images = new ImageCache({
		dir: def.imageDir || '.cache/images',
		userAgent: `${config.name}/2.0 (${config.url})`,
		maxAge: 7 * 86_400
	});

	function answerFor(date: string, cookies: Cookies): E {
		const override = dev && date === game.today() ? cookies.get(DEV_ANSWER_COOKIE) : null;
		return game.answer(date, override);
	}

	function prefetch() {
		const start = game.today();
		const urls = Array.from({ length: PREFETCH_DAYS }, (_, i) =>
			game.imageUrls(game.answer(addDays(start, i)))
		).flat();
		images.prefetch(urls).catch((err) => report(err, 'prefetch'));
	}

	async function guess({ request, cookies }: RequestEvent): Promise<Response> {
		const { date, guesses, guess } = (await request.json().catch(() => null)) ?? {};
		if (typeof date !== 'string' || typeof guess !== 'string' || !isStrings(guesses)) {
			return text(400, 'Invalid request');
		}
		if (!game.isPlayable(date)) return text(404, 'Not Found');
		const prior = game.resolve(guesses);
		if (!prior) return text(400, 'Unknown guesses');
		const outcome = game.guess(date, prior, guess, answerFor(date, cookies));
		return json(outcome, {
			status: outcome.error ? STATUS[outcome.error] : 200,
			headers: { 'cache-control': 'no-store' }
		});
	}

	async function image(date: string, slot: string, cookies: Cookies): Promise<Response> {
		const url = game.isPlayable(date) ? game.imageUrl(answerFor(date, cookies), slot) : null;
		return url ? images.respond(url, dev) : text(404, 'Not Found');
	}

	async function devAnswer({ request, cookies }: RequestEvent): Promise<Response> {
		const { answer } = (await request.json().catch(() => null)) ?? {};
		const entry = typeof answer === 'string' ? game.find(answer) : undefined;
		if (entry) cookies.set(DEV_ANSWER_COOKIE, entry.name, { path: '/', httpOnly: true });
		else cookies.delete(DEV_ANSWER_COOKIE, { path: '/' });
		return json({ answer: entry?.name ?? null });
	}

	function endpoint(event: RequestEvent): Promise<Response> | null {
		const { method } = event.request;
		const path = event.url.pathname;
		if (method === 'POST' && path === '/api/guess') return guess(event);
		if (method === 'POST' && path === '/api/dev' && dev) return devAnswer(event);
		const match = method === 'GET' ? IMAGE_PATH.exec(path) : null;
		if (match) return image(match[1], match[2], event.cookies);
		return null;
	}

	const init: ServerInit = () => {
		registerProcessErrors();
		if (building) return;
		game.schedule();
		if (dev) return;
		prefetch();
		setInterval(prefetch, PREFETCH_INTERVAL_MS).unref();
	};

	const handle: Handle = ({ event, resolve }) => {
		for (const name of def.clearCookies ?? []) {
			if (event.cookies.get(name) !== undefined) event.cookies.delete(name, { path: '/' });
		}
		return endpoint(event) ?? resolve(event);
	};

	const handleError: HandleServerError = ({ kind, error, event }) => {
		if (kind === 'unknown') report(error, 'request', event);
	};

	const fresh = (setHeaders: RequestEvent['setHeaders']) =>
		setHeaders({ 'cache-control': 'private, no-cache' });

	return {
		game,

		hooks: { init, handle, handleError },

		load: {
			layout: () => ({ names: game.names }),

			today: ({ cookies, setHeaders }: RequestEvent) => {
				fresh(setHeaders);
				const date = game.today();
				return game.day(date, answerFor(date, cookies));
			},

			day: ({ params, cookies, setHeaders }: RequestEvent) => {
				const date = params.date ?? '';
				if (!game.isPlayable(date) || date === game.today()) redirect(307, '/');
				fresh(setHeaders);
				return game.day(date, answerFor(date, cookies));
			},

			archive: ({ setHeaders }: RequestEvent) => {
				fresh(setHeaders);
				return { today: game.today() };
			}
		}
	};
}
