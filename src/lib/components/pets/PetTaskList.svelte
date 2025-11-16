<script lang="ts">
	/**
	 * PetTaskList Component
	 * Displays a list of pet care tasks with filtering and sorting
	 */

	import type { PetCareTask, PetFilter, PetSort } from '$lib/types/pets';
	import { PetType, PetTaskType } from '$lib/types/pets';
	import PetTaskCard from './PetTaskCard.svelte';
	import EmptyState from '$lib/components/ui/EmptyState.svelte';
	import Input from '$lib/components/ui/Input.svelte';
	import Select from '$lib/components/ui/Select.svelte';
	import Button from '$lib/components/ui/Button.svelte';

	export let tasks: PetCareTask[];
	export let filter: PetFilter = {};
	export let sort: PetSort = { field: 'dueDate', direction: 'asc' };
	export let onFilterChange: ((filter: PetFilter) => void) | undefined = undefined;
	export let onSortChange: ((sort: PetSort) => void) | undefined = undefined;
	export let onEdit: ((task: PetCareTask) => void) | undefined = undefined;
	export let onDelete: ((task: PetCareTask) => void) | undefined = undefined;
	export let onComplete: ((task: PetCareTask) => void) | undefined = undefined;
	export let onUncomplete: ((task: PetCareTask) => void) | undefined = undefined;
	export let onAdd: (() => void) | undefined = undefined;

	let searchTerm = filter.searchTerm || '';
	let selectedPetType = filter.petType || '';
	let selectedTaskType = filter.taskType || '';
	let showCompleted = filter.completed !== undefined ? (filter.completed ? 'completed' : 'active') : 'all';

	// Pet type filter options
	const petTypeOptions = [
		{ value: '', label: 'All Pets' },
		...Object.values(PetType).map((value) => ({
			value,
			label: value === PetType.GuineaPig ? 'Guinea Pig' : value.charAt(0).toUpperCase() + value.slice(1)
		}))
	];

	// Task type filter options
	const taskTypeOptions = [
		{ value: '', label: 'All Tasks' },
		...Object.values(PetTaskType).map((value) => ({
			value,
			label: value === PetTaskType.VetCheckup
				? 'Vet Checkup'
				: value.charAt(0).toUpperCase() + value.slice(1).replace('_', ' ')
		}))
	];

	// Status filter options
	const statusOptions = [
		{ value: 'all', label: 'All' },
		{ value: 'active', label: 'Active' },
		{ value: 'completed', label: 'Completed' }
	];

	// Sort options
	const sortOptions = [
		{ value: 'dueDate-asc', label: 'Due Date (Soonest First)' },
		{ value: 'dueDate-desc', label: 'Due Date (Latest First)' },
		{ value: 'petName-asc', label: 'Pet Name (A-Z)' },
		{ value: 'petName-desc', label: 'Pet Name (Z-A)' },
		{ value: 'taskType-asc', label: 'Task Type' }
	];

	let selectedSort = `${sort.field}-${sort.direction}`;

	function handleSearchChange() {
		if (onFilterChange) {
			onFilterChange({ ...filter, searchTerm });
		}
	}

	function handlePetTypeChange() {
		if (onFilterChange) {
			onFilterChange({
				...filter,
				petType: selectedPetType ? (selectedPetType as PetType) : undefined
			});
		}
	}

	function handleTaskTypeChange() {
		if (onFilterChange) {
			onFilterChange({
				...filter,
				taskType: selectedTaskType ? (selectedTaskType as PetTaskType) : undefined
			});
		}
	}

	function handleStatusChange() {
		if (onFilterChange) {
			const completed =
				showCompleted === 'completed' ? true : showCompleted === 'active' ? false : undefined;
			onFilterChange({
				...filter,
				completed
			});
		}
	}

	function handleSortChange() {
		if (onSortChange) {
			const [field, direction] = selectedSort.split('-');
			onSortChange({
				field: field as PetSort['field'],
				direction: direction as 'asc' | 'desc'
			});
		}
	}

	function clearFilters() {
		searchTerm = '';
		selectedPetType = '';
		selectedTaskType = '';
		showCompleted = 'all';
		if (onFilterChange) {
			onFilterChange({});
		}
	}

	$: hasActiveFilters = searchTerm || selectedPetType || selectedTaskType || showCompleted !== 'all';
