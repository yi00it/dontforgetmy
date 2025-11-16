<script lang="ts">
	/**
	 * PetTaskForm Component
	 * Form for creating and editing pet care tasks
	 */

	import type { PetCareTask, PetCareTaskInput } from '$lib/types/pets';
	import { PetType, PetTaskType, RecurrenceType } from '$lib/types/pets';
	import Input from '$lib/components/ui/Input.svelte';
	import Select from '$lib/components/ui/Select.svelte';
	import Button from '$lib/components/ui/Button.svelte';

	export let task: PetCareTask | null = null;
	export let onSubmit: (data: PetCareTaskInput) => void;
	export let onCancel: () => void;
	export let loading = false;

	// Form state
	let petName = task?.petName || '';
	let petType = task?.petType || PetType.Dog;
	let taskType = task?.taskType || PetTaskType.Other;
	let description = task?.description || '';
	let dueDate = task?.dueDate ? formatDateForInput(task.dueDate) : '';
	let notes = task?.notes || '';

	// Recurrence state
	let hasRecurrence = !!task?.recurrence;
	let recurrenceType = task?.recurrence?.type || RecurrenceType.Once;
	let customInterval = task?.recurrence?.interval || 1;
	let customUnit: 'days' | 'weeks' | 'months' | 'years' = task?.recurrence?.unit || 'days';

	// Validation
	let errors: Record<string, string> = {};

	// Pet type options
	const petTypeOptions = Object.values(PetType).map((value) => ({
		value,
		label: value === PetType.GuineaPig ? 'Guinea Pig' : value.charAt(0).toUpperCase() + value.slice(1)
	}));

	// Task type options
	const taskTypeOptions = Object.values(PetTaskType).map((value) => ({
		value,
		label: value === PetTaskType.VetCheckup
			? 'Vet Checkup'
			: value.charAt(0).toUpperCase() + value.slice(1).replace('_', ' ')
	}));

	// Recurrence type options
	const recurrenceTypeOptions = [
		{ value: RecurrenceType.Once, label: 'One-time' },
		{ value: RecurrenceType.Daily, label: 'Daily' },
		{ value: RecurrenceType.Weekly, label: 'Weekly' },
		{ value: RecurrenceType.Monthly, label: 'Monthly' },
		{ value: RecurrenceType.Yearly, label: 'Yearly' },
		{ value: RecurrenceType.Custom, label: 'Custom' }
	];

	// Custom unit options
	const customUnitOptions = [
		{ value: 'days', label: 'Days' },
		{ value: 'weeks', label: 'Weeks' },
		{ value: 'months', label: 'Months' },
		{ value: 'years', label: 'Years' }
	];

	function formatDateForInput(date: Date): string {
		return date.toISOString().split('T')[0];
	}

	function validate(): boolean {
		errors = {};

		if (!petName.trim()) {
			errors.petName = 'Pet name is required';
		}

		if (!description.trim()) {
			errors.description = 'Description is required';
		}

		if (!dueDate) {
			errors.dueDate = 'Due date is required';
		}

		if (recurrenceType === RecurrenceType.Custom && customInterval < 1) {
			errors.customInterval = 'Interval must be at least 1';
		}

		return Object.keys(errors).length === 0;
	}

	function handleSubmit(e: Event) {
		e.preventDefault();

		if (!validate()) {
			return;
		}

		let recurrence = undefined;
		if (hasRecurrence && recurrenceType !== RecurrenceType.Once) {
			if (recurrenceType === RecurrenceType.Custom) {
				recurrence = {
					type: recurrenceType,
					interval: customInterval,
					unit: customUnit
				};
			} else {
				recurrence = {
					type: recurrenceType
				};
			}
		}

		const data: PetCareTaskInput = {
			petName: petName.trim(),
			petType,
			taskType,
			description: description.trim(),
			dueDate: new Date(dueDate),
			recurrence,
			notes: notes.trim() || undefined
		};

		onSubmit(data);
	}
</script>

