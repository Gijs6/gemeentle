<script lang="ts">
	import '../theme.css';
	import { Shell } from 'dle/ui';
	import { config } from '#lib/config.ts';
	import Help from '#lib/Help.svelte';

	let { data, children } = $props();
</script>

<Shell {config} names={data.names}>
	{#snippet help()}
		<Help />
	{/snippet}
	{@render children()}
</Shell>
