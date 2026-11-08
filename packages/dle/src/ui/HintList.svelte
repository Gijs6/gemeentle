<script lang="ts">
	import type { Fact, Hint } from '../types.ts';
	import { useDle } from './context.ts';

	let { hints, freshFrom }: { hints: Hint[]; freshFrom: number } = $props();

	const { config, components } = useDle();

	const number = $derived(new Intl.NumberFormat(config.locale, { maximumFractionDigits: 2 }));
</script>

{#snippet value(fact: Fact)}
	{#if fact.value === null || fact.value === ''}
		Onbekend
	{:else}
		{#if typeof fact.value === 'number'}
			<data value={fact.value}>{number.format(fact.value)}</data>
		{:else}
			{fact.value}
		{/if}
		{#if fact.unit}<span class="unit">{fact.unit}</span>{/if}
	{/if}
{/snippet}

{#snippet single(fact: Fact)}
	<dl class="fact">
		<dt class="label">{fact.label}</dt>
		<dd class="value">{@render value(fact)}</dd>
	</dl>
{/snippet}

<ol class="hints" aria-label="Hints">
	{#each hints as hint, i (i)}
		<li class="hint hint--{hint.kind}" class:fresh={i >= freshFrom}>
			{#if hint.kind === 'images' && !hint.images.length}
				{@render single({ label: hint.label, value: null })}
			{:else if hint.kind === 'images'}
				<div class="images images--{hint.variant}" role="group" aria-label={hint.label}>
					{#each hint.images as image (image.src)}
						<figure>
							<img src={image.src} alt={image.alt} loading="lazy" decoding="async" />
						</figure>
					{/each}
				</div>
			{:else if hint.kind === 'fact'}
				{@render single(hint.fact)}
			{:else if hint.kind === 'facts'}
				<dl class="facts" style:--columns={hint.facts.length}>
					{#each hint.facts as fact (fact.label)}
						<div class="fact">
							<dt class="label">{fact.label}</dt>
							<dd class="value">{@render value(fact)}</dd>
						</div>
					{/each}
				</dl>
			{:else if hint.kind === 'list'}
				<dl class="fact">
					<dt class="label">{hint.label}</dt>
					<dd class="value value--list">
						{#if hint.items.length}
							<ul aria-label={hint.label}>
								{#each hint.items as item (item)}<li>{item}</li>{/each}
							</ul>
						{:else}
							Geen
						{/if}
					</dd>
				</dl>
			{:else if hint.kind === 'custom'}
				{@const Custom = components[hint.component]}
				{#if Custom}<Custom data={hint.data} />{/if}
			{/if}
		</li>
	{/each}
</ol>

<style>
	.hints {
		display: flex;
		flex-direction: column;
		gap: var(--spacing-sm);
		width: 100%;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.hint {
		border: 1px solid var(--color-border);
		border-radius: var(--radius);
		overflow: hidden;
		background: var(--color-surface);

		&.fresh {
			animation: hint-in 0.3s ease-out;
		}
	}

	.images {
		display: flex;
		align-items: center;
		justify-content: center;

		img {
			width: auto;
			object-fit: contain;
			background: var(--color-image-bg);
		}

		&.images--row {
			gap: var(--spacing-xl);
			padding: var(--spacing-lg);

			img {
				height: 7rem;
			}
		}

		&.images--feature {
			padding: var(--spacing-md);
			background: var(--color-map-bg);

			img {
				max-height: 17rem;
				border-radius: var(--radius);
			}
		}
	}

	dl {
		margin: 0;
		width: 100%;
	}

	.fact {
		display: flex;
		flex-direction: column;
		gap: var(--spacing-3xs);
		padding: var(--spacing-sm) var(--spacing-md);
	}

	.facts {
		display: grid;
		grid-template-columns: repeat(var(--columns), 1fr);

		.fact + .fact {
			border-left: 1px solid var(--color-border);
		}
	}

	.label {
		font-size: var(--font-size-sm);
		font-weight: var(--font-weight-semibold);
		color: var(--color-muted);
	}

	.value {
		margin: 0;
		font-weight: var(--font-weight-semibold);
		font-size: var(--font-size-lg);

		&.value--list {
			font-size: var(--font-size-md);
			line-height: 1.5;
		}

		ul {
			list-style: none;
			padding: 0;
			margin: 0;
		}

		li {
			display: inline;

			&:not(:last-child)::after {
				content: ', ';
			}
		}
	}

	.unit {
		font-size: var(--font-size-sm);
		color: var(--color-muted);
	}

	@keyframes hint-in {
		from {
			opacity: 0;
			translate: 0 -10px;
		}
	}
</style>
