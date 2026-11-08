<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { formatDate, today } from '../day.ts';
	import type { DayData } from '../types.ts';
	import { useDle } from './context.ts';
	import Play from './Play.svelte';

	let { data }: { data: DayData } = $props();

	const { config } = useDle();

	const href = (date: string) => (date === data.today ? '/' : `/dag/${date}`);

	$effect(() => {
		const check = () => {
			if (document.visibilityState === 'visible' && today(config.timezone) !== data.today) {
				invalidateAll();
			}
		};
		document.addEventListener('visibilitychange', check);
		return () => document.removeEventListener('visibilitychange', check);
	});
</script>

<svelte:head>
	<title>{data.isToday ? 'Vandaag' : `Archief #${data.number}`} - {config.name}</title>
</svelte:head>

{#if !data.isToday}
	<nav class="daybar" aria-label="Dag navigatie">
		<div class="inner">
			<div class="home">
				<a href="/" class="today-link">
					<i class="fa-solid fa-arrow-left fa-fw" aria-hidden="true"></i>
					Vandaag
				</a>
			</div>
			<div class="info">
				<time class="date" datetime={data.date}>{formatDate(data.date, config.locale)}</time>
				<span class="number">#{data.number}</span>
			</div>
			<div class="steps">
				{#if data.prev}
					<a href={href(data.prev)} class="btn btn--icon" rel="prev" aria-label="Vorige dag">
						<i class="fa-solid fa-chevron-left fa-fw" aria-hidden="true"></i>
					</a>
				{/if}
				{#if data.next}
					<a href={href(data.next)} class="btn btn--icon" rel="next" aria-label="Volgende dag">
						<i class="fa-solid fa-chevron-right fa-fw" aria-hidden="true"></i>
					</a>
				{/if}
			</div>
		</div>
	</nav>
{/if}

{#key data.date}
	<Play {data} />
{/key}

<style>
	.daybar {
		width: 100%;
		background: var(--color-surface);
		border-bottom: 1px solid var(--color-border);
		display: flex;
		justify-content: center;
	}

	.inner {
		display: grid;
		grid-template-columns: 1fr auto 1fr;
		align-items: center;
		width: 100%;
		max-width: var(--board-max-width);
		padding: var(--spacing-sm) var(--spacing-md);
	}

	.today-link {
		display: inline-flex;
		align-items: center;
		gap: var(--spacing-xs);
		width: fit-content;
		height: var(--icon-btn-size);
		padding: 0 var(--spacing-sm);
		border: 1px solid var(--color-border);
		border-radius: var(--radius);
		color: var(--color-fg);
		font-size: var(--font-size-sm);
		font-weight: var(--font-weight-semibold);
		text-decoration: none;
		transition:
			background var(--transition-fast),
			border-color var(--transition-fast);

		&:hover {
			background: var(--color-surface-hover);
			border-color: var(--color-border-strong);
			color: var(--color-fg);
		}
	}

	.info {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 1px;
	}

	.date {
		font-family: var(--font-family-mono);
		font-weight: var(--font-weight-semibold);
	}

	.number {
		font-size: var(--font-size-xs);
		color: var(--color-muted);
	}

	.steps {
		display: flex;
		justify-content: flex-end;
		gap: var(--spacing-2xs);
	}
</style>
