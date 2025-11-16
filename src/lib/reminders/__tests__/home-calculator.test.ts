/**
 * Tests for Home Inventory Reminder Calculator
 */

import { describe, it, expect } from 'vitest';
import type { HomeItem } from '$lib/types/home';
import { HomeCategory, HomeItemStatus } from '$lib/types/home';
import { ReminderSourceType } from '$lib/types';
import {
	calculateHomeItemStatus,
	calculateHomePriority,
	generateHomeReminderMessage,
	generateHomeReminderDescription,
	generateHomeReminders,
	getUpcomingHomeReminders,
	formatStockLevel,
	getDaysUntilExpiry,
	formatExpiryDate
} from '../home-calculator';

describe('calculateHomeItemStatus', () => {
	it('should return Expired for items past expiry date', () => {
		const now = new Date('2025-01-15T12:00:00Z');
		const item: HomeItem = {
			id: '1',
			name: 'Milk',
			category: HomeCategory.Food,
			quantity: 2,
			lowStockThreshold: 1,
			expiryDate: new Date('2025-01-10T00:00:00Z'),
			createdAt: now,
			updatedAt: now
		};

		expect(calculateHomeItemStatus(item, now)).toBe(HomeItemStatus.Expired);
	});

	it('should return ExpiringSoon for items within 7 days of expiry', () => {
		const now = new Date('2025-01-15T12:00:00Z');
		const item: HomeItem = {
			id: '1',
			name: 'Milk',
			category: HomeCategory.Food,
			quantity: 2,
			lowStockThreshold: 1,
			expiryDate: new Date('2025-01-20T00:00:00Z'),
			createdAt: now,
			updatedAt: now
		};

		expect(calculateHomeItemStatus(item, now)).toBe(HomeItemStatus.ExpiringSoon);
	});

	it('should return OutOfStock for items with zero quantity', () => {
		const now = new Date('2025-01-15T12:00:00Z');
		const item: HomeItem = {
			id: '1',
			name: 'Paper Towels',
			category: HomeCategory.Cleaning,
			quantity: 0,
			lowStockThreshold: 2,
			createdAt: now,
			updatedAt: now
		};

		expect(calculateHomeItemStatus(item, now)).toBe(HomeItemStatus.OutOfStock);
	});

	it('should return LowStock for items at or below threshold', () => {
		const now = new Date('2025-01-15T12:00:00Z');
		const item: HomeItem = {
			id: '1',
			name: 'Paper Towels',
			category: HomeCategory.Cleaning,
			quantity: 2,
			lowStockThreshold: 2,
			createdAt: now,
			updatedAt: now
		};

		expect(calculateHomeItemStatus(item, now)).toBe(HomeItemStatus.LowStock);
	});

	it('should return InStock for items above threshold and not expiring soon', () => {
		const now = new Date('2025-01-15T12:00:00Z');
		const item: HomeItem = {
			id: '1',
			name: 'Paper Towels',
			category: HomeCategory.Cleaning,
			quantity: 5,
			lowStockThreshold: 2,
			expiryDate: new Date('2025-03-15T00:00:00Z'),
			createdAt: now,
			updatedAt: now
		};

		expect(calculateHomeItemStatus(item, now)).toBe(HomeItemStatus.InStock);
	});

	it('should prioritize expiry over stock status', () => {
		const now = new Date('2025-01-15T12:00:00Z');
		const item: HomeItem = {
			id: '1',
			name: 'Milk',
			category: HomeCategory.Food,
			quantity: 10, // High stock
			lowStockThreshold: 2,
			expiryDate: new Date('2025-01-16T00:00:00Z'), // Expiring soon
			createdAt: now,
			updatedAt: now
		};

		expect(calculateHomeItemStatus(item, now)).toBe(HomeItemStatus.ExpiringSoon);
	});
});

