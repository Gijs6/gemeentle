<script lang="ts">
	import { canonical, suggest } from '../names.ts';
	import { useDle } from './context.ts';

	let {
		onguess,
		pending = false,
		exclude = [],
		id = 'guess',
		label,
		placeholder,
		submitLabel = 'Raden',
		autofocus = true
	}: {
		onguess: (name: string) => Promise<boolean> | boolean;
		pending?: boolean;
		exclude?: string[];
		id?: string;
		label?: string;
		placeholder?: string;
		submitLabel?: string;
		autofocus?: boolean;
	} = $props();

	const { config, names } = useDle();

	let value = $state('');
	let open = $state(false);
	let active = $state(-1);
	let input: HTMLInputElement;

	const searchable = $derived((value.match(/\p{L}/gu) ?? []).length >= 2);
	const results = $derived(searchable ? suggest(names, value, exclude) : []);

	function show() {
		open = searchable;
		active = -1;
	}

	function close() {
		open = false;
		active = -1;
	}

	async function send(name: string) {
		const guess = canonical(names, name) ?? name.trim();
		if (!guess || pending) return;
		value = guess;
		close();
		if (await onguess(guess)) value = '';
		requestAnimationFrame(() => input?.focus());
	}

	function submit(event: SubmitEvent) {
		event.preventDefault();
		if (open && active >= 0 && results[active]) send(results[active]);
		else if (open && results.length === 1) send(results[0]);
		else send(value);
	}

	function keydown(event: KeyboardEvent) {
		if (event.key === 'ArrowDown') {
			event.preventDefault();
			if (!open) show();
			active = Math.min(active + 1, results.length - 1);
		} else if (event.key === 'ArrowUp') {
			event.preventDefault();
			active = Math.max(active - 1, -1);
		} else if (event.key === 'Escape' || event.key === 'Tab') {
			close();
		}
	}

	$effect(() => {
		if (active >= 0) {
			document.getElementById(`${id}-option-${active}`)?.scrollIntoView({ block: 'nearest' });
		}
	});

	function focusOnMount(node: HTMLInputElement) {
		if (autofocus && !document.querySelector('dialog[open]')) {
			requestAnimationFrame(() => node.focus());
		}
	}
</script>

<form class="form" onsubmit={submit} novalidate>
	<div class="autocomplete">
		<input
			bind:this={input}
			bind:value
			{@attach focusOnMount}
			id="{id}-input"
			name="guess"
			type="text"
			class="input"
			role="combobox"
			aria-label={label ?? config.text.label}
			aria-expanded={open}
			aria-controls="{id}-list"
			aria-autocomplete="list"
			aria-activedescendant={active >= 0 ? `${id}-option-${active}` : undefined}
			placeholder={placeholder ?? config.text.placeholder}
			autocomplete="off"
			autocapitalize="off"
			spellcheck="false"
			readonly={pending}
			oninput={show}
			onfocus={show}
			onblur={close}
			onkeydown={keydown}
		/>
		<ul id="{id}-list" class="list" role="listbox" aria-label="Suggesties" hidden={!open}>
			{#each results as name, i (name)}
				<li
					id="{id}-option-{i}"
					class="option"
					class:active={i === active}
					role="option"
					aria-selected={i === active}
					onmousedown={(event) => {
						event.preventDefault();
						send(name);
					}}
				>
					{name}
				</li>
			{:else}
				<li class="empty" role="option" aria-selected="false" aria-disabled="true">
					{config.text.noResults}
				</li>
			{/each}
		</ul>
	</div>
	<button type="submit" class="btn" class:btn--loading={pending}>{submitLabel}</button>
</form>

<style>
	.form {
		display: flex;
		gap: var(--spacing-xs);
		width: 100%;
	}

	.autocomplete {
		position: relative;
		flex: 1;
	}

	.list {
		position: absolute;
		top: calc(100% + var(--spacing-2xs));
		left: 0;
		right: 0;
		z-index: 10;
		margin: 0;
		padding: var(--spacing-2xs) 0;
		list-style: none;
		background: var(--color-surface);
		border: 1px solid var(--color-border);
		border-radius: var(--radius);
		box-shadow: var(--shadow-dropdown);
		max-height: 16rem;
		overflow-y: auto;
		scrollbar-width: thin;
		scrollbar-color: var(--color-border) transparent;

		&[hidden] {
			display: none;
		}
	}

	.option,
	.empty {
		padding: var(--spacing-xs) var(--spacing-md);
		font-size: var(--font-size-sm);
	}

	.option {
		cursor: pointer;

		&:hover,
		&.active {
			background: var(--color-accent-soft);
			color: var(--color-accent-strong);
		}
	}

	.empty {
		color: var(--color-muted);
		cursor: default;
		font-style: italic;
	}
</style>
