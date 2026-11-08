<script lang="ts">
	import '../styles/base.css';
	import { onMount, untrack, type Snippet } from 'svelte';
	import { dev } from '$app/env';
	import type { GameConfig } from '../config.ts';
	import { setDle, type CustomComponents } from './context.ts';
	import { GameStore } from './store.svelte.ts';
	import Dialog from './Dialog.svelte';
	import StatsView from './StatsView.svelte';
	import DevPanel from './DevPanel.svelte';

	let {
		config,
		names,
		help,
		footer,
		components = {},
		children
	}: {
		config: GameConfig;
		names: string[];
		help: Snippet;
		footer?: Snippet;
		components?: CustomComponents;
		children: Snippet;
	} = $props();

	const context = untrack(() => ({ config, names, components, store: new GameStore(config) }));
	setDle(context);

	let helpOpen = $state(false);
	let statsOpen = $state(false);
	let devOpen = $state(false);

	onMount(() => context.store.load());
</script>

<svelte:head>
	<meta name="description" content={config.description} />
	<meta property="og:title" content={config.name} />
	<meta property="og:description" content={config.description} />
	<meta property="og:type" content="website" />
	<meta property="og:locale" content={config.locale.replace('-', '_')} />
</svelte:head>

{#snippet dialogButton(label: string, icon: string, open: () => void)}
	<button
		type="button"
		class="btn btn--icon"
		aria-label={label}
		aria-haspopup="dialog"
		onclick={open}
	>
		<i class="fa-solid fa-{icon} fa-fw" aria-hidden="true"></i>
	</button>
{/snippet}

<div class="layout">
	<header class="header">
		<h1 class="brand"><a href="/">{config.name}</a></h1>
		<nav class="nav" aria-label="Spelopties">
			{@render dialogButton('Hulp', 'circle-question', () => (helpOpen = true))}
			{@render dialogButton('Statistieken', 'chart-column', () => (statsOpen = true))}
			<a class="btn btn--icon" href="/archief" aria-label="Archief">
				<i class="fa-solid fa-calendar-days fa-fw" aria-hidden="true"></i>
			</a>
			{#if dev}
				{@render dialogButton('Dev tools', 'bug', () => (devOpen = true))}
			{/if}
		</nav>
	</header>

	{@render children()}

	<footer class="footer">
		{#if footer}
			{@render footer()}
		{:else}
			Gemaakt door <a href="https://gijs6.nl" target="_blank" rel="noopener noreferrer external"
				>gijs6</a
			>
		{/if}
	</footer>
</div>

<Dialog bind:open={helpOpen} title="Hoe speel je {config.name}?">
	{@render help()}
</Dialog>

<Dialog bind:open={statsOpen} title="Statistieken">
	<StatsView />
</Dialog>

{#if dev}
	<Dialog bind:open={devOpen} title="Dev tools">
		<DevPanel />
	</Dialog>
{/if}

<style>
	.layout {
		display: flex;
		flex-direction: column;
		align-items: center;
		min-height: 100vh;
	}

	.header {
		display: grid;
		grid-template-columns: 1fr auto 1fr;
		align-items: center;
		width: 100%;
		padding: var(--spacing-md) var(--spacing-lg);
		border-bottom: 1px solid var(--color-border);
		background: var(--color-surface);
	}

	.brand {
		grid-column: 2;
		margin: 0;
		text-align: center;
		font-size: var(--font-size-2xl);
		font-weight: var(--font-weight-bold);

		a {
			color: var(--color-fg);
			text-decoration: none;
		}
	}

	.nav {
		grid-column: 3;
		display: flex;
		justify-content: flex-end;
		gap: var(--spacing-xs);
	}

	.footer {
		margin-top: auto;
		padding: var(--spacing-lg);
		font-size: var(--font-size-sm);
		color: var(--color-muted);
		text-align: center;
		width: 100%;
		max-width: var(--board-max-width);
	}

	@media (max-width: 480px) {
		.header {
			grid-template-columns: 1fr auto;
			padding: var(--spacing-sm) var(--spacing-md);
		}

		.brand {
			grid-column: 1;
			text-align: left;
			font-size: var(--font-size-xl);
		}

		.nav {
			grid-column: 2;
		}

		.footer {
			padding: var(--spacing-md) var(--spacing-sm);
		}
	}
</style>
