<script lang="ts">
	/**
	 * PetTaskCard Component
	 * Displays a single pet care task
	 */

	import type { PetCareTask } from '$lib/types/pets';
	import { PetType, PetTaskType } from '$lib/types/pets';
	import Button from '$lib/components/ui/Button.svelte';
	import { formatPetTaskDueDate, formatRecurrence } from '$lib/reminders/pets-calculator';

	export let task: PetCareTask;
	export let onEdit: ((task: PetCareTask) => void) | undefined = undefined;
	export let onDelete: ((task: PetCareTask) => void) | undefined = undefined;
	export let onComplete: ((task: PetCareTask) => void) | undefined = undefined;
	export let onUncomplete: ((task: PetCareTask) => void) | undefined = undefined;

	$: dueText = formatPetTaskDueDate(task.dueDate);
	$: recurrenceText = formatRecurrence(task.recurrence);

	// Pet type icons
	const petIcons: Record<PetType, string> = {
		[PetType.Dog]: '🐕',
		[PetType.Cat]: '🐈',
		[PetType.Bird]: '🐦',
		[PetType.Fish]: '🐠',
		[PetType.Rabbit]: '🐰',
		[PetType.Hamster]: '🐹',
		[PetType.GuineaPig]: '🐹',
		[PetType.Reptile]: '🦎',
		[PetType.Other]: '🐾'
	};

	// Task type icons
	const taskIcons: Record<PetTaskType, string> = {
		[PetTaskType.Vaccination]: '💉',
		[PetTaskType.Medication]: '💊',
		[PetTaskType.Grooming]: '✂️',
		[PetTaskType.VetCheckup]: '🏥',
		[PetTaskType.Feeding]: '🍖',
		[PetTaskType.Training]: '🎓',
		[PetTaskType.Exercise]: '🏃',
		[PetTaskType.Other]: '📋'
	};

	$: petIcon = petIcons[task.petType];
	$: taskIcon = taskIcons[task.taskType];
	$: taskTypeLabel = task.taskType.replace('_', ' ').charAt(0).toUpperCase() + task.taskType.slice(1).replace('_', ' ');

	// Check if overdue
	$: isOverdue = !task.completed && task.dueDate < new Date();

	function handleEdit() {
		if (onEdit) onEdit(task);
	}

	function handleDelete() {
		if (onDelete) onDelete(task);
	}

	function handleToggleComplete() {
		if (task.completed && onUncomplete) {
			onUncomplete(task);
		} else if (!task.completed && onComplete) {
			onComplete(task);
		}
	}
</script>

<div class="task-card" class:task-card--completed={task.completed} class:task-card--overdue={isOverdue}>
	<div class="task-card__header">
		<div class="task-card__pet">
			<span class="task-card__pet-icon">{petIcon}</span>
			<h3 class="task-card__pet-name">{task.petName}</h3>
		</div>
		<div class="task-card__actions">
			{#if onEdit && !task.completed}
				<Button variant="ghost" size="sm" on:click={handleEdit}>✏️</Button>
			{/if}
			{#if onDelete}
				<Button variant="ghost" size="sm" on:click={handleDelete}>🗑️</Button>
			{/if}
		</div>
	</div>

	<div class="task-card__content">
		<div class="task-card__task">
			<span class="task-card__task-icon">{taskIcon}</span>
			<div class="task-card__task-info">
				<p class="task-card__task-type">{taskTypeLabel}</p>
				<p class="task-card__description">{task.description}</p>
			</div>
		</div>

		<div class="task-card__details">
			<div class="task-card__due" class:task-card__due--overdue={isOverdue}>
				<span class="task-card__label">Due:</span>
				<span class="task-card__value">{dueText}</span>
			</div>

			{#if task.recurrence}
				<div class="task-card__recurrence">
					<span class="task-card__label">Repeats:</span>
					<span class="task-card__value">{recurrenceText}</span>
				</div>
			{/if}

			{#if task.notes}
				<div class="task-card__notes">
					<span class="task-card__label">Notes:</span>
					<p class="task-card__notes-text">{task.notes}</p>
				</div>
			{/if}
		</div>
	</div>

	{#if onComplete || onUncomplete}
		<div class="task-card__footer">
			<Button
				variant={task.completed ? 'secondary' : 'primary'}
				fullWidth
				on:click={handleToggleComplete}
			>
				{task.completed ? '↩️ Mark Incomplete' : '✓ Mark Complete'}
			</Button>
		</div>
	{/if}
</div>

<style>
	.task-card {
		background: white;
		border: 1px solid var(--color-gray-200);
		border-radius: 8px;
		padding: var(--spacing-4);
		transition:
			box-shadow 0.2s,
			transform 0.2s;
		display: flex;
		flex-direction: column;
		gap: var(--spacing-3);
	}

	.task-card:hover {
		box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1);
		transform: translateY(-2px);
	}

	.task-card--completed {
		opacity: 0.7;
		background-color: var(--color-gray-50);
	}

	.task-card--overdue {
		border-left: 4px solid var(--color-error);
	}

	.task-card__header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--spacing-3);
		padding-bottom: var(--spacing-3);
		border-bottom: 1px solid var(--color-gray-200);
	}

	.task-card__pet {
		display: flex;
		align-items: center;
		gap: var(--spacing-2);
	}

	.task-card__pet-icon {
		font-size: 1.5rem;
		line-height: 1;
	}

	.task-card__pet-name {
		font-size: var(--font-lg);
		font-weight: 600;
		color: var(--color-gray-900);
		margin: 0;
	}

	.task-card__actions {
		display: flex;
		gap: var(--spacing-1);
	}

	.task-card__content {
		display: flex;
		flex-direction: column;
		gap: var(--spacing-3);
	}

	.task-card__task {
		display: flex;
		align-items: flex-start;
		gap: var(--spacing-3);
	}

	.task-card__task-icon {
		font-size: 1.5rem;
		line-height: 1;
		margin-top: 2px;
	}

	.task-card__task-info {
		flex: 1;
	}

	.task-card__task-type {
		font-size: var(--font-sm);
		font-weight: 600;
		color: var(--color-primary);
		margin: 0 0 var(--spacing-1) 0;
		text-transform: capitalize;
	}

	.task-card__description {
		font-size: var(--font-base);
		color: var(--color-gray-900);
		margin: 0;
		line-height: 1.5;
	}

	.task-card__details {
		display: flex;
		flex-direction: column;
		gap: var(--spacing-2);
		padding-top: var(--spacing-2);
		border-top: 1px solid var(--color-gray-100);
	}

	.task-card__due,
	.task-card__recurrence {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: var(--spacing-2);
	}

	.task-card__due--overdue .task-card__value {
		color: var(--color-error);
		font-weight: 600;
	}

	.task-card__label {
		font-size: var(--font-sm);
		color: var(--color-gray-600);
		font-weight: 500;
	}

	.task-card__value {
		font-size: var(--font-sm);
		color: var(--color-gray-900);
		font-weight: 500;
	}

	.task-card__notes {
		display: flex;
		flex-direction: column;
		gap: var(--spacing-1);
	}

	.task-card__notes-text {
		font-size: var(--font-sm);
		color: var(--color-gray-700);
		margin: 0;
		line-height: 1.5;
	}

	.task-card__footer {
		padding-top: var(--spacing-2);
		border-top: 1px solid var(--color-gray-200);
	}

	.task-card--completed .task-card__description {
		text-decoration: line-through;
	}
</style>
