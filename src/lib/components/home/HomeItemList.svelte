<script lang="ts">
	/**
	 * HomeItemList Component
	 * Displays a list of home inventory items with filtering and sorting
	 */

	import type { HomeItem, HomeFilter, HomeSort } from '$lib/types/home';
	import { HomeCategory, HomeItemStatus } from '$lib/types/home';
	import HomeItemCard from './HomeItemCard.svelte';
	import EmptyState from '$lib/components/ui/EmptyState.svelte';
	import Input from '$lib/components/ui/Input.svelte';
	import Select from '$lib/components/ui/Select.svelte';
	import Button from '$lib/components/ui/Button.svelte';

	export let items: HomeItem[];
	export let filter: HomeFilter = {};
	export let sort: HomeSort = { field: 'name', direction: 'asc' };
	export let onFilterChange: ((filter: HomeFilter) => void) | undefined = undefined;
	export let onSortChange: ((sort: HomeSort) => void) | undefined = undefined;
	export let onEdit: ((item: HomeItem) => void) | undefined = undefined;
	export let onDelete: ((item: HomeItem) => void) | undefined = undefined;
	export let onUpdateQuantity: ((item: HomeItem, quantity: number) => void) | undefined =
		undefined;
	export let onAdd: (() => void) | undefined = undefined;

	let searchTerm = filter.searchTerm || '';
	let selectedCategory = filter.category || '';
	let selectedStatus = filter.status || '';
	let selectedLocation = filter.location || '';

	// Category filter options
	const categoryOptions = [
		{ value: '', label: 'All Categories' },
		...Object.values(HomeCategory).map((value) => ({
			value,
			label: value.charAt(0).toUpperCase() + value.slice(1)
		}))
	];

	// Status filter options
	const statusOptions = [
		{ value: '', label: 'All Status' },
		{ value: HomeItemStatus.InStock, label: 'In Stock' },
		{ value: HomeItemStatus.LowStock, label: 'Low Stock' },
		{ value: HomeItemStatus.OutOfStock, label: 'Out of Stock' },
		{ value: HomeItemStatus.ExpiringSoon, label: 'Expiring Soon' },
		{ value: HomeItemStatus.Expired, label: 'Expired' }
	];

	// Sort options
	const sortOptions = [
		{ value: 'name-asc', label: 'Name (A-Z)' },
		{ value: 'name-desc', label: 'Name (Z-A)' },
		{ value: 'category-asc', label: 'Category' },
		{ value: 'quantity-asc', label: 'Quantity (Low to High)' },
		{ value: 'quantity-desc', label: 'Quantity (High to Low)' },
		{ value: 'expiryDate-asc', label: 'Expiry Date (Soonest First)' },
		{ value: 'expiryDate-desc', label: 'Expiry Date (Latest First)' }
	];

	let selectedSort = `${sort.field}-${sort.direction}`;

	// Get unique locations from items
	$: uniqueLocations = [...new Set(items.map((i) => i.location).filter(Boolean))].sort();

	function handleSearchChange() {
		if (onFilterChange) {
			onFilterChange({ ...filter, searchTerm });
		}
	}

	function handleCategoryChange() {
		if (onFilterChange) {
			onFilterChange({
				...filter,
				category: selectedCategory ? (selectedCategory as HomeCategory) : undefined
			});
		}
	}

	function handleStatusChange() {
		if (onFilterChange) {
			onFilterChange({
				...filter,
				status: selectedStatus ? (selectedStatus as HomeItemStatus) : undefined
			});
		}
	}

	function handleLocationChange() {
		if (onFilterChange) {
			onFilterChange({
				...filter,
				location: selectedLocation || undefined
			});
		}
	}

	function handleSortChange() {
		if (onSortChange) {
			const [field, direction] = selectedSort.split('-');
			onSortChange({
				field: field as HomeSort['field'],
				direction: direction as 'asc' | 'desc'
			});
		}
	}

	function clearFilters() {
		searchTerm = '';
		selectedCategory = '';
		selectedStatus = '';
		selectedLocation = '';
		if (onFilterChange) {
			onFilterChange({});
		}
	}

	$: hasActiveFilters = searchTerm || selectedCategory || selectedStatus || selectedLocation;
