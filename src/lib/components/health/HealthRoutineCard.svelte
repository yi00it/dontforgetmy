<script lang="ts">
	/**
	 * HealthRoutineCard Component
	 * Displays a health routine with next dose time and actions
	 */

	import type { HealthRoutine } from '$lib/types/health';
	import { HealthType, FrequencyType } from '$lib/types';
	import { getNextDoseTime, formatTime, formatHealthReminderTime } from '$lib/reminders/health-calculator';
	import Button from '$lib/components/ui/Button.svelte';

	export let routine: HealthRoutine;
	export let onEdit: ((routine: HealthRoutine) => void) | undefined = undefined;
	export let onDelete: ((routine: HealthRoutine) => void) | undefined = undefined;
	export let onMarkTaken: ((routine: HealthRoutine) => void) | undefined = undefined;

	// Health type icons
	const typeIcons = {
		[HealthType.Medication]: '💊',
		[HealthType.Vitamin]: '🌟',
		[HealthType.Supplement]: '🍃',
		[HealthType.Routine]: '🧘',
		[HealthType.Checkup]: '🏥'
	};

	// Frequency labels
	const frequencyLabels = {
		[FrequencyType.Daily]: 'Daily',
		[FrequencyType.Weekly]: 'Weekly',
		[FrequencyType.Interval]: 'Every',
		[FrequencyType.AsNeeded]: 'As Needed'
	};

	$: icon = typeIcons[routine.type];
	$: typeLabel = routine.type.charAt(0).toUpperCase() + routine.type.slice(1);
	$: nextDose = getNextDoseTime(routine);
	$: isActive = !routine.endDate || routine.endDate > new Date();

	function getFrequencyDescription(): string {
		const { frequency } = routine;
		const base = frequencyLabels[frequency.type];

		switch (frequency.type) {
			case FrequencyType.Daily:
				return `${base} ${routine.reminderTimes.length > 1 ? `(${routine.reminderTimes.length}x)` : ''}`;
			case FrequencyType.Weekly:
				const daysCount = frequency.daysOfWeek?.length || 0;
				return `${base} (${daysCount} day${daysCount !== 1 ? 's' : ''})`;
			case FrequencyType.Interval:
				return `${base} ${frequency.value} day${frequency.value !== 1 ? 's' : ''}`;
			case FrequencyType.AsNeeded:
				return base;
			default:
				return base;
		}
	}

	function handleEdit() {
		if (onEdit) onEdit(routine);
	}

	function handleDelete() {
		if (onDelete) onDelete(routine);
	}

	function handleMarkTaken() {
		if (onMarkTaken) onMarkTaken(routine);
	}
</script>