describe('calculateHomePriority', () => {
	it('should return urgent for expired items', () => {
		expect(calculateHomePriority(HomeItemStatus.Expired)).toBe('urgent');
	});

	it('should return urgent for out of stock items', () => {
		expect(calculateHomePriority(HomeItemStatus.OutOfStock)).toBe('urgent');
	});

	it('should return high for expiring soon items', () => {
		expect(calculateHomePriority(HomeItemStatus.ExpiringSoon)).toBe('high');
	});

	it('should return medium for low stock items', () => {
		expect(calculateHomePriority(HomeItemStatus.LowStock)).toBe('medium');
	});

	it('should return low for in stock items', () => {
		expect(calculateHomePriority(HomeItemStatus.InStock)).toBe('low');
	});
});

describe('generateHomeReminderMessage', () => {
	const now = new Date('2025-01-15T12:00:00Z');
	const item: HomeItem = {
		id: '1',
		name: 'Milk',
		category: HomeCategory.Food,
		quantity: 2,
		unit: 'liters',
		lowStockThreshold: 1,
		createdAt: now,
		updatedAt: now
	};

	it('should generate message for expired items', () => {
		expect(generateHomeReminderMessage(item, HomeItemStatus.Expired)).toBe('Milk has expired');
	});

	it('should generate message for expiring soon items', () => {
		expect(generateHomeReminderMessage(item, HomeItemStatus.ExpiringSoon)).toBe(
			'Milk expires soon'
		);
	});

	it('should generate message for out of stock items', () => {
		expect(generateHomeReminderMessage(item, HomeItemStatus.OutOfStock)).toBe(
			'Milk is out of stock'
		);
	});

	it('should generate message for low stock items', () => {
		expect(generateHomeReminderMessage(item, HomeItemStatus.LowStock)).toBe(
			'Milk is running low (2 liters)'
		);
	});

	it('should use "left" when no unit specified', () => {
		const itemNoUnit = { ...item, unit: undefined };
		expect(generateHomeReminderMessage(itemNoUnit, HomeItemStatus.LowStock)).toBe(
			'Milk is running low (2 left)'
		);
	});
});

describe('generateHomeReminderDescription', () => {
	const now = new Date('2025-01-15T12:00:00Z');

	it('should include stock level and location', () => {
		const item: HomeItem = {
			id: '1',
			name: 'Milk',
			category: HomeCategory.Food,
			quantity: 2,
			unit: 'liters',
			lowStockThreshold: 1,
			location: 'Fridge',
			createdAt: now,
			updatedAt: now
		};

		const description = generateHomeReminderDescription(item, HomeItemStatus.LowStock, now);
		expect(description).toContain('2 liters remaining');
		expect(description).toContain('Location: Fridge');
	});

	it('should show "Out of stock" for zero quantity', () => {
		const item: HomeItem = {
			id: '1',
			name: 'Paper Towels',
			category: HomeCategory.Cleaning,
			quantity: 0,
			lowStockThreshold: 2,
			createdAt: now,
			updatedAt: now
		};

		const description = generateHomeReminderDescription(item, HomeItemStatus.OutOfStock, now);
		expect(description).toContain('Out of stock');
	});

	it('should include expiry information when present', () => {
		const item: HomeItem = {
			id: '1',
			name: 'Milk',
			category: HomeCategory.Food,
			quantity: 2,
			lowStockThreshold: 1,
			expiryDate: new Date('2025-01-18T00:00:00Z'),
			createdAt: now,
			updatedAt: now
		};

		const description = generateHomeReminderDescription(item, HomeItemStatus.ExpiringSoon, now);
		expect(description).toContain('Expires in 3 days');
	});

	it('should show "Expires today" for same day expiry', () => {
		const item: HomeItem = {
			id: '1',
			name: 'Milk',
			category: HomeCategory.Food,
			quantity: 2,
			lowStockThreshold: 1,
			expiryDate: new Date('2025-01-15T23:59:59Z'),
			createdAt: now,
			updatedAt: now
		};

		const description = generateHomeReminderDescription(item, HomeItemStatus.ExpiringSoon, now);
		expect(description).toContain('Expires today');
	});
});

