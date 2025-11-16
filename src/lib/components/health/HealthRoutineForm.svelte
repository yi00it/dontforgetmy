<script lang="ts">
	/**
	 * HealthRoutineForm Component
	 * Form for creating and editing health routines
	 */

	import type { HealthRoutine, HealthRoutineInput } from '$lib/types/health';
	import { HealthType, FrequencyType } from '$lib/types';
	import Input from '$lib/components/ui/Input.svelte';
	import Select from '$lib/components/ui/Select.svelte';
	import Button from '$lib/components/ui/Button.svelte';

	export let routine: HealthRoutine | null = null;
	export let onSubmit: (data: HealthRoutineInput) => void | Promise<void>;
	export let onCancel: (() => void) | undefined = undefined;
	export let loading = false;

	// Form state
	let name = routine?.name || '';
	let type = routine?.type || HealthType.Medication;
	let dosage = routine?.dosage || '';
	let frequencyType = routine?.frequency.type || FrequencyType.Daily;
	let intervalValue = routine?.frequency.value || 1;
	let selectedDays = routine?.frequency.daysOfWeek || [];
	let reminderTimes = routine?.reminderTimes || ['09:00'];
	let startDate = routine?.startDate
		? routine.startDate.toISOString().split('T')[0]
		: new Date().toISOString().split('T')[0];
	let endDate = routine?.endDate ? routine.endDate.toISOString().split('T')[0] : '';
	let notes = routine?.notes || '';

	// Validation errors
	let errors: Record<string, string> = {};

	// Health type options
	const healthTypeOptions = Object.values(HealthType).map((value) => ({
		value,
		label: value.charAt(0).toUpperCase() + value.slice(1)
	}));

	// Frequency type options
	const frequencyTypeOptions = [
		{ value: FrequencyType.Daily, label: 'Daily' },
		{ value: FrequencyType.Weekly, label: 'Weekly' },
		{ value: FrequencyType.Interval, label: 'Every N Days' },
		{ value: FrequencyType.AsNeeded, label: 'As Needed' }
	];

	// Days of week for weekly frequency
	const daysOfWeek = [
		{ value: 0, label: 'Sun' },
		{ value: 1, label: 'Mon' },
		{ value: 2, label: 'Tue' },
		{ value: 3, label: 'Wed' },
		{ value: 4, label: 'Thu' },
		{ value: 5, label: 'Fri' },
		{ value: 6, label: 'Sat' }
	];

	function validateForm(): boolean {
		errors = {};

		if (!name.trim()) {
			errors.name = 'Name is required';
		}

		if (!startDate) {
			errors.startDate = 'Start date is required';
		}

		if (reminderTimes.length === 0 || reminderTimes.some((t) => !t.trim())) {
			errors.reminderTimes = 'At least one reminder time is required';
		}

		if (frequencyType === FrequencyType.Weekly && selectedDays.length === 0) {
			errors.frequency = 'Select at least one day for weekly frequency';
		}

		if (frequencyType === FrequencyType.Interval && intervalValue < 1) {
			errors.frequency = 'Interval must be at least 1 day';
		}

		return Object.keys(errors).length === 0;
	}

	async function handleSubmit() {
		if (!validateForm()) {
			return;
		}

		const data: HealthRoutineInput = {
			name: name.trim(),
			type,
			frequency: {
				type: frequencyType,
				value: frequencyType === FrequencyType.Interval ? intervalValue : undefined,
				daysOfWeek: frequencyType === FrequencyType.Weekly ? selectedDays : undefined
			},
			startDate: new Date(startDate),
			reminderTimes: reminderTimes.filter((t) => t.trim())
		};

		if (dosage.trim()) {
			data.dosage = dosage.trim();
		}

		if (endDate) {
			data.endDate = new Date(endDate);
		}

		if (notes.trim()) {
			data.notes = notes.trim();
		}

		await onSubmit(data);
	}

	function handleCancel() {
		if (onCancel) {
			onCancel();
		}
	}

	function clearError(field: string) {
		if (errors[field]) {
			const { [field]: _, ...rest } = errors;
			errors = rest;
		}
	}

	function addReminderTime() {
		reminderTimes = [...reminderTimes, '12:00'];
	}

	function removeReminderTime(index: number) {
		reminderTimes = reminderTimes.filter((_, i) => i !== index);
	}

	function toggleDay(day: number) {
		if (selectedDays.includes(day)) {
			selectedDays = selectedDays.filter((d) => d !== day);
		} else {
			selectedDays = [...selectedDays, day].sort((a, b) => a - b);
		}
	}