<div class="routine-card" class:routine-card--inactive={!isActive}>
	<div class="routine-card__header">
		<div class="routine-card__icon">{icon}</div>
		<div class="routine-card__info">
			<h3 class="routine-card__name">{routine.name}</h3>
			<p class="routine-card__type">{typeLabel}</p>
		</div>
		<div class="routine-card__actions">
			{#if onEdit}
				<Button variant="ghost" size="sm" on:click={handleEdit}>✏️</Button>
			{/if}
			{#if onDelete}
				<Button variant="ghost" size="sm" on:click={handleDelete}>🗑️</Button>
			{/if}
		</div>
	</div>

	<div class="routine-card__details">
		{#if routine.dosage}
			<div class="routine-card__detail">
				<span class="routine-card__label">Dosage:</span>
				<span class="routine-card__value">{routine.dosage}</span>
			</div>
		{/if}

		<div class="routine-card__detail">
			<span class="routine-card__label">Frequency:</span>
			<span class="routine-card__value">{getFrequencyDescription()}</span>
		</div>

		<div class="routine-card__detail">
			<span class="routine-card__label">Times:</span>
			<span class="routine-card__value">
				{routine.reminderTimes.map((t) => formatTime(new Date(`2000-01-01T${t}`))).join(', ')}
			</span>
		</div>

		{#if nextDose && isActive}
			<div class="routine-card__next-dose">
				<span class="routine-card__label">Next Dose:</span>
				<span class="routine-card__value routine-card__value--highlight">
					{formatHealthReminderTime(nextDose)}
				</span>
			</div>
		{/if}

		{#if !isActive}
			<div class="routine-card__status routine-card__status--inactive">
				Ended {routine.endDate ? new Date(routine.endDate).toLocaleDateString() : ''}
			</div>
		{/if}
	</div>

	{#if routine.notes}
		<div class="routine-card__notes">
			<p>{routine.notes}</p>
		</div>
	{/if}

	{#if isActive && nextDose && onMarkTaken}
		<div class="routine-card__footer">
			<Button variant="primary" size="sm" on:click={handleMarkTaken}>✓ Mark as Taken</Button>
		</div>
	{/if}
</div>

<style>
	.routine-card {
		display: flex;
		flex-direction: column;
		gap: var(--spacing-3);
		padding: var(--spacing-4);
		background: white;
		border-radius: 8px;
		border: 1px solid var(--color-gray-200);
		box-shadow: 0 1px 3px 0 rgb(0 0 0 / 0.1);
		transition:
			box-shadow 0.2s,
			transform 0.2s;
	}

	.routine-card:hover {
		box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1);
		transform: translateY(-2px);
	}

	.routine-card--inactive {
		opacity: 0.6;
		background-color: var(--color-gray-50);
	}

	.routine-card__header {
		display: flex;
		align-items: flex-start;
		gap: var(--spacing-3);
	}

	.routine-card__icon {
		font-size: 2rem;
		line-height: 1;
		flex-shrink: 0;
	}

	.routine-card__info {
		flex: 1;
		min-width: 0;
	}

	.routine-card__name {
		font-size: var(--font-lg);
		font-weight: 600;
		color: var(--color-gray-900);
		margin: 0 0 var(--spacing-1) 0;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.routine-card__type {
		font-size: var(--font-sm);
		color: var(--color-gray-600);
		margin: 0;
		text-transform: capitalize;
	}

	.routine-card__actions {
		display: flex;
		gap: var(--spacing-1);
		flex-shrink: 0;
	}

	.routine-card__details {
		display: flex;
		flex-direction: column;
		gap: var(--spacing-2);
	}

	.routine-card__detail {
		display: flex;
		align-items: baseline;
		gap: var(--spacing-2);
		font-size: var(--font-sm);
	}

	.routine-card__label {
		color: var(--color-gray-600);
		font-weight: 500;
		min-width: 80px;
	}

	.routine-card__value {
		color: var(--color-gray-900);
		flex: 1;
	}

	.routine-card__value--highlight {
		color: var(--color-primary);
		font-weight: 600;
	}

	.routine-card__next-dose {
		display: flex;
		align-items: baseline;
		gap: var(--spacing-2);
		padding: var(--spacing-2) var(--spacing-3);
		background-color: var(--color-primary-light);
		border-radius: 4px;
		font-size: var(--font-sm);
	}

	.routine-card__status {
		padding: var(--spacing-2);
		border-radius: 4px;
		text-align: center;
		font-size: var(--font-sm);
		font-weight: 500;
	}

	.routine-card__status--inactive {
		background-color: var(--color-gray-200);
		color: var(--color-gray-700);
	}

	.routine-card__notes {
		padding-top: var(--spacing-2);
		border-top: 1px solid var(--color-gray-200);
	}

	.routine-card__notes p {
		font-size: var(--font-sm);
		color: var(--color-gray-700);
		margin: 0;
		line-height: 1.5;
	}

	.routine-card__footer {
		display: flex;
		justify-content: flex-end;
		padding-top: var(--spacing-2);
		border-top: 1px solid var(--color-gray-200);
	}

	@media (max-width: 640px) {
		.routine-card__header {
			flex-wrap: wrap;
		}

		.routine-card__actions {
			width: 100%;
			justify-content: flex-end;
		}
	}
</style>
