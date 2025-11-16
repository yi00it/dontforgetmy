<script lang="ts">
	/**
	 * Home Inventory Page
	 * Main page for managing home inventory items
	 */

	import { onMount } from 'svelte';
	import type { HomeItem, HomeItemInput } from '$lib/types/home';
	import {
		homeItems,
		filteredHomeItems,
		homeItemFilter,
		homeItemSort,
		homeItemsLoading,
		homeItemsError,
		loadHomeItems,
		addHomeItem,
		editHomeItem,
		removeHomeItem,
		updateItemQuantity,
		setHomeItemFilter,
		setHomeItemSort,
		clearHomeItemsError
	} from '$lib/stores/home';
	import { HomeItemList } from '$lib/components/home';
	import HomeItemForm from '$lib/components/home/HomeItemForm.svelte';
	import Modal from '$lib/components/ui/Modal.svelte';
	import Toast from '$lib/components/ui/Toast.svelte';
	import Button from '$lib/components/ui/Button.svelte';

	// Modal state
	let showModal = false;
	let editingItem: HomeItem | null = null;
	let formLoading = false;

	// Toast state
	let showToast = false;
	let toastMessage = '';
	let toastType: 'success' | 'error' = 'success';

	// Delete confirmation state
	let showDeleteConfirm = false;
	let deletingItem: HomeItem | null = null;

	onMount(async () => {
		await loadHomeItems();
	});

	function handleAdd() {
		editingItem = null;
		showModal = true;
	}

	function handleEdit(item: HomeItem) {
		editingItem = item;
		showModal = true;
	}

	function handleDelete(item: HomeItem) {
		deletingItem = item;
		showDeleteConfirm = true;
	}

	async function confirmDelete() {
		if (!deletingItem) return;

		const success = await removeHomeItem(deletingItem.id);

		if (success) {
			showToast = true;
			toastMessage = 'Item deleted successfully';
			toastType = 'success';
		} else {
			showToast = true;
			toastMessage = $homeItemsError || 'Failed to delete item';
			toastType = 'error';
		}

		showDeleteConfirm = false;
		deletingItem = null;
	}

	function cancelDelete() {
		showDeleteConfirm = false;
		deletingItem = null;
	}

	async function handleUpdateQuantity(item: HomeItem, quantity: number) {
		const success = await updateItemQuantity(item.id, quantity);

		if (success) {
			showToast = true;
			toastMessage = 'Quantity updated';
			toastType = 'success';
		} else {
			showToast = true;
			toastMessage = $homeItemsError || 'Failed to update quantity';
			toastType = 'error';
		}
	}

	async function handleSubmit(data: HomeItemInput) {
		formLoading = true;
		let success = false;

		try {
			if (editingItem) {
				// Update existing item
				success = await editHomeItem(editingItem.id, data);
				if (success) {
					showToast = true;
					toastMessage = 'Item updated successfully';
					toastType = 'success';
				}
			} else {
				// Add new item
				const newItem = await addHomeItem(data);
				if (newItem) {
					success = true;
					showToast = true;
					toastMessage = 'Item added successfully';
					toastType = 'success';
				}
			}

			if (success) {
				showModal = false;
				editingItem = null;
			} else {
				showToast = true;
				toastMessage = $homeItemsError || 'Failed to save item';
				toastType = 'error';
			}
		} finally {
			formLoading = false;
		}
	}

	function handleCancel() {
		showModal = false;
		editingItem = null;
		clearHomeItemsError();
	}
</script>

<svelte:head>
	<title>Home Inventory - Don'tForgetMy</title>
</svelte:head>

<div class="home-page">
	<div class="home-page__container">
		{#if $homeItemsLoading && $homeItems.length === 0}
			<div class="home-page__loading">
				<p>Loading inventory...</p>
			</div>
		{:else}
			<HomeItemList
				items={$filteredHomeItems}
				filter={$homeItemFilter}
				sort={$homeItemSort}
				onFilterChange={setHomeItemFilter}
				onSortChange={setHomeItemSort}
				onAdd={handleAdd}
				onEdit={handleEdit}
				onDelete={handleDelete}
				onUpdateQuantity={handleUpdateQuantity}
			/>
		{/if}
	</div>
</div>

<!-- Add/Edit Modal -->
<Modal bind:open={showModal} title={editingItem ? 'Edit Item' : 'Add Item'} size="md">
	<HomeItemForm
		item={editingItem}
		onSubmit={handleSubmit}
		onCancel={handleCancel}
		loading={formLoading}
	/>
</Modal>

<!-- Delete Confirmation Modal -->
<Modal bind:open={showDeleteConfirm} title="Delete Item" size="sm">
	<div class="delete-confirm">
		<p class="delete-confirm__message">
			Are you sure you want to delete <strong>{deletingItem?.name}</strong>?
		</p>
		<p class="delete-confirm__warning">This action cannot be undone.</p>
	</div>

	<svelte:fragment slot="footer">
		<Button variant="secondary" on:click={cancelDelete}>Cancel</Button>
		<Button variant="danger" on:click={confirmDelete}>Delete</Button>
	</svelte:fragment>
</Modal>

<!-- Toast Notifications -->
<Toast bind:show={showToast} type={toastType} message={toastMessage} duration={3000} />

<style>
	.home-page {
		min-height: 100vh;
		background-color: var(--color-gray-50);
		padding: var(--spacing-6);
	}

	.home-page__container {
		max-width: 1400px;
		margin: 0 auto;
	}

	.home-page__loading {
		display: flex;
		align-items: center;
		justify-content: center;
		min-height: 400px;
		font-size: var(--font-lg);
		color: var(--color-gray-600);
	}

	.delete-confirm {
		display: flex;
		flex-direction: column;
		gap: var(--spacing-3);
	}

	.delete-confirm__message {
		font-size: var(--font-base);
		color: var(--color-gray-900);
		margin: 0;
	}

	.delete-confirm__warning {
		font-size: var(--font-sm);
		color: var(--color-error);
		margin: 0;
	}

	@media (max-width: 768px) {
		.home-page {
			padding: var(--spacing-4);
		}
	}
</style>
