<script lang="ts">
	import { addDays, formatDate, weekday } from '../day.ts';
	import { useDle } from './context.ts';

	let { data }: { data: { today: string } } = $props();

	const { config, store } = useDle();

	const WEEKDAYS = ['ma', 'di', 'wo', 'do', 'vr', 'za', 'zo'];

	interface Month {
		key: string;
		first: string;
		offset: number;
		days: string[];
	}

	const months = $derived.by(() => {
		const result: Month[] = [];
		for (let date = config.epoch; date <= data.today; date = addDays(date, 1)) {
			const key = date.slice(0, 7);
			if (result[0]?.key !== key) {
				result.unshift({ key, first: date, offset: weekday(date), days: [] });
			}
			result[0].days.push(date);
		}
		return result;
	});

	function describe(date: string) {
		const record = store.record(date);
		const day = formatDate(date, config.locale);
		if (!record) return { cls: 'unplayed', label: `${day}, niet gespeeld`, mark: '' };
		const late = record.finishedOn !== null && record.finishedOn !== date;
		if (record.status === 'won') {
			const pogingen = record.guesses === 1 ? 'poging' : 'pogingen';
			return {
				cls: late ? 'won late' : 'won',
				label: `${day}, gewonnen in ${record.guesses} ${pogingen}${late ? ' (later gespeeld)' : ''}`,
				mark: String(record.guesses)
			};
		}
		if (record.status === 'lost') {
			return { cls: late ? 'lost late' : 'lost', label: `${day}, verloren`, mark: '✗' };
		}
		return { cls: 'playing', label: `${day}, bezig`, mark: '…' };
	}
</script>

<svelte:head>
	<title>Archief - {config.name}</title>
</svelte:head>

<main class="archive">
	<h2 class="title">Archief</h2>
	<p class="legend">
		<span class="swatch won"></span> gewonnen
		<span class="swatch won late"></span> later gewonnen
		<span class="swatch lost"></span> verloren
	</p>
	{#each months as month (month.key)}
		<section class="month">
			<h3 class="month-title">
				{formatDate(month.first, config.locale, { month: 'long', year: 'numeric' })}
			</h3>
			<ol class="grid">
				{#each WEEKDAYS as name (name)}
					<li class="weekday" aria-hidden="true">{name}</li>
				{/each}
				{#each { length: month.offset }, i (i)}
					<li aria-hidden="true"></li>
				{/each}
				{#each month.days as date (date)}
					{@const d = describe(date)}
					<li>
						<a
							href={date === data.today ? '/' : `/dag/${date}`}
							class="cell {d.cls}"
							class:today={date === data.today}
							aria-label={d.label}
						>
							<span class="day" aria-hidden="true">{Number(date.slice(8))}</span>
							{#if d.mark}<span class="mark" aria-hidden="true">{d.mark}</span>{/if}
						</a>
					</li>
				{/each}
			</ol>
		</section>
	{/each}
</main>

<style>
	.archive {
		width: 100%;
		max-width: 24rem;
		padding: var(--spacing-xl) var(--spacing-md) var(--spacing-3xl);
	}

	.title {
		text-align: center;
	}

	.legend {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: center;
		gap: var(--spacing-2xs) var(--spacing-sm);
		font-size: var(--font-size-xs);
		color: var(--color-muted);
	}

	.swatch {
		display: inline-block;
		width: 0.75rem;
		height: 0.75rem;
		border-radius: 2px;
		border: 1px solid;
	}

	.month + .month {
		margin-top: var(--spacing-lg);
	}

	.month-title {
		text-transform: capitalize;
		font-size: var(--font-size-sm);
		color: var(--color-muted);
		margin-bottom: var(--spacing-xs);
	}

	.grid {
		display: grid;
		grid-template-columns: repeat(7, 1fr);
		gap: var(--spacing-2xs);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.weekday {
		text-align: center;
		font-size: var(--font-size-xs);
		color: var(--color-muted);
		font-weight: var(--font-weight-semibold);
		padding-bottom: var(--spacing-3xs);
	}

	.cell {
		aspect-ratio: 1;
		border-radius: var(--radius);
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		text-decoration: none;
		border: 1px solid var(--color-border);
		background: var(--color-surface);
		color: var(--color-fg);
		transition: background var(--transition-faster);

		&:hover {
			background: var(--color-surface-hover);
			color: var(--color-fg);
		}

		&.today {
			outline: 2px solid var(--color-accent);
			outline-offset: 1px;
		}
	}

	.won {
		background: var(--color-success-bg);
		border-color: var(--color-success-border);
		color: var(--color-success-fg);

		&:hover {
			background: var(--color-success-bg-hover);
			color: var(--color-success-fg);
		}
	}

	.lost {
		background: var(--color-warning-bg);
		border-color: var(--color-warning-border);
		color: var(--color-warning-fg);

		&:hover {
			background: var(--color-warning-bg-hover);
			color: var(--color-warning-fg);
		}
	}

	.late {
		border-style: dashed;
	}

	.playing {
		border-color: var(--color-accent);
	}

	.day {
		font-family: var(--font-family-mono);
		font-size: var(--font-size-xs);
		font-weight: var(--font-weight-semibold);
		line-height: 1;
	}

	.mark {
		font-size: 0.6rem;
		line-height: 1;
		margin-top: var(--spacing-3xs);
	}
</style>