</script>

<div class="task-list">
	<div class="task-list__header">
		<div class="task-list__title-section">
			<h2 class="task-list__title">Pet Care Tasks</h2>
			<span class="task-list__count">
				{tasks.length} task{tasks.length !== 1 ? 's' : ''}
			</span>
		</div>
		{#if onAdd}
			<Button variant="primary" on:click={onAdd}>Add Task</Button>
		{/if}
	</div>

	<div class="task-list__filters">
		<div class="task-list__search">
			<Input placeholder="Search tasks..." bind:value={searchTerm} on:input={handleSearchChange} />
		</div>

		<div class="task-list__filter-row">
			<Select
				options={petTypeOptions}
				bind:value={selectedPetType}
				on:change={handlePetTypeChange}
				placeholder="Filter by pet type"
			/>

			<Select
				options={taskTypeOptions}
				bind:value={selectedTaskType}
				on:change={handleTaskTypeChange}
				placeholder="Filter by task type"
			/>

			<Select
				options={statusOptions}
				bind:value={showCompleted}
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

	<div class="task-list__content">
		{#if tasks.length === 0}
			{#if hasActiveFilters}
				<EmptyState
					title="No tasks found"
					description="Try adjusting your filters to see more results"
					icon="🔍"
				/>
			{:else}
				<div class="task-list__empty">
					<EmptyState
						title="No pet care tasks yet"
						description="Start tracking vaccinations, medications, grooming, and other pet care tasks"
						icon="🐾"
					/>
					{#if onAdd}
						<div class="task-list__empty-action">
							<Button variant="primary" on:click={onAdd}>Add Your First Task</Button>
						</div>
					{/if}
				</div>
			{/if}
		{:else}
			<div class="task-list__grid">
				{#each tasks as task (task.id)}
					<PetTaskCard
						{task}
						onEdit={onEdit ? () => onEdit(task) : undefined}
						onDelete={onDelete ? () => onDelete(task) : undefined}
						onComplete={onComplete ? () => onComplete(task) : undefined}
						onUncomplete={onUncomplete ? () => onUncomplete(task) : undefined}
					/>
				{/each}
			</div>
		{/if}
	</div>
</div>

<style>
	.task-list {
		display: flex;
		flex-direction: column;
		gap: var(--spacing-6);
	}

	.task-list__header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--spacing-4);
	}

	.task-list__title-section {
		display: flex;
		align-items: baseline;
		gap: var(--spacing-3);
	}

	.task-list__title {
		font-size: var(--font-2xl);
		font-weight: 700;
		color: var(--color-gray-900);
		margin: 0;
	}

	.task-list__count {
		font-size: var(--font-sm);
		color: var(--color-gray-600);
	}

	.task-list__filters {
		display: flex;
		flex-direction: column;
		gap: var(--spacing-3);
	}

	.task-list__search {
		width: 100%;
	}

	.task-list__filter-row {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
		gap: var(--spacing-3);
		align-items: end;
	}

	.task-list__content {
		min-height: 200px;
	}

	.task-list__empty {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--spacing-4);
	}

	.task-list__empty-action {
		margin-top: var(--spacing-2);
	}

	.task-list__grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
		gap: var(--spacing-4);
	}

	@media (max-width: 768px) {
		.task-list__header {
			flex-direction: column;
			align-items: stretch;
		}

		.task-list__title-section {
			flex-direction: column;
			align-items: flex-start;
			gap: var(--spacing-1);
		}

		.task-list__grid {
			grid-template-columns: 1fr;
		}

		.task-list__filter-row {
			grid-template-columns: 1fr;
		}
	}
</style>
