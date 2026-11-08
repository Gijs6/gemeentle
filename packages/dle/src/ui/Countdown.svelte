<script lang="ts">
	import { invalidateAll } from '$app/navigation';
	import { nextDayStart } from '../day.ts';
	import { useDle } from './context.ts';

	const { config } = useDle();

	let remaining = $state<number | null>(null);

	$effect(() => {
		const target = nextDayStart(config.timezone);
		const tick = () => {
			remaining = Math.max(0, target - Date.now());
			if (remaining === 0) {
				clearInterval(timer);
				invalidateAll();
			}
		};
		const timer = setInterval(tick, 1000);
		tick();
		return () => clearInterval(timer);
	});

	const pad = (n: number) => String(n).padStart(2, '0');

	const text = $derived.by(() => {
		if (remaining === null) return '--:--:--';
		const seconds = Math.ceil(remaining / 1000);
		return `${pad(Math.floor(seconds / 3600))}:${pad(Math.floor((seconds % 3600) / 60))}:${pad(seconds % 60)}`;
	});
</script>

<div class="countdown">
	<p class="label" id="countdown-label">{config.text.next}</p>
	<output class="value" role="timer" aria-live="off" aria-labelledby="countdown-label"
		>{text}</output
	>
</div>

<style>
	.countdown {
		text-align: center;
		padding: var(--spacing-md) 0;
	}

	.label {
		margin: 0 0 var(--spacing-2xs);
		font-size: var(--font-size-sm);
		color: var(--color-muted);
	}

	.value {
		font-family: var(--font-family-mono);
		font-size: var(--font-size-2xl);
		font-weight: var(--font-weight-bold);
	}
</style>
