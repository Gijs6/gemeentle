<script lang="ts">
	import type { Snippet } from 'svelte';

	let {
		open = $bindable(false),
		title,
		children
	}: { open?: boolean; title: string; children: Snippet } = $props();

	const id = $props.id();
	let dialog: HTMLDialogElement;

	$effect(() => {
		if (open && !dialog.open) dialog.showModal();
		else if (!open && dialog.open) dialog.close();
	});
</script>

<dialog
	bind:this={dialog}
	aria-labelledby="{id}-title"
	onclose={() => (open = false)}
	onclick={(event) => {
		if (event.target === dialog) dialog.close();
	}}
>
	<header>
		<h2 id="{id}-title">{title}</h2>
		<button
			type="button"
			class="close"
			title="Sluiten"
			aria-label="Sluiten"
			onclick={() => dialog.close()}
		>
			<i class="fa-solid fa-xmark fa-fw" aria-hidden="true"></i>
		</button>
	</header>
	<div class="body">
		{#if open}
			{@render children()}
		{/if}
	</div>
</dialog>

<style>
	dialog {
		padding: 0;
		border: 1px solid var(--color-border);
		border-radius: calc(var(--radius) * 2);
		background: var(--color-surface);
		color: var(--color-fg);
		max-width: 30rem;
		width: calc(100% - var(--spacing-xl));
		box-shadow: var(--shadow-sm);

		&::backdrop {
			background: var(--color-backdrop);
			backdrop-filter: blur(2px);
		}
	}

	header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--spacing-md);
		padding: var(--spacing-md) var(--spacing-lg);
		border-bottom: 1px solid var(--color-border);

		h2 {
			margin: 0;
			font-size: inherit;
		}
	}

	.body {
		padding: var(--spacing-lg);

		:global(p:last-child) {
			margin-bottom: 0;
		}
	}

	.close {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		width: 1.75rem;
		height: 1.75rem;
		padding: 0;
		background: none;
		border: none;
		border-radius: var(--radius);
		color: var(--color-muted);
		font-size: var(--font-size-lg);
		line-height: 1;
		cursor: pointer;
		flex-shrink: 0;

		&:hover {
			color: var(--color-fg);
			background: var(--color-surface-hover);
		}

		&:focus-visible {
			outline: 2px solid var(--color-accent);
			outline-offset: 2px;
		}
	}
</style>
