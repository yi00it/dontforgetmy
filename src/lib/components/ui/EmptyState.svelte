<script lang="ts">
	/**
	 * Empty State Component
	 * Displays when there's no data to show
	 */

	export let title = 'No items found';
	export let description = '';
	export let icon = '📭';
</script>

<div class="empty-state">
	<div class="empty-state__icon">{icon}</div>
	<h3 class="empty-state__title">{title}</h3>
	{#if description}
		<p class="empty-state__description">{description}</p>
	{/if}
	{#if $$slots.action}
		<div class="empty-state__action">
			<slot name="action" />
		</div>
	{/if}
</div>

<style>
	.empty-state {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		padding: var(--spacing-12);
		text-align: center;
	}

	.empty-state__icon {
		font-size: 4rem;
		margin-bottom: var(--spacing-4);
		opacity: 0.6;
	}

	.empty-state__title {
		font-size: var(--font-xl);
		font-weight: 600;
		color: var(--color-gray-900);
		margin: 0 0 var(--spacing-2);
	}

	.empty-state__description {
		font-size: var(--font-base);
		color: var(--color-gray-600);
		max-width: 400px;
		margin: 0 0 var(--spacing-6);
		line-height: 1.5;
	}

	.empty-state__action {
		margin-top: var(--spacing-4);
	}
</style>
