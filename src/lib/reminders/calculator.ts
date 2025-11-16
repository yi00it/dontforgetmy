/**
 * Reminder Calculator
 * Core business logic for calculating reminders across all modules
 */

import type { DocumentReminder, ReminderInstance } from '$lib/types';
import {
	DocumentStatus,
	ReminderPriority,
	ReminderTimeframe,
	ReminderSourceType,
	ReminderStatus
} from '$lib/types';

/**
 * Calculate the number of days between two dates
 */
export function daysBetween(date1: Date, date2: Date): number {
	const msPerDay = 1000 * 60 * 60 * 24;
	const utc1 = Date.UTC(date1.getFullYear(), date1.getMonth(), date1.getDate());
	const utc2 = Date.UTC(date2.getFullYear(), date2.getMonth(), date2.getDate());
	return Math.floor((utc2 - utc1) / msPerDay);
}

/**
 * Calculate document status based on expiry date
 */
export function calculateDocumentStatus(expiryDate: Date, today: Date = new Date()): DocumentStatus {
	const daysUntilExpiry = daysBetween(today, expiryDate);

	if (daysUntilExpiry < 0) {
		return DocumentStatus.Expired;
	} else if (daysUntilExpiry < 7) {
		return DocumentStatus.Urgent;
	} else if (daysUntilExpiry < 30) {
		return DocumentStatus.Soon;
	} else {
		return DocumentStatus.OK;
	}
}

/**
 * Calculate priority based on days until due
 */
export function calculatePriority(daysUntilDue: number): ReminderPriority {
	if (daysUntilDue < 0) {
		return ReminderPriority.Urgent; // Overdue
	} else if (daysUntilDue === 0) {
		return ReminderPriority.Urgent; // Due today
	} else if (daysUntilDue <= 1) {
		return ReminderPriority.High; // Due tomorrow
	} else if (daysUntilDue <= 7) {
		return ReminderPriority.Medium; // Due this week
	} else {
		return ReminderPriority.Low; // Due later
	}
}

/**
 * Calculate timeframe for a reminder
 */
export function calculateTimeframe(dueDate: Date, today: Date = new Date()): ReminderTimeframe {
	const daysUntilDue = daysBetween(today, dueDate);

	if (daysUntilDue < 0) {
		return ReminderTimeframe.Overdue;
	} else if (daysUntilDue === 0) {
		return ReminderTimeframe.Today;
	} else if (daysUntilDue === 1) {
		return ReminderTimeframe.Tomorrow;
	} else if (daysUntilDue <= 7) {
		return ReminderTimeframe.ThisWeek;
	} else if (daysUntilDue <= 14) {
		return ReminderTimeframe.NextWeek;
	} else {
		return ReminderTimeframe.Later;
	}
}

/**
 * Generate reminder instances for a document based on its reminder offsets
 */
export function generateDocumentReminders(
	document: DocumentReminder,
	today: Date = new Date()
): ReminderInstance[] {
	const reminders: ReminderInstance[] = [];

	// Generate a reminder for each offset
	for (const offset of document.reminderOffsets) {
		const reminderDate = new Date(document.expiryDate);
		reminderDate.setDate(reminderDate.getDate() - offset);

		// Only include future or today's reminders
		if (daysBetween(today, reminderDate) >= 0) {
			const daysUntilDue = daysBetween(today, document.expiryDate);

			reminders.push({
				id: `doc_${document.id}_${offset}`,
				sourceId: document.id,
				sourceType: ReminderSourceType.Document,
				title: `${document.name} expires ${offset === 0 ? 'today' : `in ${daysUntilDue} days`}`,
				description: `Document type: ${document.type}`,
				dueDate: reminderDate,
				priority: calculatePriority(daysUntilDue),
				status: ReminderStatus.Pending,
				metadata: {
					documentType: document.type,
					expiryDate: document.expiryDate,
					offset: offset
				},
				createdAt: new Date(),
				updatedAt: new Date()
			});
		}
	}

	return reminders;
}

/**
 * Get all upcoming document reminders
 */
export function getUpcomingDocumentReminders(
	documents: DocumentReminder[],
	today: Date = new Date()
): ReminderInstance[] {
	const allReminders: ReminderInstance[] = [];

	for (const document of documents) {
		const documentReminders = generateDocumentReminders(document, today);
		allReminders.push(...documentReminders);
	}

	// Sort by due date (earliest first)
	allReminders.sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime());

	return allReminders;
}

/**
 * Group reminders by timeframe
 */
export function groupRemindersByTimeframe(
	reminders: ReminderInstance[],
	today: Date = new Date()
): Record<ReminderTimeframe, ReminderInstance[]> {
	const grouped: Record<ReminderTimeframe, ReminderInstance[]> = {
		[ReminderTimeframe.Overdue]: [],
		[ReminderTimeframe.Today]: [],
		[ReminderTimeframe.Tomorrow]: [],
		[ReminderTimeframe.ThisWeek]: [],
		[ReminderTimeframe.NextWeek]: [],
		[ReminderTimeframe.Later]: []
	};

	for (const reminder of reminders) {
		const timeframe = calculateTimeframe(reminder.dueDate, today);
		grouped[timeframe].push(reminder);
	}

	return grouped;
}

/**
 * Filter reminders by timeframe
 */
export function filterRemindersByTimeframe(
	reminders: ReminderInstance[],
	timeframe: ReminderTimeframe,
	today: Date = new Date()
): ReminderInstance[] {
	return reminders.filter((reminder) => {
		return calculateTimeframe(reminder.dueDate, today) === timeframe;
	});
}

/**
 * Get reminders due within N days
 */
export function getRemindersWithinDays(
	reminders: ReminderInstance[],
	days: number,
	today: Date = new Date()
): ReminderInstance[] {
	const futureDate = new Date(today);
	futureDate.setDate(futureDate.getDate() + days);

	return reminders.filter((reminder) => {
		return reminder.dueDate >= today && reminder.dueDate <= futureDate;
	});
}

/**
 * Format a date as relative time (e.g., "in 3 days", "tomorrow", "today")
 */
export function formatRelativeTime(date: Date, today: Date = new Date()): string {
	const days = daysBetween(today, date);

	if (days < 0) {
		const absDays = Math.abs(days);
		if (absDays === 1) return 'yesterday';
		return `${absDays} days ago`;
	} else if (days === 0) {
		return 'today';
	} else if (days === 1) {
		return 'tomorrow';
	} else if (days <= 7) {
		return `in ${days} days`;
	} else if (days <= 14) {
		return 'next week';
	} else if (days <= 30) {
		return `in ${days} days`;
	} else {
		const months = Math.floor(days / 30);
		if (months === 1) return 'in 1 month';
		return `in ${months} months`;
	}
}

/**
 * Format a date as a readable string
 */
export function formatDate(date: Date, format: 'short' | 'long' = 'short'): string {
	if (format === 'short') {
		return date.toLocaleDateString('en-US', {
			month: 'short',
			day: 'numeric',
			year: 'numeric'
		});
	} else {
		return date.toLocaleDateString('en-US', {
			weekday: 'long',
			month: 'long',
			day: 'numeric',
			year: 'numeric'
		});
	}
}
