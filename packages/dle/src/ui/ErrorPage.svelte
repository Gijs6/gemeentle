<script lang="ts">
	import { page } from '$app/state';
	import { useDle } from './context.ts';

	const { config } = useDle();

	const title = $derived(page.status === 404 ? 'Niet gevonden' : 'Er ging iets mis');
	const description = $derived(
		page.status === 404
			? 'Deze pagina bestaat niet.'
			: 'Er is iets misgegaan. Probeer het later opnieuw.'
	);
</script>

<svelte:head>
	<title>{page.status} {title} - {config.name}</title>
</svelte:head>

<main class="error">
	<p class="code" aria-hidden="true">{page.status}</p>
	<h2 class="title">{title}</h2>
	<p class="description">{description}</p>
	<a href="/" class="btn">Terug naar vandaag</a>
</main>

<style>
	.error {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		flex: 1;
		gap: var(--spacing-sm);
		padding: var(--spacing-xl) var(--spacing-md);
		text-align: center;
	}

	.code,
	.title {
		margin: 0;
		font-family: var(--font-family-mono);
		font-weight: var(--font-weight-bold);
	}

	.code {
		font-size: var(--font-size-4xl);
		color: var(--color-accent);
		line-height: 1;
	}

	.title {
		font-size: var(--font-size-2xl);
	}

	.description {
		margin: 0;
		color: var(--color-muted);
		max-width: 28rem;
	}

	.btn {
		margin-top: var(--spacing-md);
	}
</style>
