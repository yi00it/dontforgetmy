<script lang="ts">
	/**
	 * Health Page
	 * Main page for managing health routines
	 */

	import { onMount } from 'svelte';
	import type { HealthRoutine, HealthRoutineInput } from '$lib/types/health';
	import {
		healthRoutines,
		filteredHealthRoutines,
		healthRoutineFilter,
		healthRoutineSort,
		healthRoutinesLoading,
		healthRoutinesError,
		loadHealthRoutines,
		addHealthRoutine,
		editHealthRoutine,
		removeHealthRoutine,
		logDoseTaken,
		setHealthRoutineFilter,
		setHealthRoutineSort,
		clearHealthRoutinesError
	} from '$lib/stores/health';
	import { HealthRoutineList } from '$lib/components/health';
	import HealthRoutineForm from '$lib/components/health/HealthRoutineForm.svelte';
	import Modal from '$lib/components/ui/Modal.svelte';
	import Toast from '$lib/components/ui/Toast.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import { getNextDoseTime } from '$lib/reminders/health-calculator';

	// Modal state
	let showModal = false;
	let editingRoutine: HealthRoutine | null = null;
	let formLoading = false;

	// Toast state
	let showToast = false;
	let toastMessage = '';
	let toastType: 'success' | 'error' = 'success';

	// Delete confirmation state
	let showDeleteConfirm = false;
	let deletingRoutine: HealthRoutine | null = null;

	// Mark as taken confirmation state
	let showMarkTakenConfirm = false;
	let markingRoutine: HealthRoutine | null = null;

	onMount(async () => {
		await loadHealthRoutines();
	});

	function handleAdd() {
		editingRoutine = null;
		showModal = true;
	}

	function handleEdit(routine: HealthRoutine) {
		editingRoutine = routine;
		showModal = true;
	}

	function handleDelete(routine: HealthRoutine) {
		deletingRoutine = routine;
		showDeleteConfirm = true;
	}

	async function confirmDelete() {
		if (!deletingRoutine) return;

		const success = await removeHealthRoutine(deletingRoutine.id);

		if (success) {
			showToast = true;
			toastMessage = 'Routine deleted successfully';
			toastType = 'success';
		} else {
			showToast = true;
			toastMessage = $healthRoutinesError || 'Failed to delete routine';
			toastType = 'error';
		}

		showDeleteConfirm = false;
		deletingRoutine = null;
	}

	function cancelDelete() {
		showDeleteConfirm = false;
		deletingRoutine = null;
	}

	function handleMarkTaken(routine: HealthRoutine) {
		markingRoutine = routine;
		showMarkTakenConfirm = true;
	}

	async function confirmMarkTaken() {
		if (!markingRoutine) return;

		const nextDose = getNextDoseTime(markingRoutine);
		if (!nextDose) {
			showToast = true;
			toastMessage = 'No upcoming dose to mark';
			toastType = 'error';
			showMarkTakenConfirm = false;
			markingRoutine = null;
			return;
		}

		const success = await logDoseTaken(markingRoutine.id, nextDose);

		if (success) {
			showToast = true;
			toastMessage = 'Dose marked as taken';
			toastType = 'success';
		} else {
			showToast = true;
			toastMessage = 'Failed to log dose';
			toastType = 'error';
		}

		showMarkTakenConfirm = false;
		markingRoutine = null;
	}

	function cancelMarkTaken() {
		showMarkTakenConfirm = false;
		markingRoutine = null;
	}

	async function handleSubmit(data: HealthRoutineInput) {
		formLoading = true;
		let success = false;

		try {
			if (editingRoutine) {
				// Update existing routine
				success = await editHealthRoutine(editingRoutine.id, data);
				if (success) {
					showToast = true;
					toastMessage = 'Routine updated successfully';
					toastType = 'success';
				}
			} else {
				// Add new routine
				const newRoutine = await addHealthRoutine(data);
				if (newRoutine) {
					success = true;
					showToast = true;
					toastMessage = 'Routine added successfully';
					toastType = 'success';
				}
			}

			if (success) {
				showModal = false;
				editingRoutine = null;
			} else {
				showToast = true;
				toastMessage = $healthRoutinesError || 'Failed to save routine';
				toastType = 'error';
			}
		} finally {
			formLoading = false;
		}
	}

	function handleCancel() {
		showModal = false;
		editingRoutine = null;
		clearHealthRoutinesError();
	}
