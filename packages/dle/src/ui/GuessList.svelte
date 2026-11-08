<script lang="ts">
	import type { Guess } from '../types.ts';
	import { useDle } from './context.ts';

	let { guesses, freshFrom }: { guesses: Guess[]; freshFrom: number } = $props();

	const { config, components } = useDle();

	const km = $derived(new Intl.NumberFormat(config.locale, { maximumFractionDigits: 0 }));
</script>

{#if guesses.length}
	<ol class="guesses" aria-label="Foute gokken">
		{#each guesses as guess, i (guess.name)}
			<li class="guess" class:fresh={i >= freshFrom}>
				<span class="name">
					<i class="fa-solid fa-xmark fa-fw icon" aria-hidden="true"></i>
					<s>{guess.name}</s>
				</span>
				{#if guess.feedback.length}
					<ul class="feedback">
						{#each guess.feedback as item, j (j)}
							{#if item.kind === 'distance'}
								<li class="chip">
									<span>{km.format(item.km)} km</span>
									<i
										class="fa-solid fa-arrow-up fa-fw"
										style:rotate="{item.bearing}deg"
										aria-label="richting {Math.round(item.bearing)}°"
									></i>
								</li>
							{:else if item.kind === 'match'}
								<li class="chip" class:match={item.match}>
									<span class="visually-hidden">{item.label}:</span>
									{item.value}
									<i
										class="fa-solid fa-fw {item.match ? 'fa-check' : 'fa-xmark'}"
										aria-label={item.match ? 'klopt' : 'klopt niet'}
									></i>
								</li>
							{:else if item.kind === 'custom'}
								{@const Custom = components[item.component]}
								{#if Custom}<li><Custom data={item.data} /></li>{/if}
							{/if}
						{/each}
					</ul>
				{/if}
			</li>
		{/each}
	</ol>
{/if}

<style>
	.guesses {
		display: flex;
		flex-direction: column;
		gap: var(--spacing-2xs);
		width: 100%;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.guess {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--spacing-xs) var(--spacing-sm);
		padding: var(--spacing-xs) var(--spacing-md);
		border: 1px solid var(--color-danger-border);
		border-radius: var(--radius);
		background: var(--color-danger-bg);
		color: var(--color-danger-fg);
		font-weight: var(--font-weight-semibold);

		&.fresh {
			animation: guess-in 0.25s ease-out;
		}
	}

	.name {
		display: flex;
		align-items: center;
		gap: var(--spacing-sm);

		s {
			text-decoration-color: var(--color-danger-border);
		}
	}

	.icon {
		font-size: var(--font-size-sm);
		color: var(--color-danger-icon);
	}

	.feedback {
		display: flex;
		flex-wrap: wrap;
		gap: var(--spacing-2xs);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.chip {
		display: inline-flex;
		align-items: center;
		gap: var(--spacing-2xs);
		padding: var(--spacing-3xs) var(--spacing-xs);
		border: 1px solid var(--color-border);
		border-radius: var(--radius);
		background: var(--color-surface);
		color: var(--color-fg);
		font-size: var(--font-size-sm);

		&.match {
			border-color: var(--color-success-border);
			background: var(--color-success-bg);
			color: var(--color-success-fg);
		}
	}

	@keyframes guess-in {
		from {
			opacity: 0;
			translate: -8px 0;
		}
	}
</style>
