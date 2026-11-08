import { createHash } from 'node:crypto';
import { mkdir, readdir, readFile, rename, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const TYPES: Record<string, string> = {
	'image/svg+xml': '.svg',
	'image/png': '.png',
	'image/jpeg': '.jpg',
	'image/webp': '.webp',
	'image/gif': '.gif'
};

const EXTENSIONS = Object.fromEntries(Object.entries(TYPES).map(([type, ext]) => [ext, type]));

const LIVE_ATTEMPTS = 3;
const PREFETCH_ATTEMPTS = 5;
const PREFETCH_GAP_MS = 3_000;
const DEFAULT_RETRY_MS = 60_000;
const MAX_RETRY_MS = 15 * 60_000;

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

class FetchError extends Error {
	readonly status: number;
	readonly retryAfterMs: number | null;

	constructor(status: number, retryAfterMs: number | null) {
		super(`image fetch failed with status ${status}`);
		this.status = status;
		this.retryAfterMs = retryAfterMs;
	}
}

function retryAfter(response: Response): number | null {
	const header = response.headers.get('retry-after');
	if (!header) return null;
	const seconds = Number(header);
	if (Number.isFinite(seconds)) return seconds * 1000;
	const at = Date.parse(header);
	return Number.isNaN(at) ? null : Math.max(0, at - Date.now());
}

export interface ImageCacheOptions {
	dir: string;
	userAgent: string;
	maxAge: number;
}

export class ImageCache {
	private files: Map<string, string> | null = null;
	private inflight = new Map<string, Promise<string>>();
	private queue: Promise<void> = Promise.resolve();
	private pausedUntil = 0;
	private readonly options: ImageCacheOptions;

	constructor(options: ImageCacheOptions) {
		this.options = options;
	}

	private async index(): Promise<Map<string, string>> {
		if (!this.files) {
			await mkdir(this.options.dir, { recursive: true });
			const names = await readdir(this.options.dir);
			this.files = new Map(
				names.filter((n) => !n.startsWith('.')).map((n) => [n.split('.')[0], n])
			);
		}
		return this.files;
	}

	private async download(url: string): Promise<{ body: Buffer; ext: string }> {
		const response = await fetch(url, {
			headers: { 'user-agent': this.options.userAgent },
			redirect: 'follow',
			signal: AbortSignal.timeout(15_000)
		});
		if (!response.ok) {
			throw new FetchError(
				response.status,
				response.status === 429 || response.status === 503 ? retryAfter(response) : null
			);
		}
		const type = (response.headers.get('content-type') ?? '').split(';')[0].trim();
		const ext = TYPES[type];
		if (!ext) throw new Error(`unsupported image type '${type}' for ${url}`);
		return { body: Buffer.from(await response.arrayBuffer()), ext };
	}

	private async store(url: string, attempts: number, patient: boolean): Promise<string> {
		const files = await this.index();
		const key = createHash('sha256').update(url).digest('hex');
		const cached = files.get(key);
		if (cached) return join(this.options.dir, cached);

		let lastError: unknown;
		for (let attempt = 0; attempt < attempts; attempt++) {
			const wait = this.pausedUntil - Date.now();
			if (wait > 0) {
				if (!patient) throw new FetchError(429, wait);
				await sleep(wait);
			}
			try {
				const { body, ext } = await this.download(url);
				const name = key + ext;
				const tmp = join(this.options.dir, `.${name}.${process.pid}.tmp`);
				await writeFile(tmp, body);
				await rename(tmp, join(this.options.dir, name));
				files.set(key, name);
				return join(this.options.dir, name);
			} catch (err) {
				lastError = err;
				if (err instanceof FetchError && err.retryAfterMs !== null) {
					this.pausedUntil = Date.now() + Math.min(err.retryAfterMs, MAX_RETRY_MS);
				} else if (err instanceof FetchError && (err.status === 429 || err.status === 503)) {
					this.pausedUntil = Date.now() + DEFAULT_RETRY_MS;
				} else if (attempt < attempts - 1) {
					await sleep(1000 * 2 ** attempt);
				}
			}
		}
		throw lastError;
	}

	private ensure(url: string, attempts: number, patient: boolean): Promise<string> {
		let pending = this.inflight.get(url);
		if (!pending) {
			pending = this.store(url, attempts, patient).finally(() => this.inflight.delete(url));
			this.inflight.set(url, pending);
		}
		return pending;
	}

	async respond(url: string, dev: boolean): Promise<Response> {
		let path: string;
		try {
			path = await this.ensure(url, LIVE_ATTEMPTS, false);
		} catch {
			return new Response('Bad Gateway', { status: 502 });
		}
		const ext = path.slice(path.lastIndexOf('.'));
		return new Response(new Uint8Array(await readFile(path)), {
			headers: {
				'content-type': EXTENSIONS[ext] ?? 'application/octet-stream',
				'cache-control': dev ? 'no-store' : `public, max-age=${this.options.maxAge}`,
				'content-security-policy': "default-src 'none'; style-src 'unsafe-inline'",
				'x-content-type-options': 'nosniff'
			}
		});
	}

	prefetch(urls: string[]): Promise<void> {
		this.queue = this.queue.then(async () => {
			const files = await this.index();
			for (const url of urls) {
				if (files.has(createHash('sha256').update(url).digest('hex'))) continue;
				try {
					await this.ensure(url, PREFETCH_ATTEMPTS, true);
				} catch (err) {
					console.warn(`prefetch failed for ${url}:`, err instanceof Error ? err.message : err);
				}
				await sleep(PREFETCH_GAP_MS);
			}
		});
		return this.queue;
	}
}
