<script lang="ts">
	/**
	 * ReminderCard Component
	 * Displays a single reminder with priority and timeframe information
	 */

	import type { ReminderInstance } from '$lib/types';
	import { ReminderPriority, ReminderTimeframe } from '$lib/types';
	import { formatRelativeTime } from '$lib/reminders/calculator';

	export let reminder: ReminderInstance;
	export let onClick: (() => void) | undefined = undefined;

	// Priority color mapping
	const priorityColors = {
		[ReminderPriority.Urgent]: 'var(--color-error)',
		[ReminderPriority.High]: 'var(--color-warning)',
		[ReminderPriority.Medium]: 'var(--color-info)',
		[ReminderPriority.Low]: 'var(--color-gray-500)'
	};

	// Priority labels
	const priorityLabels = {
		[ReminderPriority.Urgent]: 'Urgent',
		[ReminderPriority.High]: 'High',
		[ReminderPriority.Medium]: 'Medium',
		[ReminderPriority.Low]: 'Low'
	};

	$: priorityColor = priorityColors[reminder.priority];
	$: priorityLabel = priorityLabels[reminder.priority];
	$: relativeTime = formatRelativeTime(reminder.dueDate);
	$: isClickable = !!onClick;
</script>

<div
	class="reminder-card"
	class:reminder-card--clickable={isClickable}
	role={isClickable ? 'button' : undefined}
	tabindex={isClickable ? 0 : undefined}
	on:click={onClick}
	on:keydown={(e) => {
		if (isClickable && (e.key === 'Enter' || e.key === ' ')) {
			e.preventDefault();
			onClick?.();
		}
	}}
>
	<div class="reminder-card__header">
		<h3 class="reminder-card__title">{reminder.title}</h3>
		<span class="reminder-card__priority" style="color: {priorityColor}">
			{priorityLabel}
		</span>
	</div>

	{#if reminder.description}
		<p class="reminder-card__description">{reminder.description}</p>
	{/if}

	<div class="reminder-card__footer">
		<span class="reminder-card__time">{relativeTime}</span>
		{#if reminder.metadata?.documentType}
			<span class="reminder-card__type">{reminder.metadata.documentType}</span>
		{/if}
	</div>
</div>

<style>
	.reminder-card {
		display: flex;
		flex-direction: column;
		gap: var(--spacing-2);
		padding: var(--spacing-4);
		background-color: white;
		border: 1px solid var(--color-gray-200);
		border-radius: 8px;
		transition:
			border-color 0.2s,
			box-shadow 0.2s,
			transform 0.2s;
	}

	.reminder-card--clickable {
		cursor: pointer;
	}

	.reminder-card--clickable:hover {
		border-color: var(--color-primary);
		box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1);
		transform: translateY(-2px);
	}

	.reminder-card--clickable:focus {
		outline: none;
		border-color: var(--color-primary);
		box-shadow: 0 0 0 3px rgb(59 130 246 / 0.1);
	}

	.reminder-card__header {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: var(--spacing-3);
	}

	.reminder-card__title {
		font-size: var(--font-base);
		font-weight: 600;
		color: var(--color-gray-900);
		margin: 0;
		flex: 1;
	}

	.reminder-card__priority {
		font-size: var(--font-xs);
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.5px;
		white-space: nowrap;
	}

	.reminder-card__description {
		font-size: var(--font-sm);
		color: var(--color-gray-600);
		margin: 0;
		line-height: 1.5;
	}

	.reminder-card__footer {
		display: flex;
		align-items: center;
		justify-content: space-between;
		gap: var(--spacing-3);
		font-size: var(--font-xs);
		color: var(--color-gray-500);
	}

	.reminder-card__time {
		font-weight: 500;
	}

	.reminder-card__type {
		padding: var(--spacing-1) var(--spacing-2);
		background-color: var(--color-gray-100);
		border-radius: 4px;
		text-transform: capitalize;
	}
</style>
