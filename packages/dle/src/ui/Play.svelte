<script lang="ts">
	import type { DayData } from '../types.ts';
	import { sendGuess } from './api.ts';
	import { useDle } from './context.ts';
	import Countdown from './Countdown.svelte';
	import GuessForm from './GuessForm.svelte';
	import GuessList from './GuessList.svelte';
	import HintList from './HintList.svelte';
	import NameMask from './NameMask.svelte';
	import Result from './Result.svelte';

	let { data }: { data: DayData } = $props();

	const { config, store } = useDle();

	const board = $derived(store.board(data.date) ?? data.initial);
	const playing = $derived(board.status === 'playing');
	const wrong = $derived(board.status === 'won' ? board.guesses.slice(0, -1) : board.guesses);

	type Problem = 'invalid' | 'duplicate' | 'network';

	let error = $state<Problem | null>(null);
	let pending = $state(false);
	let fresh = $state({ hints: Infinity, guesses: Infinity });

	const messages: Record<Problem, string> = {
		invalid: config.text.invalid,
		duplicate: config.text.duplicate,
		network: 'Er ging iets mis. Probeer het opnieuw.'
	};

	async function guess(name: string): Promise<boolean> {
		pending = true;
		error = null;
		const before = board;
		try {
			const outcome = await sendGuess(before, name);
			if (outcome.error === 'invalid' || outcome.error === 'duplicate') {
				error = outcome.error;
				return false;
			}
			fresh = { hints: before.hints.length, guesses: before.guesses.length };
			store.save(outcome.board);
			return true;
		} catch {
			error = 'network';
			return false;
		} finally {
			pending = false;
		}
	}
</script>

<main class="board">
	<NameMask {board} />

	<div class="columns">
		<div class="column">
			<HintList hints={board.hints} freshFrom={fresh.hints} />
		</div>

		<div class="column">
			{#if playing}
				<div
					class="dots"
					role="status"
					aria-live="polite"
					aria-atomic="true"
					aria-label="{config.maxGuesses - board.guesses.length} pogingen over"
				>
					{#each { length: config.maxGuesses }, i (i)}
						<span class="dot" class:used={i < board.guesses.length} aria-hidden="true"></span>
					{/each}
				</div>
			{/if}

			<GuessList guesses={wrong} freshFrom={fresh.guesses} />

			{#if playing}
				{#if error}
					<p class="error" role="alert">{messages[error]}</p>
				{/if}
				<GuessForm onguess={guess} {pending} exclude={board.guesses.map((g) => g.name)} />
			{:else}
				<Result {board} />
			{/if}
		</div>
	</div>

	{#if !playing && data.isToday}
		<Countdown />
	{/if}
</main>

<style>
	.board {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--spacing-lg);
		width: 100%;
		max-width: var(--board-max-width);
		padding: var(--spacing-xl) var(--spacing-md) var(--spacing-3xl) var(--spacing-sm);
	}

	.columns,
	.column {
		display: flex;
		flex-direction: column;
		gap: var(--spacing-lg);
		width: 100%;
	}

	.dots {
		display: flex;
		gap: var(--spacing-xs);
		justify-content: center;
	}

	.dot {
		width: var(--spacing-md);
		height: var(--spacing-md);
		border-radius: 50%;
		background: var(--color-border);
		transition: background 0.2s ease;

		&.used {
			background: var(--color-muted);
		}
	}

	.error {
		margin: 0;
		padding: var(--spacing-xs) var(--spacing-md);
		border: 1px solid var(--color-warning-border);
		border-radius: var(--radius);
		background: var(--color-warning-bg);
		color: var(--color-warning-fg);
		font-size: var(--font-size-sm);
		text-align: center;
		width: 100%;
	}

	@media (min-width: 768px) {
		.board {
			max-width: var(--board-wide-max-width);
			padding: var(--spacing-xl) var(--spacing-lg) var(--spacing-3xl);
		}

		.columns {
			display: grid;
			grid-template-columns: 1fr 1fr;
			gap: var(--spacing-xl);
			align-items: start;
		}
	}

	@media (max-width: 480px) {
		.board {
			padding: var(--spacing-md) var(--spacing-sm) var(--spacing-3xl);
		}
	}
</style>
