<script lang="ts">
	/**
	 * HomeItemCard Component
	 * Displays a single home inventory item
	 */

	import type { HomeItem } from '$lib/types/home';
	import { HomeCategory, HomeItemStatus } from '$lib/types/home';
	import Button from '$lib/components/ui/Button.svelte';
	import {
		calculateHomeItemStatus,
		formatStockLevel,
		formatExpiryDate
	} from '$lib/reminders/home-calculator';

	export let item: HomeItem;
	export let onEdit: ((item: HomeItem) => void) | undefined = undefined;
	export let onDelete: ((item: HomeItem) => void) | undefined = undefined;
	export let onUpdateQuantity: ((item: HomeItem, quantity: number) => void) | undefined =
		undefined;

	$: status = calculateHomeItemStatus(item);
	$: stockLevel = formatStockLevel(item);

	// Category icons
	const categoryIcons: Record<HomeCategory, string> = {
		[HomeCategory.Food]: '🍎',
		[HomeCategory.Beverages]: '🥤',
		[HomeCategory.Cleaning]: '🧹',
		[HomeCategory.Bathroom]: '🚿',
		[HomeCategory.Kitchen]: '🍴',
		[HomeCategory.Baby]: '🍼',
		[HomeCategory.Tools]: '🔧',
		[HomeCategory.Electronics]: '🔌',
		[HomeCategory.Garden]: '🌱',
		[HomeCategory.Other]: '📦'
	};

	// Status colors
	const statusColors: Record<HomeItemStatus, string> = {
		[HomeItemStatus.InStock]: 'var(--color-success)',
		[HomeItemStatus.LowStock]: 'var(--color-warning)',
		[HomeItemStatus.OutOfStock]: 'var(--color-error)',
		[HomeItemStatus.ExpiringSoon]: 'var(--color-warning)',
		[HomeItemStatus.Expired]: 'var(--color-error)'
	};

	// Status labels
	const statusLabels: Record<HomeItemStatus, string> = {
		[HomeItemStatus.InStock]: 'In Stock',
		[HomeItemStatus.LowStock]: 'Low Stock',
		[HomeItemStatus.OutOfStock]: 'Out of Stock',
		[HomeItemStatus.ExpiringSoon]: 'Expiring Soon',
		[HomeItemStatus.Expired]: 'Expired'
	};

	$: icon = categoryIcons[item.category];
	$: statusColor = statusColors[status];
	$: statusLabel = statusLabels[status];
	$: categoryLabel = item.category.charAt(0).toUpperCase() + item.category.slice(1);

	function handleEdit() {
		if (onEdit) onEdit(item);
	}

	function handleDelete() {
		if (onDelete) onDelete(item);
	}

	function handleIncrement() {
		if (onUpdateQuantity) {
			onUpdateQuantity(item, item.quantity + 1);
		}
	}

	function handleDecrement() {
		if (onUpdateQuantity && item.quantity > 0) {
			onUpdateQuantity(item, item.quantity - 1);
		}
	}
</script>

