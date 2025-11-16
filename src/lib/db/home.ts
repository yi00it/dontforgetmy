/**
 * Home Inventory Database Operations
 * CRUD operations for home items
 */

import { db } from './schema';
import type {
	HomeItem,
	HomeItemInput,
	HomeFilter,
	HomeSort,
	HomeItemStatus,
	HomeCategory
} from '$lib/types';

/**
 * Generate a unique ID
 */
function generateId(): string {
	return `home_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Create a new home item
 */
export async function createHomeItem(input: HomeItemInput): Promise<HomeItem> {
	const now = new Date();
	const item: HomeItem = {
		id: generateId(),
		name: input.name,
		category: input.category,
		quantity: input.quantity,
		unit: input.unit,
		lowStockThreshold: input.lowStockThreshold || 1,
		expiryDate: input.expiryDate,
		location: input.location,
		notes: input.notes,
		createdAt: now,
		updatedAt: now
	};

	await db.homeItems.add(item);
	return item;
}

/**
 * Get a home item by ID
 */
export async function getHomeItem(id: string): Promise<HomeItem | undefined> {
	return await db.homeItems.get(id);
}

/**
 * Get all home items
 */
export async function getAllHomeItems(): Promise<HomeItem[]> {
	return await db.homeItems.toArray();
}

/**
 * Update a home item
 */
export async function updateHomeItem(
	id: string,
	updates: Partial<HomeItemInput>
): Promise<HomeItem | undefined> {
	const item = await db.homeItems.get(id);
	if (!item) {
		throw new Error(`Home item with id ${id} not found`);
	}

	await db.homeItems.update(id, {
		...updates,
		updatedAt: new Date()
	});

	return await db.homeItems.get(id);
}

/**
 * Delete a home item
 */
export async function deleteHomeItem(id: string): Promise<void> {
	await db.homeItems.delete(id);
}

/**
 * Update item quantity
 */
export async function updateQuantity(id: string, quantity: number): Promise<void> {
	await db.homeItems.update(id, {
		quantity,
		updatedAt: new Date()
	});
}

/**
 * Increment item quantity
 */
export async function incrementQuantity(id: string, amount: number = 1): Promise<void> {
	const item = await db.homeItems.get(id);
	if (item) {
		await updateQuantity(id, item.quantity + amount);
	}
}

/**
 * Decrement item quantity
 */
export async function decrementQuantity(id: string, amount: number = 1): Promise<void> {
	const item = await db.homeItems.get(id);
	if (item) {
		await updateQuantity(id, Math.max(0, item.quantity - amount));
	}
}

/**
 * Calculate home item status
 */
export function calculateHomeItemStatus(item: HomeItem, today: Date = new Date()): HomeItemStatus {
	// Check expiry first
	if (item.expiryDate) {
		const daysUntilExpiry = Math.floor(
			(item.expiryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
		);

		if (daysUntilExpiry < 0) {
			return 'expired' as HomeItemStatus;
		} else if (daysUntilExpiry < 7) {
			return 'expiring_soon' as HomeItemStatus;
		}
	}

	// Check stock level
	if (item.quantity === 0) {
		return 'out_of_stock' as HomeItemStatus;
	} else if (item.quantity <= item.lowStockThreshold) {
		return 'low_stock' as HomeItemStatus;
	}

	return 'in_stock' as HomeItemStatus;
}

/**
 * Get home items with filtering
 */
export async function getHomeItemsFiltered(filter: HomeFilter): Promise<HomeItem[]> {
	let collection = db.homeItems.toCollection();

	// Apply category filter
	if (filter.category) {
		collection = db.homeItems.where('category').equals(filter.category);
	}

	// Apply location filter
	if (filter.location) {
		collection = db.homeItems.where('location').equals(filter.location);
	}

	let results = await collection.toArray();

	// Apply search term filter
	if (filter.searchTerm) {
		const searchLower = filter.searchTerm.toLowerCase();
		results = results.filter(
			(item) =>
				item.name.toLowerCase().includes(searchLower) ||
				item.notes?.toLowerCase().includes(searchLower) ||
				item.location?.toLowerCase().includes(searchLower)
		);
	}

	// Apply status filter
	if (filter.status) {
		const now = new Date();
		results = results.filter((item) => {
			const status = calculateHomeItemStatus(item, now);
			return status === filter.status;
		});
	}

	return results;
}

/**
 * Get home items sorted
 */
export async function getHomeItemsSorted(
	sort: HomeSort,
	filter?: HomeFilter
): Promise<HomeItem[]> {
	let items = filter ? await getHomeItemsFiltered(filter) : await getAllHomeItems();

	items.sort((a, b) => {
		let aVal, bVal;

		switch (sort.field) {
			case 'name':
				aVal = a.name.toLowerCase();
				bVal = b.name.toLowerCase();
				break;
			case 'quantity':
				aVal = a.quantity;
				bVal = b.quantity;
				break;
			case 'expiryDate':
				aVal = a.expiryDate?.getTime() || Infinity;
				bVal = b.expiryDate?.getTime() || Infinity;
				break;
			case 'category':
				aVal = a.category;
				bVal = b.category;
				break;
		}

		if (aVal < bVal) return sort.direction === 'asc' ? -1 : 1;
		if (aVal > bVal) return sort.direction === 'asc' ? 1 : -1;
		return 0;
	});

	return items;
}

/**
 * Get low stock items
 */
export async function getLowStockItems(): Promise<HomeItem[]> {
	const items = await getAllHomeItems();
	return items.filter((item) => item.quantity <= item.lowStockThreshold);
}

/**
 * Get expiring items (within N days)
 */
export async function getExpiringItems(days: number = 7): Promise<HomeItem[]> {
	const now = new Date();
	const futureDate = new Date();
	futureDate.setDate(futureDate.getDate() + days);

	const items = await db.homeItems
		.where('expiryDate')
		.between(now, futureDate, true, true)
		.toArray();

	return items;
}

/**
 * Get items by category
 */
export async function getItemsByCategory(category: HomeCategory): Promise<HomeItem[]> {
	return await db.homeItems.where('category').equals(category).toArray();
}

/**
 * Get items by location
 */
export async function getItemsByLocation(location: string): Promise<HomeItem[]> {
	return await db.homeItems.where('location').equals(location).toArray();
}

/**
 * Get unique locations
 */
export async function getUniqueLocations(): Promise<string[]> {
	const items = await getAllHomeItems();
	const locations = new Set(items.map((item) => item.location).filter(Boolean) as string[]);
	return Array.from(locations).sort();
}