describe('generateHomeReminders', () => {
	const now = new Date('2025-01-15T12:00:00Z');

	it('should generate reminder for expired item', () => {
		const item: HomeItem = {
			id: '1',
			name: 'Milk',
			category: HomeCategory.Food,
			quantity: 2,
			lowStockThreshold: 1,
			expiryDate: new Date('2025-01-10T00:00:00Z'),
			createdAt: now,
			updatedAt: now
		};

		const reminders = generateHomeReminders(item, now);
		expect(reminders).toHaveLength(1);
		expect(reminders[0].title).toBe('Milk has expired');
		expect(reminders[0].priority).toBe('urgent');
		expect(reminders[0].sourceType).toBe(ReminderSourceType.Home);
	});

	it('should generate reminder for low stock item', () => {
		const item: HomeItem = {
			id: '1',
			name: 'Paper Towels',
			category: HomeCategory.Cleaning,
			quantity: 1,
			lowStockThreshold: 2,
			createdAt: now,
			updatedAt: now
		};

		const reminders = generateHomeReminders(item, now);
		expect(reminders).toHaveLength(1);
		expect(reminders[0].title).toContain('running low');
		expect(reminders[0].priority).toBe('medium');
	});

	it('should not generate reminder for in-stock items', () => {
		const item: HomeItem = {
			id: '1',
			name: 'Paper Towels',
			category: HomeCategory.Cleaning,
			quantity: 10,
			lowStockThreshold: 2,
			createdAt: now,
			updatedAt: now
		};

		const reminders = generateHomeReminders(item, now);
		expect(reminders).toHaveLength(0);
	});

	it('should include metadata in reminder', () => {
		const item: HomeItem = {
			id: '1',
			name: 'Milk',
			category: HomeCategory.Food,
			quantity: 0,
			lowStockThreshold: 1,
			location: 'Fridge',
			createdAt: now,
			updatedAt: now
		};

		const reminders = generateHomeReminders(item, now);
		expect(reminders[0].metadata).toMatchObject({
			itemName: 'Milk',
			category: HomeCategory.Food,
			status: HomeItemStatus.OutOfStock,
			quantity: 0,
			location: 'Fridge'
		});
	});
});

describe('getUpcomingHomeReminders', () => {
	const now = new Date('2025-01-15T12:00:00Z');

	it('should aggregate reminders from multiple items', () => {
		const items: HomeItem[] = [
			{
				id: '1',
				name: 'Milk',
				category: HomeCategory.Food,
				quantity: 0,
				lowStockThreshold: 1,
				createdAt: now,
				updatedAt: now
			},
			{
				id: '2',
				name: 'Bread',
				category: HomeCategory.Food,
				quantity: 3,
				lowStockThreshold: 2,
				expiryDate: new Date('2025-01-16T00:00:00Z'),
				createdAt: now,
				updatedAt: now
			}
		];

		const reminders = getUpcomingHomeReminders(items, now);
		expect(reminders).toHaveLength(2);
	});

	it('should sort reminders by priority then date', () => {
		const items: HomeItem[] = [
			{
				id: '1',
				name: 'Item Low Stock',
				category: HomeCategory.Food,
				quantity: 1,
				lowStockThreshold: 2,
				createdAt: now,
				updatedAt: now
			},
			{
				id: '2',
				name: 'Item Expired',
				category: HomeCategory.Food,
				quantity: 5,
				lowStockThreshold: 1,
				expiryDate: new Date('2025-01-10T00:00:00Z'),
				createdAt: now,
				updatedAt: now
			}
		];

		const reminders = getUpcomingHomeReminders(items, now);
		expect(reminders[0].title).toContain('Expired'); // Urgent priority first
		expect(reminders[1].title).toContain('running low'); // Medium priority second
	});

	it('should exclude in-stock items', () => {
		const items: HomeItem[] = [
			{
				id: '1',
				name: 'Item In Stock',
				category: HomeCategory.Food,
				quantity: 10,
				lowStockThreshold: 2,
				createdAt: now,
				updatedAt: now
			},
			{
				id: '2',
				name: 'Item Low Stock',
				category: HomeCategory.Food,
				quantity: 1,
				lowStockThreshold: 2,
				createdAt: now,
				updatedAt: now
			}
		];

		const reminders = getUpcomingHomeReminders(items, now);
		expect(reminders).toHaveLength(1);
	});
});

