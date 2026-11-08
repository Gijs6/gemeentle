import adapter from '@sveltejs/adapter-node';
import { sveltekit } from '@sveltejs/kit/vite';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

const VERSION_FILE = fileURLToPath(new URL('../../VERSION', import.meta.url));

/** @param {{ port: number }} options */
export function dleConfig({ port }) {
	return defineConfig(({ command }) => ({
		define: {
			__APP_BUILD__: JSON.stringify(
				command === 'build' && existsSync(VERSION_FILE)
					? readFileSync(VERSION_FILE, 'utf8').trim()
					: 'dev'
			)
		},
		server: {
			host: true,
			port,
			allowedHosts: true
		},
		plugins: [
			sveltekit({
				compilerOptions: {
					runes: ({ filename }) =>
						filename.split(/[/\\]/).includes('node_modules') ? undefined : true
				},
				adapter: adapter()
			})
		],
		test: {
			expect: { requireAssertions: true },
			include: ['src/**/*.test.ts']
		}
	}));
}
