<script lang="ts">
	import { useDle } from './context.ts';

	const { store } = useDle();

	const stats = $derived(store.stats());
	const peak = $derived(Math.max(1, ...stats.distribution, stats.lost));
	const rows = $derived([
		...stats.distribution.map((count, i) => ({ label: String(i + 1), count, lost: false })),
		{ label: '✗', count: stats.lost, lost: true }
	]);
</script>

<dl class="grid">
	<div class="item">
		<dt>Gespeeld</dt>
		<dd>{stats.played}</dd>
	</div>
	<div class="item">
		<dt>Gewonnen</dt>
		<dd>{stats.winRate}%</dd>
	</div>
	<div class="item">
		<dt>Reeks</dt>
		<dd>{stats.currentStreak}</dd>
	</div>
	<div class="item">
		<dt>Record</dt>
		<dd>{stats.bestStreak}</dd>
	</div>
</dl>

<p class="note">Een reeks telt alleen puzzels die je op de dag zelf hebt opgelost.</p>

{#if stats.played}
	<h3 class="heading">Aantal pogingen</h3>
	<ol class="bars">
		{#each rows as row (row.label)}
			<li class="row">
				<span class="row-label" aria-label={row.lost ? 'Verloren' : `${row.label} pogingen`}
					>{row.label}</span
				>
				<span class="bar" class:lost={row.lost} style:--fill={row.count / peak}>
					<span class="count">{row.count}</span>
				</span>
			</li>
		{/each}
	</ol>
{/if}

<style>
	.grid {
		display: grid;
		grid-template-columns: repeat(4, 1fr);
		gap: var(--spacing-sm);
		margin: 0;
		text-align: center;
	}

	.item {
		display: flex;
		flex-direction: column-reverse;
		gap: var(--spacing-3xs);
		padding: var(--spacing-sm);
		background: var(--color-bg);
		border: 1px solid var(--color-border);
		border-radius: var(--radius);

		dd {
			margin: 0;
			font-family: var(--font-family-mono);
			font-size: var(--font-size-2xl);
			font-weight: var(--font-weight-bold);
			color: var(--color-accent);
			line-height: 1;
		}

		dt {
			font-size: var(--font-size-sm);
			color: var(--color-muted);
			line-height: 1.2;
		}
	}

	.note {
		margin: var(--spacing-sm) 0 0;
		font-size: var(--font-size-xs);
		color: var(--color-muted);
		text-align: center;
	}

	.heading {
		margin: var(--spacing-lg) 0 var(--spacing-xs);
		font-size: var(--font-size-sm);
		color: var(--color-muted);
	}

	.bars {
		display: flex;
		flex-direction: column;
		gap: var(--spacing-2xs);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.row {
		display: grid;
		grid-template-columns: 1.25rem 1fr;
		align-items: center;
		gap: var(--spacing-xs);
		font-family: var(--font-family-mono);
		font-size: var(--font-size-sm);
	}

	.row-label {
		text-align: center;
		color: var(--color-muted);
	}

	.bar {
		display: flex;
		justify-content: flex-end;
		min-width: 1.75rem;
		width: calc(var(--fill) * 100%);
		padding: var(--spacing-3xs) var(--spacing-xs);
		border-radius: var(--radius);
		background: var(--color-accent);
		color: var(--color-on-accent);
		font-weight: var(--font-weight-semibold);

		&.lost {
			background: var(--color-muted);
		}
	}
</style>
