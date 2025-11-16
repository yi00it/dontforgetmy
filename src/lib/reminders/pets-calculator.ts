/**
 * Pet Care Reminder Calculator
 * Calculates reminders for pet care tasks
 */

import type { PetCareTask } from '$lib/types/pets';
import { PetTaskType, RecurrenceType } from '$lib/types/pets';
import type { ReminderInstance } from '$lib/types';
import { ReminderSourceType, ReminderPriority, ReminderStatus } from '$lib/types';

/**
 * Calculate priority based on days until due and task type
 */
export function calculatePetTaskPriority(
	task: PetCareTask,
	now: Date = new Date()
): ReminderPriority {
	const daysUntilDue = Math.ceil(
		(task.dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
	);

	// High priority tasks (medical)
	const highPriorityTypes = [
		PetTaskType.Vaccination,
		PetTaskType.Medication,
		PetTaskType.VetCheckup
	];

	if (daysUntilDue < 0) {
		// Overdue
		return ReminderPriority.Urgent;
	} else if (daysUntilDue === 0) {
		// Due today
		return highPriorityTypes.includes(task.taskType)
			? ReminderPriority.Urgent
			: ReminderPriority.High;
	} else if (daysUntilDue <= 3) {
		// Due within 3 days
		return highPriorityTypes.includes(task.taskType)
			? ReminderPriority.High
			: ReminderPriority.Medium;
	} else if (daysUntilDue <= 7) {
		// Due within a week
		return highPriorityTypes.includes(task.taskType)
			? ReminderPriority.Medium
			: ReminderPriority.Low;
	}

	return ReminderPriority.Low;
}

/**
 * Generate a reminder message for a pet task
 */
export function generatePetReminderMessage(task: PetCareTask): string {
	const taskLabels: Record<PetTaskType, string> = {
		[PetTaskType.Vaccination]: 'vaccination',
		[PetTaskType.Medication]: 'medication',
		[PetTaskType.Grooming]: 'grooming',
		[PetTaskType.VetCheckup]: 'vet checkup',
		[PetTaskType.Feeding]: 'feeding',
		[PetTaskType.Training]: 'training',
		[PetTaskType.Exercise]: 'exercise',
		[PetTaskType.Other]: 'task'
	};

	const taskLabel = taskLabels[task.taskType];
	return `${task.petName}'s ${taskLabel}: ${task.description}`;
}

/**
 * Generate a reminder description with details
 */
export function generatePetReminderDescription(
	task: PetCareTask,
	now: Date = new Date()
): string {
	const parts: string[] = [];

	// Pet type
	parts.push(`Pet: ${task.petType.charAt(0).toUpperCase() + task.petType.slice(1)}`);

	// Days until due
	const daysUntilDue = Math.ceil(
		(task.dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
	);

	if (daysUntilDue < 0) {
		parts.push(`Overdue by ${Math.abs(daysUntilDue)} day${Math.abs(daysUntilDue) !== 1 ? 's' : ''}`);
	} else if (daysUntilDue === 0) {
		parts.push('Due today');
	} else if (daysUntilDue === 1) {
		parts.push('Due tomorrow');
	} else {
		parts.push(`Due in ${daysUntilDue} days`);
	}

	// Recurrence info
	if (task.recurrence) {
		const recurrenceLabels: Record<RecurrenceType, string> = {
			[RecurrenceType.Once]: 'One-time',
			[RecurrenceType.Daily]: 'Daily',
			[RecurrenceType.Weekly]: 'Weekly',
			[RecurrenceType.Monthly]: 'Monthly',
			[RecurrenceType.Yearly]: 'Yearly',
			[RecurrenceType.Custom]: 'Custom'
		};

		let recurrenceText = recurrenceLabels[task.recurrence.type];
		if (task.recurrence.type === RecurrenceType.Custom && task.recurrence.interval) {
			recurrenceText = `Every ${task.recurrence.interval} ${task.recurrence.unit}`;
		}
		parts.push(recurrenceText);
	}

	return parts.join(' • ');
}

/**
 * Generate reminders for a pet care task
 */
export function generatePetReminders(
	task: PetCareTask,
	now: Date = new Date()
): ReminderInstance[] {
	// Don't generate reminders for completed tasks
	if (task.completed) {
		return [];
	}

	// Don't generate reminders for tasks that are too far in the future (> 30 days)
	const daysUntilDue = Math.ceil(
		(task.dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
	);
	if (daysUntilDue > 30) {
		return [];
	}

	const priority = calculatePetTaskPriority(task, now);
	const message = generatePetReminderMessage(task);
	const description = generatePetReminderDescription(task, now);

	return [
		{
			id: `pet-${task.id}`,
			sourceType: ReminderSourceType.Pet,
			sourceId: task.id,
			title: message,
			description,
			dueDate: task.dueDate,
			priority,
			status: ReminderStatus.Pending,
			createdAt: now,
			updatedAt: now,
			metadata: {
				petName: task.petName,
				petType: task.petType,
				taskType: task.taskType,
				recurrence: task.recurrence
			}
		}
	];
}

/**
 * Get upcoming reminders for multiple pet tasks
 */
export function getUpcomingPetReminders(
	tasks: PetCareTask[],
	now: Date = new Date()
): ReminderInstance[] {
	const allReminders: ReminderInstance[] = [];

	for (const task of tasks) {
		const reminders = generatePetReminders(task, now);
		allReminders.push(...reminders);
	}

	// Sort by priority and due date
	allReminders.sort((a, b) => {
		// Priority order: urgent > high > medium > low
		const priorityOrder = {
			[ReminderPriority.Urgent]: 0,
			[ReminderPriority.High]: 1,
			[ReminderPriority.Medium]: 2,
			[ReminderPriority.Low]: 3
		};
		const aPriority = priorityOrder[a.priority];
		const bPriority = priorityOrder[b.priority];

		if (aPriority !== bPriority) {
			return aPriority - bPriority;
		}

		return a.dueDate.getTime() - b.dueDate.getTime();
	});

	return allReminders;
}

/**
 * Calculate the next occurrence of a recurring task
 */
export function calculateNextOccurrence(task: PetCareTask, fromDate: Date = new Date()): Date | null {
	if (!task.recurrence) {
		return null;
	}

	const next = new Date(fromDate);

	switch (task.recurrence.type) {
		case RecurrenceType.Daily:
			next.setDate(next.getDate() + 1);
			break;
		case RecurrenceType.Weekly:
			next.setDate(next.getDate() + 7);
			break;
		case RecurrenceType.Monthly:
			next.setMonth(next.getMonth() + 1);
			break;
		case RecurrenceType.Yearly:
			next.setFullYear(next.getFullYear() + 1);
			break;
		case RecurrenceType.Custom:
			if (task.recurrence.interval && task.recurrence.unit) {
				const interval = task.recurrence.interval;
				switch (task.recurrence.unit) {
					case 'days':
						next.setDate(next.getDate() + interval);
						break;
					case 'weeks':
						next.setDate(next.getDate() + interval * 7);
						break;
					case 'months':
						next.setMonth(next.getMonth() + interval);
						break;
					case 'years':
						next.setFullYear(next.getFullYear() + interval);
						break;
				}
			}
			break;
		case RecurrenceType.Once:
			return null;
	}

	return next;
}

/**
 * Format due date for display
 */
export function formatPetTaskDueDate(dueDate: Date, now: Date = new Date()): string {
	const daysUntilDue = Math.ceil((dueDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));

	if (daysUntilDue < 0) {
		const daysOverdue = Math.abs(daysUntilDue);
		return `Overdue by ${daysOverdue} day${daysOverdue !== 1 ? 's' : ''}`;
	} else if (daysUntilDue === 0) {
		return 'Due today';
	} else if (daysUntilDue === 1) {
		return 'Due tomorrow';
	} else if (daysUntilDue <= 7) {
		return `Due in ${daysUntilDue} days`;
	} else {
		return dueDate.toLocaleDateString();
	}
}

/**
 * Format recurrence for display
 */
export function formatRecurrence(recurrence?: { type: RecurrenceType; interval?: number; unit?: string }): string {
	if (!recurrence) {
		return 'One-time';
	}

	switch (recurrence.type) {
		case RecurrenceType.Once:
			return 'One-time';
		case RecurrenceType.Daily:
			return 'Daily';
		case RecurrenceType.Weekly:
			return 'Weekly';
		case RecurrenceType.Monthly:
			return 'Monthly';
		case RecurrenceType.Yearly:
			return 'Yearly';
		case RecurrenceType.Custom:
			if (recurrence.interval && recurrence.unit) {
				return `Every ${recurrence.interval} ${recurrence.unit}`;
			}
			return 'Custom';
		default:
			return 'Unknown';
	}
}
