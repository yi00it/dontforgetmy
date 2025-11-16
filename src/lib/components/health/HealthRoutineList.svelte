<script lang="ts">
	/**
	 * HealthRoutineList Component
	 * Displays a list of health routines with filtering and sorting
	 */

	import type { HealthRoutine, HealthFilter, HealthSort } from '$lib/types';
	import { HealthType } from '$lib/types';
	import HealthRoutineCard from './HealthRoutineCard.svelte';
	import EmptyState from '$lib/components/ui/EmptyState.svelte';
	import Input from '$lib/components/ui/Input.svelte';
	import Select from '$lib/components/ui/Select.svelte';
	import Button from '$lib/components/ui/Button.svelte';

	export let routines: HealthRoutine[];
	export let filter: HealthFilter = {};
	export let sort: HealthSort = { field: 'name', direction: 'asc' };
	export let onFilterChange: ((filter: HealthFilter) => void) | undefined = undefined;
	export let onSortChange: ((sort: HealthSort) => void) | undefined = undefined;
	export let onEdit: ((routine: HealthRoutine) => void) | undefined = undefined;
	export let onDelete: ((routine: HealthRoutine) => void) | undefined = undefined;
	export let onMarkTaken: ((routine: HealthRoutine) => void) | undefined = undefined;
	export let onAdd: (() => void) | undefined = undefined;

	let searchTerm = filter.searchTerm || '';
	let selectedType = filter.type || '';
	let showActive = filter.active !== undefined ? (filter.active ? 'active' : 'inactive') : 'all';

	// Type filter options
	const typeOptions = [
		{ value: '', label: 'All Types' },
		...Object.values(HealthType).map((value) => ({
			value,
			label: value.charAt(0).toUpperCase() + value.slice(1)
		}))
	];

	// Status filter options
	const statusOptions = [
		{ value: 'all', label: 'All' },
		{ value: 'active', label: 'Active' },
		{ value: 'inactive', label: 'Inactive' }
	];

	// Sort options
	const sortOptions = [
		{ value: 'name-asc', label: 'Name (A-Z)' },
		{ value: 'name-desc', label: 'Name (Z-A)' },
		{ value: 'type-asc', label: 'Type' },
		{ value: 'startDate-desc', label: 'Recently Added' },
		{ value: 'startDate-asc', label: 'Oldest First' }
	];

	let selectedSort = `${sort.field}-${sort.direction}`;

	function handleSearchChange() {
		if (onFilterChange) {
			onFilterChange({ ...filter, searchTerm });
		}
	}

	function handleTypeChange() {
		if (onFilterChange) {
			onFilterChange({
				...filter,
				type: selectedType ? (selectedType as HealthType) : undefined
			});
		}
	}

	function handleStatusChange() {
		if (onFilterChange) {
			const active =
				showActive === 'active' ? true : showActive === 'inactive' ? false : undefined;
			onFilterChange({
				...filter,
				active
			});
		}
	}

	function handleSortChange() {
		if (onSortChange) {
			const [field, direction] = selectedSort.split('-');
			onSortChange({
				field: field as HealthSort['field'],
				direction: direction as 'asc' | 'desc'
			});
		}
	}

	function clearFilters() {
		searchTerm = '';
		selectedType = '';
		showActive = 'all';
		if (onFilterChange) {
			onFilterChange({});
		}
	}

	$: hasActiveFilters = searchTerm || selectedType || showActive !== 'all';
</script>

<div class="routine-list">
	<div class="routine-list__header">
		<div class="routine-list__title-section">
			<h2 class="routine-list__title">Health Routines</h2>
			<span class="routine-list__count">
				{routines.length} routine{routines.length !== 1 ? 's' : ''}
			</span>
		</div>
		{#if onAdd}
			<Button variant="primary" on:click={onAdd}>Add Routine</Button>
		{/if}
	</div>

	<div class="routine-list__filters">
		<div class="routine-list__search">
			<Input placeholder="Search routines..." bind:value={searchTerm} on:input={handleSearchChange} />
		</div>

		<div class="routine-list__filter-row">
			<Select
				options={typeOptions}
				bind:value={selectedType}
				on:change={handleTypeChange}
				placeholder="Filter by type"
			/>

			<Select
				options={statusOptions}
				bind:value={showActive}
				on:change={handleStatusChange}
				placeholder="Filter by status"
			/>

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

	<div class="routine-list__content">
		{#if routines.length === 0}
			{#if hasActiveFilters}
				<EmptyState
					title="No routines found"
					description="Try adjusting your filters to see more results"
					icon="🔍"
				/>
			{:else}
				<div class="routine-list__empty">
					<EmptyState
						title="No health routines yet"
						description="Add your first health routine to start tracking medications, vitamins, and more"
						icon="💊"
					/>
					{#if onAdd}
						<div class="routine-list__empty-action">
							<Button variant="primary" on:click={onAdd}>Add Your First Routine</Button>
						</div>
					{/if}
				</div>
			{/if}
		{:else}
			<div class="routine-list__grid">
				{#each routines as routine (routine.id)}
					<HealthRoutineCard
						{routine}
						onEdit={onEdit ? () => onEdit(routine) : undefined}
						onDelete={onDelete ? () => onDelete(routine) : undefined}
						onMarkTaken={onMarkTaken ? () => onMarkTaken(routine) : undefined}
					/>
				{/each}
			</div>
		{/if}
	</div>
</div>

<style>
	.routine-list {
		display: flex;
		flex-direction: column;
		gap: var(--spacing-6);
	}

	.routine-list__header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--spacing-4);
	}

	.routine-list__title-section {
		display: flex;
		align-items: baseline;
		gap: var(--spacing-3);
	}

	.routine-list__title {
		font-size: var(--font-2xl);
		font-weight: 700;
		color: var(--color-gray-900);
		margin: 0;
	}

	.routine-list__count {
		font-size: var(--font-sm);
		color: var(--color-gray-600);
	}

	.routine-list__filters {
		display: flex;
		flex-direction: column;
		gap: var(--spacing-3);
	}

	.routine-list__search {
		width: 100%;
	}

	.routine-list__filter-row {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
		gap: var(--spacing-3);
		align-items: end;
	}

	.routine-list__content {
		min-height: 200px;
	}

	.routine-list__empty {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--spacing-4);
	}

	.routine-list__empty-action {
		margin-top: var(--spacing-2);
	}

	.routine-list__grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
		gap: var(--spacing-4);
	}

	@media (max-width: 768px) {
		.routine-list__header {
			flex-direction: column;
			align-items: stretch;
		}

		.routine-list__title-section {
			flex-direction: column;
			align-items: flex-start;
			gap: var(--spacing-1);
		}

		.routine-list__grid {
			grid-template-columns: 1fr;
		}

		.routine-list__filter-row {
			grid-template-columns: 1fr;
		}
	}
</style>