<form class="task-form" on:submit={handleSubmit}>
	<div class="task-form__section">
		<label for="petName" class="task-form__label">Pet Name *</label>
		<Input
			id="petName"
			bind:value={petName}
			placeholder="e.g., Max, Whiskers, Tweety"
			error={errors.petName}
			disabled={loading}
		/>
	</div>

	<div class="task-form__row">
		<div class="task-form__section">
			<label for="petType" class="task-form__label">Pet Type</label>
			<Select id="petType" bind:value={petType} options={petTypeOptions} disabled={loading} />
		</div>

		<div class="task-form__section">
			<label for="taskType" class="task-form__label">Task Type</label>
			<Select id="taskType" bind:value={taskType} options={taskTypeOptions} disabled={loading} />
		</div>
	</div>

	<div class="task-form__section">
		<label for="description" class="task-form__label">Description *</label>
		<Input
			id="description"
			bind:value={description}
			placeholder="e.g., Annual vaccination, Nail trim, Heartworm pill"
			error={errors.description}
			disabled={loading}
		/>
	</div>

	<div class="task-form__section">
		<label for="dueDate" class="task-form__label">Due Date *</label>
		<Input id="dueDate" type="date" bind:value={dueDate} error={errors.dueDate} disabled={loading} />
	</div>

	<div class="task-form__section">
		<div class="task-form__checkbox-wrapper">
			<input
				type="checkbox"
				id="hasRecurrence"
				bind:checked={hasRecurrence}
				disabled={loading}
				class="task-form__checkbox"
			/>
			<label for="hasRecurrence" class="task-form__checkbox-label">Recurring task</label>
		</div>
	</div>

	{#if hasRecurrence}
		<div class="task-form__recurrence">
			<div class="task-form__section">
				<label for="recurrenceType" class="task-form__label">Repeat</label>
				<Select
					id="recurrenceType"
					bind:value={recurrenceType}
					options={recurrenceTypeOptions}
					disabled={loading}
				/>
			</div>

			{#if recurrenceType === RecurrenceType.Custom}
				<div class="task-form__row">
					<div class="task-form__section">
						<label for="customInterval" class="task-form__label">Every</label>
						<Input
							id="customInterval"
							type="number"
							bind:value={customInterval}
							min="1"
							error={errors.customInterval}
							disabled={loading}
						/>
					</div>

					<div class="task-form__section">
						<label for="customUnit" class="task-form__label">Unit</label>
						<Select
							id="customUnit"
							bind:value={customUnit}
							options={customUnitOptions}
							disabled={loading}
						/>
					</div>
				</div>
			{/if}
		</div>
	{/if}

	<div class="task-form__section">
		<label for="notes" class="task-form__label">Notes</label>
		<textarea
			id="notes"
			class="task-form__textarea"
			bind:value={notes}
			placeholder="Additional notes or reminders..."
			rows="3"
			disabled={loading}
		></textarea>
	</div>

	<div class="task-form__actions">
		<Button type="button" variant="secondary" on:click={onCancel} disabled={loading}>
			Cancel
		</Button>
		<Button type="submit" variant="primary" disabled={loading}>
			{loading ? 'Saving...' : task ? 'Update Task' : 'Add Task'}
		</Button>
	</div>
</form>

<style>
	.task-form {
		display: flex;
		flex-direction: column;
		gap: var(--spacing-4);
	}

	.task-form__section {
		display: flex;
		flex-direction: column;
		gap: var(--spacing-2);
	}

	.task-form__row {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: var(--spacing-4);
	}

	.task-form__label {
		font-size: var(--font-sm);
		font-weight: 600;
		color: var(--color-gray-700);
	}

	.task-form__checkbox-wrapper {
		display: flex;
		align-items: center;
		gap: var(--spacing-2);
	}

	.task-form__checkbox {
		width: 18px;
		height: 18px;
		cursor: pointer;
	}

	.task-form__checkbox-label {
		font-size: var(--font-base);
		color: var(--color-gray-900);
		cursor: pointer;
		user-select: none;
	}

	.task-form__recurrence {
		display: flex;
		flex-direction: column;
		gap: var(--spacing-3);
		padding: var(--spacing-4);
		background-color: var(--color-gray-50);
		border-radius: 4px;
		border: 1px solid var(--color-gray-200);
	}

	.task-form__textarea {
		width: 100%;
		padding: var(--spacing-2) var(--spacing-3);
		border: 1px solid var(--color-gray-300);
		border-radius: 4px;
		font-family: inherit;
		font-size: var(--font-base);
		color: var(--color-gray-900);
		resize: vertical;
		min-height: 80px;
		transition:
			border-color 0.2s,
			box-shadow 0.2s;
	}

	.task-form__textarea:focus {
		outline: none;
		border-color: var(--color-primary);
		box-shadow: 0 0 0 3px var(--color-primary-light);
	}

	.task-form__textarea:disabled {
		background-color: var(--color-gray-100);
		cursor: not-allowed;
	}

	.task-form__textarea::placeholder {
		color: var(--color-gray-500);
	}

	.task-form__actions {
		display: flex;
		justify-content: flex-end;
		gap: var(--spacing-3);
		padding-top: var(--spacing-3);
		border-top: 1px solid var(--color-gray-200);
	}

	@media (max-width: 768px) {
		.task-form__row {
			grid-template-columns: 1fr;
		}
	}
</style>