<div class="item-card" class:item-card--alert={status !== HomeItemStatus.InStock}>
	<div class="item-card__header">
		<div class="item-card__icon">{icon}</div>
		<div class="item-card__info">
			<h3 class="item-card__name">{item.name}</h3>
			<p class="item-card__category">{categoryLabel}</p>
		</div>
		<div class="item-card__actions">
			{#if onEdit}
				<Button variant="ghost" size="sm" on:click={handleEdit}>✏️</Button>
			{/if}
			{#if onDelete}
				<Button variant="ghost" size="sm" on:click={handleDelete}>🗑️</Button>
			{/if}
		</div>
	</div>

	<div class="item-card__details">
		<div class="item-card__status" style="color: {statusColor}">
			<span class="item-card__status-dot" style="background-color: {statusColor}"></span>
			{statusLabel}
		</div>

		<div class="item-card__quantity">
			<span class="item-card__label">Stock:</span>
			<div class="item-card__quantity-controls">
				{#if onUpdateQuantity}
					<button
						class="item-card__quantity-btn"
						on:click={handleDecrement}
						disabled={item.quantity === 0}
					>
						−
					</button>
				{/if}
				<span class="item-card__quantity-value">{stockLevel}</span>
				{#if onUpdateQuantity}
					<button class="item-card__quantity-btn" on:click={handleIncrement}>+</button>
				{/if}
			</div>
		</div>

		{#if item.lowStockThreshold > 0}
			<div class="item-card__threshold">
				<span class="item-card__label">Low Stock Alert:</span>
				<span class="item-card__value">{item.lowStockThreshold} {item.unit || 'items'}</span>
			</div>
		{/if}

		{#if item.expiryDate}
			<div class="item-card__expiry">
				<span class="item-card__label">Expiry:</span>
				<span class="item-card__value">{formatExpiryDate(item.expiryDate)}</span>
			</div>
		{/if}

		{#if item.location}
			<div class="item-card__location">
				<span class="item-card__label">Location:</span>
				<span class="item-card__value">{item.location}</span>
			</div>
		{/if}

		{#if item.notes}
			<div class="item-card__notes">
				<span class="item-card__label">Notes:</span>
				<p class="item-card__notes-text">{item.notes}</p>
			</div>
		{/if}
	</div>
</div>

<style>
	.item-card {
		background: white;
		border: 1px solid var(--color-gray-200);
		border-radius: 8px;
		padding: var(--spacing-4);
		transition:
			box-shadow 0.2s,
			transform 0.2s;
	}

	.item-card:hover {
		box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1);
		transform: translateY(-2px);
	}

	.item-card--alert {
		border-left: 4px solid var(--color-warning);
	}

	.item-card__header {
		display: flex;
		align-items: flex-start;
		gap: var(--spacing-3);
		margin-bottom: var(--spacing-4);
		padding-bottom: var(--spacing-3);
		border-bottom: 1px solid var(--color-gray-200);
	}

	.item-card__icon {
		font-size: 2rem;
		line-height: 1;
	}

	.item-card__info {
		flex: 1;
	}

	.item-card__name {
		font-size: var(--font-lg);
		font-weight: 600;
		color: var(--color-gray-900);
		margin: 0 0 var(--spacing-1) 0;
	}

	.item-card__category {
		font-size: var(--font-sm);
		color: var(--color-gray-600);
		margin: 0;
	}

	.item-card__actions {
		display: flex;
		gap: var(--spacing-1);
	}

	.item-card__details {
		display: flex;
		flex-direction: column;
		gap: var(--spacing-3);
	}

	.item-card__status {
		display: flex;
		align-items: center;
		gap: var(--spacing-2);
		font-weight: 600;
		font-size: var(--font-sm);
	}

	.item-card__status-dot {
		width: 8px;
		height: 8px;
		border-radius: 50%;
	}

	.item-card__quantity {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--spacing-2);
	}

	.item-card__quantity-controls {
		display: flex;
		align-items: center;
		gap: var(--spacing-2);
	}

	.item-card__quantity-btn {
		width: 28px;
		height: 28px;
		border: 1px solid var(--color-gray-300);
		border-radius: 4px;
		background: white;
		color: var(--color-gray-700);
		font-size: var(--font-lg);
		font-weight: 600;
		cursor: pointer;
		transition:
			background-color 0.2s,
			border-color 0.2s;
		display: flex;
		align-items: center;
		justify-content: center;
		line-height: 1;
	}

	.item-card__quantity-btn:hover:not(:disabled) {
		background-color: var(--color-gray-50);
		border-color: var(--color-gray-400);
	}

	.item-card__quantity-btn:disabled {
		opacity: 0.5;
		cursor: not-allowed;
	}

	.item-card__quantity-value {
		font-weight: 600;
		color: var(--color-gray-900);
		min-width: 100px;
		text-align: center;
	}

	.item-card__label {
		font-size: var(--font-sm);
		color: var(--color-gray-600);
		font-weight: 500;
	}

	.item-card__value {
		font-size: var(--font-sm);
		color: var(--color-gray-900);
	}

	.item-card__threshold,
	.item-card__expiry,
	.item-card__location {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: var(--spacing-2);
	}

	.item-card__notes {
		display: flex;
		flex-direction: column;
		gap: var(--spacing-1);
	}

	.item-card__notes-text {
		font-size: var(--font-sm);
		color: var(--color-gray-700);
		margin: 0;
		line-height: 1.5;
	}
</style>
