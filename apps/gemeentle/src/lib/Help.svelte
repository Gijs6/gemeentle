<script lang="ts">
	import { config } from '#lib/config.ts';

	const hints = [
		'Vlag en gemeentewapen',
		'Burgemeester',
		'Aantal inwoners en oppervlakte',
		'Provincie',
		'Kaart van de gemeente',
		'Buurgemeenten'
	];

	const link = { target: '_blank', rel: 'noopener noreferrer external' };
</script>

<p>Raad de Nederlandse gemeente van de dag. Je hebt maximaal {config.maxGuesses} pogingen.</p>
<p>Na elke foute gok krijg je een extra hint:</p>
<ol class="hints">
	{#each hints as hint, i (hint)}
		<li class="hint">
			<span class="number" aria-hidden="true">{i + 1}</span>
			{hint}
		</li>
	{/each}
</ol>
<p class="footer">{config.text.daily}</p>
<p class="footer">
	Gemaakt door <a href="https://gijs6.nl" {...link}>gijs6</a>. Broncode op
	<a href="https://github.com/Gijs6/gemeentle" {...link}>GitHub</a>,
	<a href="https://gitlab.com/ggijs/gemeentle" {...link}>GitLab</a> en
	<a href="https://codeberg.org/Gijs6/gemeentle" {...link}>Codeberg</a>.
</p>

<style>
	.hints {
		display: flex;
		flex-direction: column;
		gap: var(--spacing-xs);
		margin: var(--spacing-md) 0 0;
		padding: 0;
		list-style: none;
	}

	.hint {
		display: flex;
		align-items: center;
		gap: var(--spacing-sm);
		padding: var(--spacing-xs) var(--spacing-sm);
		border: 1px solid var(--color-border);
		border-radius: var(--radius);
		background: var(--color-bg);
		font-size: var(--font-size-sm);
	}

	.number {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 1.5rem;
		height: 1.5rem;
		border-radius: 50%;
		background: var(--color-accent-soft);
		color: var(--color-accent-strong);
		font-family: var(--font-family-mono);
		font-weight: var(--font-weight-bold);
		font-size: var(--font-size-xs);
		flex-shrink: 0;
	}

	.footer {
		margin-top: var(--spacing-md);
		margin-bottom: 0;
		font-size: var(--font-size-sm);
		color: var(--color-muted);
	}
</style>