</script>

<div class="item-list">
	<div class="item-list__header">
		<div class="item-list__title-section">
			<h2 class="item-list__title">Home Inventory</h2>
			<span class="item-list__count">
				{items.length} item{items.length !== 1 ? 's' : ''}
			</span>
		</div>
		{#if onAdd}
			<Button variant="primary" on:click={onAdd}>Add Item</Button>
		{/if}
	</div>

	<div class="item-list__filters">
		<div class="item-list__search">
			<Input placeholder="Search items..." bind:value={searchTerm} on:input={handleSearchChange} />
		</div>

		<div class="item-list__filter-row">
			<Select
				options={categoryOptions}
				bind:value={selectedCategory}
				on:change={handleCategoryChange}
				placeholder="Filter by category"
			/>

			<Select
				options={statusOptions}
				bind:value={selectedStatus}
				on:change={handleStatusChange}
				placeholder="Filter by status"
			/>

			{#if uniqueLocations.length > 0}
				<Select
					options={[
						{ value: '', label: 'All Locations' },
						...uniqueLocations.map((loc) => ({ value: loc || '', label: loc || '' }))
					]}
					bind:value={selectedLocation}
					on:change={handleLocationChange}
					placeholder="Filter by location"
				/>
			{/if}

			<Select
				options={sortOptions}
				bind:value={selectedSort}
				on:change={handleSortChange}
				placeholder="Sort by"
			/>

			{#if hasActiveFilters}
				<Button variant="ghost" size="sm" on:click={clearFilters}>Clear Filters</Button>
			{/if}
		</div>
	</div>

	<div class="item-list__content">
		{#if items.length === 0}
			{#if hasActiveFilters}
				<EmptyState
					title="No items found"
					description="Try adjusting your filters to see more results"
					icon="🔍"
				/>
			{:else}
				<div class="item-list__empty">
					<EmptyState
						title="No inventory items yet"
						description="Start tracking your household items, stock levels, and expiry dates"
						icon="📦"
					/>
					{#if onAdd}
						<div class="item-list__empty-action">
							<Button variant="primary" on:click={onAdd}>Add Your First Item</Button>
						</div>
					{/if}
				</div>
			{/if}
		{:else}
			<div class="item-list__grid">
				{#each items as item (item.id)}
					<HomeItemCard
						{item}
						onEdit={onEdit ? () => onEdit(item) : undefined}
						onDelete={onDelete ? () => onDelete(item) : undefined}
						onUpdateQuantity={onUpdateQuantity
							? (i, q) => onUpdateQuantity(i, q)
							: undefined}
					/>
				{/each}
			</div>
		{/if}
	</div>
</div>

<style>
	.item-list {
		display: flex;
		flex-direction: column;
		gap: var(--spacing-6);
	}

	.item-list__header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--spacing-4);
	}

	.item-list__title-section {
		display: flex;
		align-items: baseline;
		gap: var(--spacing-3);
	}

	.item-list__title {
		font-size: var(--font-2xl);
		font-weight: 700;
		color: var(--color-gray-900);
		margin: 0;
	}

	.item-list__count {
		font-size: var(--font-sm);
		color: var(--color-gray-600);
	}

	.item-list__filters {
		display: flex;
		flex-direction: column;
		gap: var(--spacing-3);
	}

	.item-list__search {
		width: 100%;
	}

	.item-list__filter-row {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
		gap: var(--spacing-3);
		align-items: end;
	}

	.item-list__content {
		min-height: 200px;
	}

	.item-list__empty {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--spacing-4);
	}

	.item-list__empty-action {
		margin-top: var(--spacing-2);
	}

	.item-list__grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
		gap: var(--spacing-4);
	}

	@media (max-width: 768px) {
		.item-list__header {
			flex-direction: column;
			align-items: stretch;
		}

		.item-list__title-section {
			flex-direction: column;
			align-items: flex-start;
			gap: var(--spacing-1);
		}

		.item-list__grid {
			grid-template-columns: 1fr;
		}

		.item-list__filter-row {
			grid-template-columns: 1fr;
		}
	}
</style>
