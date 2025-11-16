<script lang="ts">
	/**
	 * Card Component
	 * Container component with consistent styling
	 */

	export let padding: 'sm' | 'md' | 'lg' = 'md';
	export let hoverable = false;
	export let clickable = false;

	const paddingClasses = {
		sm: 'card--padding-sm',
		md: 'card--padding-md',
		lg: 'card--padding-lg'
	};
</script>

<div
	class="card {paddingClasses[padding]} {hoverable ? 'card--hoverable' : ''} {clickable
		? 'card--clickable'
		: ''}"
	on:click
	role={clickable ? 'button' : undefined}
	tabindex={clickable ? 0 : undefined}
	on:keydown={(e) => {
		if (clickable && (e.key === 'Enter' || e.key === ' ')) {
			e.preventDefault();
			e.currentTarget.click();
		}
	}}
>
	<slot />
</div>

<style>
	.card {
		background: white;
		border-radius: 8px;
		box-shadow: 0 1px 3px 0 rgb(0 0 0 / 0.1);
		transition:
			box-shadow 0.2s,
			transform 0.2s;
	}

	.card--padding-sm {
		padding: var(--spacing-3);
	}

	.card--padding-md {
		padding: var(--spacing-4);
	}

	.card--padding-lg {
		padding: var(--spacing-6);
	}

	.card--hoverable:hover {
		box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1);
	}

	.card--clickable {
		cursor: pointer;
	}

	.card--clickable:hover {
		box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1);
		transform: translateY(-1px);
	}

	.card--clickable:active {
		transform: translateY(0);
	}

	.card--clickable:focus-visible {
		outline: 2px solid var(--color-primary);
		outline-offset: 2px;
	}
</style>