</script>

<svelte:head>
	<title>Health Routines - Don'tForgetMy</title>
</svelte:head>

<div class="health-page">
	<div class="health-page__container">
		{#if $healthRoutinesLoading && $healthRoutines.length === 0}
			<div class="health-page__loading">
				<p>Loading routines...</p>
			</div>
		{:else}
			<HealthRoutineList
				routines={$filteredHealthRoutines}
				filter={$healthRoutineFilter}
				sort={$healthRoutineSort}
				onFilterChange={setHealthRoutineFilter}
				onSortChange={setHealthRoutineSort}
				onAdd={handleAdd}
				onEdit={handleEdit}
				onDelete={handleDelete}
				onMarkTaken={handleMarkTaken}
			/>
		{/if}
	</div>
</div>

<!-- Add/Edit Modal -->
<Modal
	bind:open={showModal}
	title={editingRoutine ? 'Edit Routine' : 'Add Routine'}
	size="md"
>
	<HealthRoutineForm
		routine={editingRoutine}
		onSubmit={handleSubmit}
		onCancel={handleCancel}
		loading={formLoading}
	/>
</Modal>

<!-- Delete Confirmation Modal -->
<Modal bind:open={showDeleteConfirm} title="Delete Routine" size="sm">
	<div class="delete-confirm">
		<p class="delete-confirm__message">
			Are you sure you want to delete <strong>{deletingRoutine?.name}</strong>?
		</p>
		<p class="delete-confirm__warning">This action cannot be undone.</p>
	</div>

	<svelte:fragment slot="footer">
		<Button variant="secondary" on:click={cancelDelete}>Cancel</Button>
		<Button variant="danger" on:click={confirmDelete}>Delete</Button>
	</svelte:fragment>
</Modal>

<!-- Mark as Taken Confirmation Modal -->
<Modal bind:open={showMarkTakenConfirm} title="Mark Dose as Taken" size="sm">
	<div class="mark-taken-confirm">
		<p class="mark-taken-confirm__message">
			Mark the next dose of <strong>{markingRoutine?.name}</strong> as taken?
		</p>
		{#if markingRoutine}
			{@const nextDose = getNextDoseTime(markingRoutine)}
			{#if nextDose}
				<p class="mark-taken-confirm__time">
					Scheduled for: {nextDose.toLocaleTimeString([], {
						hour: '2-digit',
						minute: '2-digit'
					})}
				</p>
			{/if}
		{/if}
	</div>

	<svelte:fragment slot="footer">
		<Button variant="secondary" on:click={cancelMarkTaken}>Cancel</Button>
		<Button variant="primary" on:click={confirmMarkTaken}>Mark as Taken</Button>
	</svelte:fragment>
</Modal>

<!-- Toast Notifications -->
<Toast bind:show={showToast} type={toastType} message={toastMessage} duration={3000} />

<style>
	.health-page {
		min-height: 100vh;
		background-color: var(--color-gray-50);
		padding: var(--spacing-6);
	}

	.health-page__container {
		max-width: 1400px;
		margin: 0 auto;
	}

	.health-page__loading {
		display: flex;
		align-items: center;
		justify-content: center;
		min-height: 400px;
		font-size: var(--font-lg);
		color: var(--color-gray-600);
	}

	.delete-confirm,
	.mark-taken-confirm {
		display: flex;
		flex-direction: column;
		gap: var(--spacing-3);
	}

	.delete-confirm__message,
	.mark-taken-confirm__message {
		font-size: var(--font-base);
		color: var(--color-gray-900);
		margin: 0;
	}

	.delete-confirm__warning {
		font-size: var(--font-sm);
		color: var(--color-error);
		margin: 0;
	}

	.mark-taken-confirm__time {
		font-size: var(--font-sm);
		color: var(--color-gray-700);
		margin: 0;
		padding: var(--spacing-2) var(--spacing-3);
		background-color: var(--color-gray-100);
		border-radius: 4px;
	}

	@media (max-width: 768px) {
		.health-page {
			padding: var(--spacing-4);
		}
	}
</style>
