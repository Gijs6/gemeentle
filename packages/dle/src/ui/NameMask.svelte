<script lang="ts">
	import type { Board, MaskToken } from '../types.ts';
	import { useDle } from './context.ts';

	let { board }: { board: Board } = $props();

	const { config } = useDle();

	const words = $derived.by(() => {
		const result: MaskToken[][] = [[]];
		for (const token of board.mask ?? []) {
			if (token.type === 'space') result.push([]);
			else result[result.length - 1].push(token);
		}
		return result;
	});

	const letters = $derived((board.mask ?? []).filter((t) => t.type === 'letter'));
	const revealed = $derived(letters.filter((t) => t.char !== null).length);

	const label = $derived(
		board.answer
			? `${config.text.label}: ${board.answer}`
			: `${config.text.label} met ${letters.length} letters` +
					(revealed ? `, ${revealed} letter${revealed === 1 ? '' : 's'} onthuld` : '')
	);
</script>

{#if board.answer || board.mask}
	<div class="name" aria-live="polite" aria-atomic="true" role="img" aria-label={label}>
		{#if board.answer}
			<span class="answer">{board.answer}</span>
		{:else}
			{#each words as word, w (w)}
				{#if w > 0}<span class="gap"></span>{/if}
				<span class="word">
					{#each word as token, i (i)}
						{#if token.type === 'mark'}
							<span class="mark">{token.char}</span>
						{:else if token.type === 'letter'}
							<span class="slot" class:revealed={token.char !== null}>{token.char ?? ''}</span>
						{/if}
					{/each}
				</span>
			{/each}
		{/if}
	</div>
{/if}

<style>
	.name {
		display: flex;
		gap: var(--spacing-2xs);
		align-items: flex-end;
		justify-content: center;
		flex-wrap: wrap;
		width: 100%;
		font-family: var(--font-family-mono);
		font-size: var(--font-size-2xl);
		font-weight: var(--font-weight-bold);
	}

	.word {
		display: flex;
		gap: var(--spacing-2xs);
		align-items: flex-end;
	}

	.slot:not(.revealed)::before {
		content: '_';
	}

	.mark {
		line-height: 1;
		color: var(--color-muted);
		font-weight: var(--font-weight-regular);
		padding-bottom: var(--spacing-2xs);
	}

	.gap {
		width: var(--spacing-sm);
	}

	.answer {
		color: var(--color-accent-strong);
		text-align: center;
	}

	@media (max-width: 480px) {
		.name {
			font-size: var(--font-size-xl);
		}
	}
</style>
