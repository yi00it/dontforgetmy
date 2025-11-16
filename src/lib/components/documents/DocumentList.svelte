<script lang="ts">
	/**
	 * DocumentList Component
	 * Displays a list of documents with filtering and sorting
	 */

	import type { DocumentReminder, DocumentFilter, DocumentSort } from '$lib/types';
	import { DocumentType, DocumentStatus } from '$lib/types';
	import DocumentCard from './DocumentCard.svelte';
	import EmptyState from '$lib/components/ui/EmptyState.svelte';
	import Input from '$lib/components/ui/Input.svelte';
	import Select from '$lib/components/ui/Select.svelte';
	import Button from '$lib/components/ui/Button.svelte';

	export let documents: DocumentReminder[];
	export let filter: DocumentFilter = {};
	export let sort: DocumentSort = { field: 'expiryDate', direction: 'asc' };
	export let onFilterChange: ((filter: DocumentFilter) => void) | undefined = undefined;
	export let onSortChange: ((sort: DocumentSort) => void) | undefined = undefined;
	export let onEdit: ((document: DocumentReminder) => void) | undefined = undefined;
	export let onDelete: ((document: DocumentReminder) => void) | undefined = undefined;
	export let onAdd: (() => void) | undefined = undefined;

	let searchTerm = filter.searchTerm || '';

	// Type filter options
	const typeOptions = [
		{ value: '', label: 'All Types' },
		...Object.values(DocumentType).map((value) => ({
			value,
			label: value
				.split('_')
				.map((word) => word.charAt(0).toUpperCase() + word.slice(1))
				.join(' ')
		}))
	];

	// Status filter options
	const statusOptions = [
		{ value: '', label: 'All Status' },
		{ value: DocumentStatus.OK, label: 'Valid' },
		{ value: DocumentStatus.Soon, label: 'Expires Soon' },
		{ value: DocumentStatus.Urgent, label: 'Urgent' },
		{ value: DocumentStatus.Expired, label: 'Expired' }
	];

	// Sort options
	const sortOptions = [
		{ value: 'expiryDate-asc', label: 'Expiry Date (Earliest)' },
		{ value: 'expiryDate-desc', label: 'Expiry Date (Latest)' },
		{ value: 'name-asc', label: 'Name (A-Z)' },
		{ value: 'name-desc', label: 'Name (Z-A)' },
		{ value: 'createdAt-desc', label: 'Recently Added' },
		{ value: 'createdAt-asc', label: 'Oldest First' }
	];

	let selectedType = filter.type || '';
	let selectedStatus = filter.status || '';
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
				type: selectedType ? (selectedType as DocumentType) : undefined
			});
		}
	}

	function handleStatusChange() {
		if (onFilterChange) {
			onFilterChange({
				...filter,
				status: selectedStatus ? (selectedStatus as DocumentStatus) : undefined
			});
		}
	}

	function handleSortChange() {
		if (onSortChange) {
			const [field, direction] = selectedSort.split('-');
			onSortChange({
				field: field as DocumentSort['field'],
				direction: direction as 'asc' | 'desc'
			});
		}
	}

	function clearFilters() {
		searchTerm = '';
		selectedType = '';
		selectedStatus = '';
		if (onFilterChange) {
			onFilterChange({});
		}
	}

	$: hasActiveFilters = searchTerm || selectedType || selectedStatus;
</script>

<div class="document-list">
	<div class="document-list__header">
		<div class="document-list__title-section">
			<h2 class="document-list__title">Documents</h2>
			<span class="document-list__count">{documents.length} document{documents.length !== 1 ? 's' : ''}</span>
		</div>
		{#if onAdd}
			<Button variant="primary" on:click={onAdd}>Add Document</Button>
		{/if}
	</div>

	<div class="document-list__filters">
		<div class="document-list__search">
			<Input
				placeholder="Search documents..."
				bind:value={searchTerm}
				on:input={handleSearchChange}
			/>
		</div>

		<div class="document-list__filter-row">
			<Select
				options={typeOptions}
				bind:value={selectedType}
				on:change={handleTypeChange}
				placeholder="Filter by type"
			/>

			<Select
				options={statusOptions}
				bind:value={selectedStatus}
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

	<div class="document-list__content">
		{#if documents.length === 0}
			{#if hasActiveFilters}
				<EmptyState
					title="No documents found"
					description="Try adjusting your filters to see more results"
					icon="🔍"
				/>
			{:else}
				<div class="document-list__empty">
					<EmptyState
						title="No documents yet"
						description="Add your first document to start tracking expiry dates"
						icon="📄"
					/>
					{#if onAdd}
						<div class="document-list__empty-action">
							<Button variant="primary" on:click={onAdd}>Add Your First Document</Button>
						</div>
					{/if}
				</div>
			{/if}
		{:else}
			<div class="document-list__grid">
				{#each documents as document (document.id)}
					<DocumentCard
						{document}
						onEdit={onEdit ? () => onEdit(document) : undefined}
						onDelete={onDelete ? () => onDelete(document) : undefined}
					/>
				{/each}
			</div>
		{/if}
	</div>
</div>

<style>
	.document-list {
		display: flex;
		flex-direction: column;
		gap: var(--spacing-6);
	}

	.document-list__header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--spacing-4);
	}

	.document-list__title-section {
		display: flex;
		align-items: baseline;
		gap: var(--spacing-3);
	}

	.document-list__title {
		font-size: var(--font-2xl);
		font-weight: 700;
		color: var(--color-gray-900);
		margin: 0;
	}

	.document-list__count {
		font-size: var(--font-sm);
		color: var(--color-gray-600);
	}

	.document-list__filters {
		display: flex;
		flex-direction: column;
		gap: var(--spacing-3);
	}

	.document-list__search {
		width: 100%;
	}

	.document-list__filter-row {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
		gap: var(--spacing-3);
		align-items: end;
	}

	.document-list__content {
		min-height: 200px;
	}

	.document-list__empty {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: var(--spacing-4);
	}

	.document-list__empty-action {
		margin-top: var(--spacing-2);
	}

	.document-list__grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
		gap: var(--spacing-4);
	}

	@media (max-width: 768px) {
		.document-list__header {
			flex-direction: column;
			align-items: stretch;
		}

		.document-list__title-section {
			flex-direction: column;
			align-items: flex-start;
			gap: var(--spacing-1);
		}

		.document-list__grid {
			grid-template-columns: 1fr;
		}

		.document-list__filter-row {
			grid-template-columns: 1fr;
		}
	}
</style>
