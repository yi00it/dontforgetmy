/**
 * Home Inventory Reminder Calculator
 * Calculates reminders for expiring items and low stock levels
 */

import type { HomeItem } from '$lib/types/home';
import { HomeItemStatus } from '$lib/types/home';
import type { ReminderInstance } from '$lib/types';
import { ReminderSourceType, ReminderPriority, ReminderStatus } from '$lib/types';

/**
 * Calculate the status of a home item based on quantity and expiry
 */
export function calculateHomeItemStatus(
	item: HomeItem,
	now: Date = new Date()
): HomeItemStatus {
	// Check expiry first (higher priority)
	if (item.expiryDate) {
		const daysUntilExpiry = Math.ceil(
			(item.expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
		);

		if (daysUntilExpiry < 0) {
			return HomeItemStatus.Expired;
		} else if (daysUntilExpiry <= 7) {
			return HomeItemStatus.ExpiringSoon;
		}
	}

	// Check stock levels
	if (item.quantity === 0) {
		return HomeItemStatus.OutOfStock;
	} else if (item.quantity <= item.lowStockThreshold) {
		return HomeItemStatus.LowStock;
	}

	return HomeItemStatus.InStock;
}

/**
 * Calculate priority based on item status
 */
export function calculateHomePriority(status: HomeItemStatus): ReminderPriority {
	switch (status) {
		case HomeItemStatus.Expired:
		case HomeItemStatus.OutOfStock:
			return ReminderPriority.Urgent;
		case HomeItemStatus.ExpiringSoon:
			return ReminderPriority.High;
		case HomeItemStatus.LowStock:
			return ReminderPriority.Medium;
		default:
			return ReminderPriority.Low;
	}
}

/**
 * Generate a reminder message based on item status
 */
export function generateHomeReminderMessage(item: HomeItem, status: HomeItemStatus): string {
	switch (status) {
		case HomeItemStatus.Expired:
			return `${item.name} has expired`;
		case HomeItemStatus.ExpiringSoon:
			return `${item.name} expires soon`;
		case HomeItemStatus.OutOfStock:
			return `${item.name} is out of stock`;
		case HomeItemStatus.LowStock:
			return `${item.name} is running low (${item.quantity} ${item.unit || 'left'})`;
		default:
			return `${item.name} status update`;
	}
}

/**
 * Generate a reminder description with details
 */
export function generateHomeReminderDescription(
	item: HomeItem,
	status: HomeItemStatus,
	now: Date = new Date()
): string {
	const parts: string[] = [];

	// Stock info
	if (item.quantity === 0) {
		parts.push('Out of stock');
	} else {
		parts.push(`${item.quantity} ${item.unit || 'items'} remaining`);
	}

	// Location
	if (item.location) {
		parts.push(`Location: ${item.location}`);
	}

	// Expiry info
	if (item.expiryDate) {
		const daysUntilExpiry = Math.ceil(
			(item.expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
		);

		if (daysUntilExpiry < 0) {
			parts.push(`Expired ${Math.abs(daysUntilExpiry)} days ago`);
		} else if (daysUntilExpiry === 0) {
			parts.push('Expires today');
		} else if (daysUntilExpiry === 1) {
			parts.push('Expires tomorrow');
		} else {
			parts.push(`Expires in ${daysUntilExpiry} days`);
		}
	}

	return parts.join(' • ');
}

/**
 * Generate reminders for a home item
 */
export function generateHomeReminders(
	item: HomeItem,
	now: Date = new Date()
): ReminderInstance[] {
	const status = calculateHomeItemStatus(item, now);

	// Only generate reminders for actionable statuses
	if (status === HomeItemStatus.InStock) {
		return [];
	}

	const priority = calculateHomePriority(status);
	const message = generateHomeReminderMessage(item, status);
	const description = generateHomeReminderDescription(item, status, now);

	// Use expiry date as due date, or current date for stock issues
	const dueDate = item.expiryDate || now;

	return [
		{
			id: `home-${item.id}-${status}`,
			sourceType: ReminderSourceType.Home,
			sourceId: item.id,
			title: message,
			description,
			dueDate,
			priority,
			status: ReminderStatus.Pending,
			createdAt: now,
			updatedAt: now,
			metadata: {
				itemName: item.name,
				category: item.category,
				status,
				quantity: item.quantity,
				location: item.location
			}
		}
	];
}

/**
 * Get upcoming reminders for multiple home items
 */
export function getUpcomingHomeReminders(items: HomeItem[], now: Date = new Date()): ReminderInstance[] {
	const allReminders: ReminderInstance[] = [];

	for (const item of items) {
		const reminders = generateHomeReminders(item, now);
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
 * Format stock level for display
 */
export function formatStockLevel(item: HomeItem): string {
	if (item.quantity === 0) {
		return 'Out of stock';
	}

	const unit = item.unit || 'items';
	return `${item.quantity} ${unit}`;
}

/**
 * Get days until expiry
 */
export function getDaysUntilExpiry(expiryDate: Date, now: Date = new Date()): number {
	return Math.ceil((expiryDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

/**
 * Format expiry date for display
 */
export function formatExpiryDate(expiryDate: Date, now: Date = new Date()): string {
	const days = getDaysUntilExpiry(expiryDate, now);

	if (days < 0) {
		return `Expired ${Math.abs(days)} ${Math.abs(days) === 1 ? 'day' : 'days'} ago`;
	} else if (days === 0) {
		return 'Expires today';
	} else if (days === 1) {
		return 'Expires tomorrow';
	} else if (days <= 7) {
		return `Expires in ${days} days`;
	} else {
		return expiryDate.toLocaleDateString();
	}
}