describe('formatStockLevel', () => {
	it('should format stock with quantity and unit', () => {
		const item: HomeItem = {
			id: '1',
			name: 'Milk',
			category: HomeCategory.Food,
			quantity: 3,
			unit: 'liters',
			lowStockThreshold: 1,
			createdAt: new Date(),
			updatedAt: new Date()
		};

		expect(formatStockLevel(item)).toBe('3 liters');
	});

	it('should use "items" when no unit specified', () => {
		const item: HomeItem = {
			id: '1',
			name: 'Paper Towels',
			category: HomeCategory.Cleaning,
			quantity: 5,
			lowStockThreshold: 2,
			createdAt: new Date(),
			updatedAt: new Date()
		};

		expect(formatStockLevel(item)).toBe('5 items');
	});

	it('should show "Out of stock" for zero quantity', () => {
		const item: HomeItem = {
			id: '1',
			name: 'Milk',
			category: HomeCategory.Food,
			quantity: 0,
			lowStockThreshold: 1,
			createdAt: new Date(),
			updatedAt: new Date()
		};

		expect(formatStockLevel(item)).toBe('Out of stock');
	});
});

describe('getDaysUntilExpiry', () => {
	it('should return positive days for future expiry', () => {
		const now = new Date('2025-01-15T12:00:00Z');
		const expiry = new Date('2025-01-20T00:00:00Z');
		expect(getDaysUntilExpiry(expiry, now)).toBe(5);
	});

	it('should return negative days for past expiry', () => {
		const now = new Date('2025-01-15T12:00:00Z');
		const expiry = new Date('2025-01-10T00:00:00Z');
		expect(getDaysUntilExpiry(expiry, now)).toBe(-5);
	});

	it('should return 0 for same day', () => {
		const now = new Date('2025-01-15T12:00:00Z');
		const expiry = new Date('2025-01-15T23:59:59Z');
		expect(getDaysUntilExpiry(expiry, now)).toBe(0);
	});
});

describe('formatExpiryDate', () => {
	const now = new Date('2025-01-15T12:00:00Z');

	it('should format past expiry dates', () => {
		const expiry = new Date('2025-01-10T00:00:00Z');
		expect(formatExpiryDate(expiry, now)).toBe('Expired 5 days ago');
	});

	it('should format "Expired 1 day ago" correctly', () => {
		const expiry = new Date('2025-01-14T00:00:00Z');
		expect(formatExpiryDate(expiry, now)).toBe('Expired 1 day ago');
	});

	it('should show "Expires today" for same day', () => {
		const expiry = new Date('2025-01-15T23:59:59Z');
		expect(formatExpiryDate(expiry, now)).toBe('Expires today');
	});

	it('should show "Expires tomorrow" for next day', () => {
		const expiry = new Date('2025-01-16T00:00:00Z');
		expect(formatExpiryDate(expiry, now)).toBe('Expires tomorrow');
	});

	it('should show days for dates within a week', () => {
		const expiry = new Date('2025-01-20T00:00:00Z');
		expect(formatExpiryDate(expiry, now)).toBe('Expires in 5 days');
	});

	it('should show full date for dates beyond a week', () => {
		const expiry = new Date('2025-02-01T00:00:00Z');
		const formatted = formatExpiryDate(expiry, now);
		expect(formatted).toContain('2/1/2025');
	});
});
