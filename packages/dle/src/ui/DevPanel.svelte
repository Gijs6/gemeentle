<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { today } from '../day.ts';
	import { setDevAnswer } from './api.ts';
	import { useDle } from './context.ts';
	import GuessForm from './GuessForm.svelte';

	const { config, store } = useDle();

	let status = $state('');

	async function setAnswer(name: string | null) {
		const answer = await setDevAnswer(name);
		store.forget(today(config.timezone));
		await invalidateAll();
		status = answer ? `Antwoord van vandaag: ${answer}` : 'Normaal antwoord hersteld';
		return answer !== null;
	}

	function clearToday() {
		store.forget(today(config.timezone));
		status = 'Spel van vandaag gewist';
	}

	function clearAll() {
		store.forget();
		status = 'Alle lokale gegevens gewist';
	}
</script>

<div class="section">
	<button type="button" class="btn full" onclick={clearToday}>Wis spel van vandaag</button>
</div>
<div class="section">
	<button type="button" class="btn btn--danger full" onclick={clearAll}>Wis alles</button>
</div>
<div class="section">
	<p class="label">Simuleer antwoord van vandaag</p>
	<GuessForm id="dev-answer" onguess={setAnswer} submitLabel="Ga" autofocus={false} />
	<button type="button" class="btn btn--ghost full reset" onclick={() => setAnswer(null)}>
		Herstel normaal antwoord
	</button>
</div>
{#if status}
	<p class="status" role="status">{status}</p>
{/if}

<style>
	.section + .section {
		margin-top: var(--spacing-md);
		padding-top: var(--spacing-md);
		border-top: 1px solid var(--color-border);
	}

	.label {
		font-size: var(--font-size-sm);
		font-weight: var(--font-weight-semibold);
		color: var(--color-muted);
		margin-bottom: var(--spacing-xs);
	}

	.full {
		width: 100%;
	}

	.reset {
		margin-top: var(--spacing-xs);
	}

	.status {
		margin: var(--spacing-md) 0 0;
		font-size: var(--font-size-sm);
		color: var(--color-muted);
	}
</style>
