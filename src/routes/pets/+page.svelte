<script lang="ts">
	/**
	 * Pets Page
	 * Main page for managing pet care tasks
	 */

	import { onMount } from 'svelte';
	import type { PetCareTask, PetCareTaskInput } from '$lib/types/pets';
	import {
		petTasks,
		filteredPetTasks,
		petTaskFilter,
		petTaskSort,
		petTasksLoading,
		petTasksError,
		loadPetTasks,
		addPetTask,
		editPetTask,
		removePetTask,
		completePetTask,
		uncompletePetTask,
		setPetTaskFilter,
		setPetTaskSort,
		clearPetTasksError
	} from '$lib/stores/pets';
	import { PetTaskList } from '$lib/components/pets';
	import PetTaskForm from '$lib/components/pets/PetTaskForm.svelte';
	import Modal from '$lib/components/ui/Modal.svelte';
	import Toast from '$lib/components/ui/Toast.svelte';
	import Button from '$lib/components/ui/Button.svelte';

	// Modal state
	let showModal = false;
	let editingTask: PetCareTask | null = null;
	let formLoading = false;

	// Toast state
	let showToast = false;
	let toastMessage = '';
	let toastType: 'success' | 'error' = 'success';

	// Delete confirmation state
	let showDeleteConfirm = false;
	let deletingTask: PetCareTask | null = null;

	onMount(async () => {
		await loadPetTasks();
	});

	function handleAdd() {
		editingTask = null;
		showModal = true;
	}

	function handleEdit(task: PetCareTask) {
		editingTask = task;
		showModal = true;
	}

	function handleDelete(task: PetCareTask) {
		deletingTask = task;
		showDeleteConfirm = true;
	}

	async function confirmDelete() {
		if (!deletingTask) return;

		const success = await removePetTask(deletingTask.id);

		if (success) {
			showToast = true;
			toastMessage = 'Task deleted successfully';
			toastType = 'success';
		} else {
			showToast = true;
			toastMessage = $petTasksError || 'Failed to delete task';
			toastType = 'error';
		}

		showDeleteConfirm = false;
		deletingTask = null;
	}

	function cancelDelete() {
		showDeleteConfirm = false;
		deletingTask = null;
	}

	async function handleComplete(task: PetCareTask) {
		const success = await completePetTask(task.id);

		if (success) {
			showToast = true;
			toastMessage = task.recurrence ? 'Task completed and next occurrence created' : 'Task completed';
			toastType = 'success';
		} else {
			showToast = true;
			toastMessage = $petTasksError || 'Failed to complete task';
			toastType = 'error';
		}
	}

	async function handleUncomplete(task: PetCareTask) {
		const success = await uncompletePetTask(task.id);

		if (success) {
			showToast = true;
			toastMessage = 'Task marked as incomplete';
			toastType = 'success';
		} else {
			showToast = true;
			toastMessage = $petTasksError || 'Failed to uncomplete task';
			toastType = 'error';
		}
	}

	async function handleSubmit(data: PetCareTaskInput) {
		formLoading = true;
		let success = false;

		try {
			if (editingTask) {
				// Update existing task
				success = await editPetTask(editingTask.id, data);
				if (success) {
					showToast = true;
					toastMessage = 'Task updated successfully';
					toastType = 'success';
				}
			} else {
				// Add new task
				const newTask = await addPetTask(data);
				if (newTask) {
					success = true;
					showToast = true;
					toastMessage = 'Task added successfully';
					toastType = 'success';
				}
			}

			if (success) {
				showModal = false;
				editingTask = null;
			} else {
				showToast = true;
				toastMessage = $petTasksError || 'Failed to save task';
				toastType = 'error';
			}
		} finally {
			formLoading = false;
		}
	}

	function handleCancel() {
		showModal = false;
		editingTask = null;
		clearPetTasksError();
	}
</script>

<svelte:head>
	<title>Pet Care - Don'tForgetMy</title>
</svelte:head>

<div class="pets-page">
	<div class="pets-page__container">
		{#if $petTasksLoading && $petTasks.length === 0}
			<div class="pets-page__loading">
				<p>Loading tasks...</p>
			</div>
		{:else}
			<PetTaskList
				tasks={$filteredPetTasks}
				filter={$petTaskFilter}
				sort={$petTaskSort}
				onFilterChange={setPetTaskFilter}
				onSortChange={setPetTaskSort}
				onAdd={handleAdd}
				onEdit={handleEdit}
				onDelete={handleDelete}
				onComplete={handleComplete}
				onUncomplete={handleUncomplete}
			/>
		{/if}
	</div>
</div>

<!-- Add/Edit Modal -->
<Modal bind:open={showModal} title={editingTask ? 'Edit Task' : 'Add Task'} size="md">
	<PetTaskForm
		task={editingTask}
		onSubmit={handleSubmit}
		onCancel={handleCancel}
		loading={formLoading}
	/>
</Modal>

<!-- Delete Confirmation Modal -->
<Modal bind:open={showDeleteConfirm} title="Delete Task" size="sm">
	<div class="delete-confirm">
		<p class="delete-confirm__message">
			Are you sure you want to delete this task for <strong>{deletingTask?.petName}</strong>?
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
	.pets-page {
		min-height: 100vh;
		background-color: var(--color-gray-50);
		padding: var(--spacing-6);
	}

	.pets-page__container {
		max-width: 1400px;
		margin: 0 auto;
	}

	.pets-page__loading {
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
		.pets-page {
			padding: var(--spacing-4);
		}
	}
</style>
