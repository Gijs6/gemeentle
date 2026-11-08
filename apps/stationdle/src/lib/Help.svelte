<script lang="ts">
	import { config } from '#lib/config.ts';
</script>

<p>Raad het Nederlandse treinstation van de dag. Je hebt maximaal {config.maxGuesses} pogingen.</p>
<p>
	Bij elke foute gok zie je hoe ver je gok van het station ligt, in welke richting je moet zoeken en
	of de provincie klopt. Na elke foute gok krijg je ook een extra hint.
</p>
<p class="footer">{config.text.daily}</p>

<style>
	.footer {
		font-size: var(--font-size-sm);
		color: var(--color-muted);
	}
</style>
