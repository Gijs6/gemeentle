<script lang="ts">
	import { shareText } from '../share.ts';
	import type { Board } from '../types.ts';
	import { useDle } from './context.ts';

	let { board }: { board: Board } = $props();

	const { config } = useDle();

	let copied = $state(false);

	async function share() {
		try {
			await navigator.clipboard.writeText(shareText(config, board));
			copied = true;
			setTimeout(() => (copied = false), 2000);
		} catch {}
	}

	const count = $derived(board.guesses.length);
</script>

<section class="result result--{board.status}" aria-live="polite" aria-atomic="true">
	{#if board.status === 'won'}
		<div class="header">
			<i class="fa-solid fa-circle-check icon" aria-hidden="true"></i>
			<p class="title">Gewonnen!</p>
		</div>
		<p class="answer"><strong>{board.answer}</strong></p>
		<p class="sub">In {count} {count === 1 ? 'poging' : 'pogingen'}</p>
	{:else}
		<div class="header">
			<i class="fa-solid fa-circle-xmark icon" aria-hidden="true"></i>
			<p class="title">Verloren</p>
		</div>
		<p class="sub">Het antwoord was:</p>
		<p class="answer"><strong>{board.answer}</strong></p>
	{/if}
	<button type="button" class="btn share" onclick={share}>
		{copied ? 'Gekopieerd!' : 'Kopieer resultaat'}
	</button>
</section>

<style>
	.result {
		animation: result-in 0.35s cubic-bezier(0.34, 1.56, 0.64, 1);
		width: 100%;
		padding: var(--spacing-xl) var(--spacing-lg);
		border-radius: var(--radius);
		text-align: center;
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--spacing-xs);

		&.result--won {
			background: var(--color-success-bg);
			border: 1px solid var(--color-success-border);
			color: var(--color-success-fg);
		}

		&.result--lost {
			background: var(--color-warning-bg);
			border: 1px solid var(--color-warning-border);
			color: var(--color-warning-fg);
		}
	}

	.header {
		display: flex;
		align-items: center;
		gap: var(--spacing-sm);
	}

	.title,
	.answer {
		margin: 0;
		font-weight: var(--font-weight-bold);
		font-family: var(--font-family-mono);
	}

	.title {
		font-size: var(--font-size-3xl);
		line-height: 1;
	}

	.answer {
		font-size: var(--font-size-2xl);
	}

	.icon {
		font-size: var(--font-size-4xl);
		line-height: 1;
	}

	.sub {
		margin: var(--spacing-sm) 0 0;
		font-size: var(--font-size-sm);
		opacity: 0.75;
	}

	.share {
		margin-top: var(--spacing-xs);
		background: transparent;
		border-color: currentcolor;
		color: inherit;
		font-size: var(--font-size-sm);
		opacity: 0.8;

		&:hover {
			opacity: 1;
			background: rgba(0, 0, 0, 0.06);
			color: inherit;
		}
	}

	@keyframes result-in {
		from {
			opacity: 0;
			scale: 0.95;
			translate: 0 6px;
		}
	}
</style>