</script>

<form class="routine-form" on:submit|preventDefault={handleSubmit}>
	<div class="routine-form__fields">
		<Input
			label="Routine Name"
			placeholder="e.g., Morning Vitamin D"
			bind:value={name}
			error={errors.name}
			required
			on:input={() => clearError('name')}
		/>

		<div class="routine-form__row">
			<Select
				label="Type"
				options={healthTypeOptions}
				bind:value={type}
				required
			/>

			<Input
				label="Dosage"
				placeholder="e.g., 10mg, 2 pills"
				bind:value={dosage}
			/>
		</div>

		<div class="routine-form__section">
			<label class="routine-form__label">Frequency</label>
			<Select
				options={frequencyTypeOptions}
				bind:value={frequencyType}
				on:change={() => clearError('frequency')}
			/>

			{#if frequencyType === FrequencyType.Weekly}
				<div class="routine-form__days">
					{#each daysOfWeek as day}
						<button
							type="button"
							class="day-button"
							class:day-button--selected={selectedDays.includes(day.value)}
							on:click={() => toggleDay(day.value)}
						>
							{day.label}
						</button>
					{/each}
				</div>
			{/if}

			{#if frequencyType === FrequencyType.Interval}
				<div class="routine-form__interval">
					<label>Every</label>
					<input
						type="number"
						min="1"
						bind:value={intervalValue}
						class="routine-form__interval-input"
					/>
					<label>day(s)</label>
				</div>
			{/if}

			{#if errors.frequency}
				<p class="routine-form__error">{errors.frequency}</p>
			{/if}
		</div>

		<div class="routine-form__section">
			<div class="routine-form__section-header">
				<label class="routine-form__label">Reminder Times</label>
				<Button type="button" variant="ghost" size="sm" on:click={addReminderTime}>
					+ Add Time
				</Button>
			</div>

			<div class="routine-form__times">
				{#each reminderTimes as time, index}
					<div class="routine-form__time-row">
						<input
							type="time"
							bind:value={reminderTimes[index]}
							class="routine-form__time-input"
							on:input={() => clearError('reminderTimes')}
						/>
						{#if reminderTimes.length > 1}
							<Button
								type="button"
								variant="ghost"
								size="sm"
								on:click={() => removeReminderTime(index)}
							>
								✕
							</Button>
						{/if}
					</div>
				{/each}
			</div>

			{#if errors.reminderTimes}
				<p class="routine-form__error">{errors.reminderTimes}</p>
			{/if}
		</div>

		<div class="routine-form__row">
			<Input
				label="Start Date"
				type="date"
				bind:value={startDate}
				error={errors.startDate}
				required
				on:input={() => clearError('startDate')}
			/>

			<Input
				label="End Date (Optional)"
				type="date"
				bind:value={endDate}
			/>
		</div>

		<div class="routine-form__textarea-group">
			<label for="notes" class="routine-form__label">Notes</label>
			<textarea
				id="notes"
				class="routine-form__textarea"
				placeholder="Additional notes about this routine..."
				rows="3"
				bind:value={notes}
			></textarea>
		</div>
	</div>

	<div class="routine-form__actions">
		{#if onCancel}
			<Button type="button" variant="secondary" on:click={handleCancel} disabled={loading}>
				Cancel
			</Button>
		{/if}
		<Button type="submit" variant="primary" disabled={loading}>
			{loading ? 'Saving...' : routine ? 'Update Routine' : 'Add Routine'}
		</Button>
	</div>
</form>

<style>
	.routine-form {
		display: flex;
		flex-direction: column;
		gap: var(--spacing-6);
	}

	.routine-form__fields {
		display: flex;
		flex-direction: column;
		gap: var(--spacing-4);
	}

	.routine-form__row {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: var(--spacing-4);
	}

	.routine-form__section {
		display: flex;
		flex-direction: column;
		gap: var(--spacing-2);
	}

	.routine-form__section-header {
		display: flex;
		align-items: center;
		justify-content: space-between;
	}

	.routine-form__label {
		font-size: var(--font-sm);
		font-weight: 600;
		color: var(--color-gray-700);
	}

	.routine-form__days {
		display: grid;
		grid-template-columns: repeat(7, 1fr);
		gap: var(--spacing-2);
	}

	.day-button {
		padding: var(--spacing-2);
		border: 1px solid var(--color-gray-300);
		border-radius: 6px;
		background-color: white;
		color: var(--color-gray-700);
		font-size: var(--font-sm);
		font-weight: 500;
		cursor: pointer;
		transition:
			background-color 0.2s,
			border-color 0.2s,
			color 0.2s;
	}

	.day-button:hover {
		border-color: var(--color-primary);
		background-color: var(--color-gray-50);
	}

	.day-button--selected {
		background-color: var(--color-primary);
		border-color: var(--color-primary);
		color: white;
	}

	.routine-form__interval {
		display: flex;
		align-items: center;
		gap: var(--spacing-2);
		padding: var(--spacing-3);
		background-color: var(--color-gray-50);
		border-radius: 6px;
	}

	.routine-form__interval label {
		font-size: var(--font-sm);
		color: var(--color-gray-700);
	}

	.routine-form__interval-input {
		width: 80px;
		padding: var(--spacing-2) var(--spacing-3);
		border: 1px solid var(--color-gray-300);
		border-radius: 6px;
		font-size: var(--font-base);
	}

	.routine-form__times {
		display: flex;
		flex-direction: column;
		gap: var(--spacing-2);
	}

	.routine-form__time-row {
		display: flex;
		align-items: center;
		gap: var(--spacing-2);
	}

	.routine-form__time-input {
		flex: 1;
		padding: var(--spacing-3) var(--spacing-4);
		border: 1px solid var(--color-gray-300);
		border-radius: 6px;
		font-size: var(--font-base);
		transition:
			border-color 0.2s,
			box-shadow 0.2s;
	}

	.routine-form__time-input:hover {
		border-color: var(--color-gray-400);
	}

	.routine-form__time-input:focus {
		outline: none;
		border-color: var(--color-primary);
		box-shadow: 0 0 0 3px rgb(59 130 246 / 0.1);
	}

	.routine-form__textarea-group {
		display: flex;
		flex-direction: column;
		gap: var(--spacing-2);
	}

	.routine-form__textarea {
		width: 100%;
		padding: var(--spacing-3) var(--spacing-4);
		font-size: var(--font-base);
		font-family: inherit;
		border: 1px solid var(--color-gray-300);
		border-radius: 6px;
		background-color: white;
		color: var(--color-gray-900);
		resize: vertical;
		transition:
			border-color 0.2s,
			box-shadow 0.2s;
	}

	.routine-form__textarea:hover {
		border-color: var(--color-gray-400);
	}

	.routine-form__textarea:focus {
		outline: none;
		border-color: var(--color-primary);
		box-shadow: 0 0 0 3px rgb(59 130 246 / 0.1);
	}

	.routine-form__error {
		font-size: var(--font-xs);
		color: var(--color-error);
		margin: 0;
	}

	.routine-form__actions {
		display: flex;
		gap: var(--spacing-3);
		justify-content: flex-end;
		padding-top: var(--spacing-4);
		border-top: 1px solid var(--color-gray-200);
	}

	@media (max-width: 640px) {
		.routine-form__row {
			grid-template-columns: 1fr;
		}

		.routine-form__days {
			grid-template-columns: repeat(4, 1fr);
		}

		.routine-form__actions {
			flex-direction: column-reverse;
		}
	}
</style>
