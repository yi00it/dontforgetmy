<script lang="ts">
	/**
	 * Documents Page
	 * Main page for managing document reminders
	 */

	import { onMount } from 'svelte';
	import type { DocumentReminder, DocumentReminderInput } from '$lib/types';
	import {
		documents,
		filteredDocuments,
		documentFilter,
		documentSort,
		documentsLoading,
		documentsError,
		loadDocuments,
		addDocument,
		editDocument,
		removeDocument,
		setFilter,
		setSort,
		clearError
	} from '$lib/stores/documents';
	import { DocumentList } from '$lib/components/documents';
	import DocumentForm from '$lib/components/documents/DocumentForm.svelte';
	import Modal from '$lib/components/ui/Modal.svelte';
	import Toast from '$lib/components/ui/Toast.svelte';
	import Button from '$lib/components/ui/Button.svelte';

	// Modal state
	let showModal = false;
	let editingDocument: DocumentReminder | null = null;
	let formLoading = false;

	// Toast state
	let showToast = false;
	let toastMessage = '';
	let toastType: 'success' | 'error' = 'success';

	// Delete confirmation state
	let showDeleteConfirm = false;
	let deletingDocument: DocumentReminder | null = null;

	onMount(async () => {
		await loadDocuments();
	});

	function handleAdd() {
		editingDocument = null;
		showModal = true;
	}

	function handleEdit(document: DocumentReminder) {
		editingDocument = document;
		showModal = true;
	}

	function handleDelete(document: DocumentReminder) {
		deletingDocument = document;
		showDeleteConfirm = true;
	}

	async function confirmDelete() {
		if (!deletingDocument) return;

		const success = await removeDocument(deletingDocument.id);

		if (success) {
			showToast = true;
			toastMessage = 'Document deleted successfully';
			toastType = 'success';
		} else {
			showToast = true;
			toastMessage = $documentsError || 'Failed to delete document';
			toastType = 'error';
		}

		showDeleteConfirm = false;
		deletingDocument = null;
	}

	function cancelDelete() {
		showDeleteConfirm = false;
		deletingDocument = null;
	}

	async function handleSubmit(data: DocumentReminderInput) {
		formLoading = true;
		let success = false;

		try {
			if (editingDocument) {
				// Update existing document
				success = await editDocument(editingDocument.id, data);
				if (success) {
					showToast = true;
					toastMessage = 'Document updated successfully';
					toastType = 'success';
				}
			} else {
				// Add new document
				const newDoc = await addDocument(data);
				if (newDoc) {
					success = true;
					showToast = true;
					toastMessage = 'Document added successfully';
					toastType = 'success';
				}
			}

			if (success) {
				showModal = false;
				editingDocument = null;
			} else {
				showToast = true;
				toastMessage = $documentsError || 'Failed to save document';
				toastType = 'error';
			}
		} finally {
			formLoading = false;
		}
	}

	function handleCancel() {
		showModal = false;
		editingDocument = null;
		clearError();
	}
</script>

<svelte:head>
	<title>Documents - Don'tForgetMy</title>
</svelte:head>

<div class="documents-page">
	<div class="documents-page__container">
		{#if $documentsLoading && $documents.length === 0}
			<div class="documents-page__loading">
				<p>Loading documents...</p>
			</div>
		{:else}
			<DocumentList
				documents={$filteredDocuments}
				filter={$documentFilter}
				sort={$documentSort}
				onFilterChange={setFilter}
				onSortChange={setSort}
				onAdd={handleAdd}
				onEdit={handleEdit}
				onDelete={handleDelete}
			/>
		{/if}
	</div>
</div>

<!-- Add/Edit Modal -->
<Modal
	bind:open={showModal}
	title={editingDocument ? 'Edit Document' : 'Add Document'}
	size="md"
>
	<DocumentForm
		document={editingDocument}
		onSubmit={handleSubmit}
		onCancel={handleCancel}
		loading={formLoading}
	/>
</Modal>

<!-- Delete Confirmation Modal -->
<Modal bind:open={showDeleteConfirm} title="Delete Document" size="sm">
	<div class="delete-confirm">
		<p class="delete-confirm__message">
			Are you sure you want to delete <strong>{deletingDocument?.name}</strong>?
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
	.documents-page {
		min-height: 100vh;
		background-color: var(--color-gray-50);
		padding: var(--spacing-6);
	}

	.documents-page__container {
		max-width: 1400px;
		margin: 0 auto;
	}

	.documents-page__loading {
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
		.documents-page {
			padding: var(--spacing-4);
		}
	}
</style>
