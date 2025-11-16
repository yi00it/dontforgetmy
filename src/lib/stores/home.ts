/**
 * Home Inventory Store
 * Manages state for home inventory items
 */

import { writable, derived } from 'svelte/store';
import type { HomeItem, HomeItemInput, HomeFilter, HomeSort } from '$lib/types/home';
import { HomeItemStatus } from '$lib/types/home';
import {
	getAllHomeItems,
	createHomeItem,
	updateHomeItem,
	deleteHomeItem
} from '$lib/db/home';
import { calculateHomeItemStatus } from '$lib/reminders/home-calculator';

// Items store
export const homeItems = writable<HomeItem[]>([]);
export const homeItemsLoading = writable(false);
export const homeItemsError = writable<string | null>(null);

// Filter and sort
export const homeItemFilter = writable<HomeFilter>({});
export const homeItemSort = writable<HomeSort>({
	field: 'name',
	direction: 'asc'
});

/**
 * Filtered and sorted items
 */
export const filteredHomeItems = derived(
	[homeItems, homeItemFilter, homeItemSort],
	([$items, $filter, $sort]) => {
		let filtered = [...$items];

		// Apply filters
		if ($filter.category) {
			filtered = filtered.filter((item) => item.category === $filter.category);
		}

		if ($filter.status) {
			filtered = filtered.filter((item) => {
				const status = calculateHomeItemStatus(item);
				return status === $filter.status;
			});
		}

		if ($filter.location) {
			filtered = filtered.filter((item) =>
				item.location?.toLowerCase().includes($filter.location!.toLowerCase())
			);
		}

		if ($filter.searchTerm) {
			const search = $filter.searchTerm.toLowerCase();
			filtered = filtered.filter(
				(item) =>
					item.name.toLowerCase().includes(search) ||
					item.notes?.toLowerCase().includes(search) ||
					item.location?.toLowerCase().includes(search)
			);
		}

		// Apply sort
		filtered.sort((a, b) => {
			let aValue: any;
			let bValue: any;

			switch ($sort.field) {
				case 'name':
					aValue = a.name.toLowerCase();
					bValue = b.name.toLowerCase();
					break;
				case 'quantity':
					aValue = a.quantity;
					bValue = b.quantity;
					break;
				case 'expiryDate':
					aValue = a.expiryDate?.getTime() || Infinity;
					bValue = b.expiryDate?.getTime() || Infinity;
					break;
				case 'category':
					aValue = a.category;
					bValue = b.category;
					break;
				default:
					return 0;
			}

			if (aValue < bValue) return $sort.direction === 'asc' ? -1 : 1;
			if (aValue > bValue) return $sort.direction === 'asc' ? 1 : -1;
			return 0;
		});

		return filtered;
	}
);

/**
 * Items grouped by status
 */
export const itemsByStatus = derived(homeItems, ($items) => {
	const grouped: Record<HomeItemStatus, HomeItem[]> = {
		[HomeItemStatus.InStock]: [],
		[HomeItemStatus.LowStock]: [],
		[HomeItemStatus.OutOfStock]: [],
		[HomeItemStatus.ExpiringSoon]: [],
		[HomeItemStatus.Expired]: []
	};

	$items.forEach((item) => {
		const status = calculateHomeItemStatus(item);
		grouped[status].push(item);
	});

	return grouped;
});

/**
 * Items grouped by category
 */
export const itemsByCategory = derived(homeItems, ($items) => {
	return $items.reduce(
		(acc, item) => {
			if (!acc[item.category]) {
				acc[item.category] = [];
			}
			acc[item.category].push(item);
			return acc;
		},
		{} as Record<string, HomeItem[]>
	);
});

/**
 * Statistics
 */
export const homeItemStats = derived([homeItems, itemsByStatus], ([$items, $byStatus]) => {
	return {
		total: $items.length,
		inStock: $byStatus[HomeItemStatus.InStock].length,
		lowStock: $byStatus[HomeItemStatus.LowStock].length,
		outOfStock: $byStatus[HomeItemStatus.OutOfStock].length,
		expiringSoon: $byStatus[HomeItemStatus.ExpiringSoon].length,
		expired: $byStatus[HomeItemStatus.Expired].length,
		needsAttention:
			$byStatus[HomeItemStatus.LowStock].length +
			$byStatus[HomeItemStatus.OutOfStock].length +
			$byStatus[HomeItemStatus.ExpiringSoon].length +
			$byStatus[HomeItemStatus.Expired].length
	};
});

/**
 * Load home items from database
 */
export async function loadHomeItems(): Promise<void> {
	homeItemsLoading.set(true);
	homeItemsError.set(null);

	try {
		const items = await getAllHomeItems();
		homeItems.set(items);
	} catch (error) {
		console.error('Failed to load home items:', error);
		homeItemsError.set(error instanceof Error ? error.message : 'Failed to load home items');
	} finally {
		homeItemsLoading.set(false);
	}
}

/**
 * Add a new home item
 */
export async function addHomeItem(input: HomeItemInput): Promise<HomeItem | null> {
	homeItemsError.set(null);

	try {
		const item = await createHomeItem(input);
		homeItems.update((items) => [...items, item]);
		return item;
	} catch (error) {
		console.error('Failed to add home item:', error);
		homeItemsError.set(error instanceof Error ? error.message : 'Failed to add home item');
		return null;
	}
}

/**
 * Edit an existing home item
 */
export async function editHomeItem(id: string, input: HomeItemInput): Promise<boolean> {
	homeItemsError.set(null);

	try {
		const updated = await updateHomeItem(id, input);
		if (updated) {
			homeItems.update((items) => items.map((item) => (item.id === id ? updated : item)));
			return true;
		}
		return false;
	} catch (error) {
		console.error('Failed to update home item:', error);
		homeItemsError.set(error instanceof Error ? error.message : 'Failed to update home item');
		return false;
	}
}

/**
 * Remove a home item
 */
export async function removeHomeItem(id: string): Promise<boolean> {
	homeItemsError.set(null);

	try {
		await deleteHomeItem(id);
		homeItems.update((items) => items.filter((item) => item.id !== id));
		return true;
	} catch (error) {
		console.error('Failed to delete home item:', error);
		homeItemsError.set(error instanceof Error ? error.message : 'Failed to delete home item');
		return false;
	}
}

/**
 * Update item quantity (for quick adjustments)
 */
export async function updateItemQuantity(id: string, quantity: number): Promise<boolean> {
	homeItemsError.set(null);

	try {
		let currentItem: HomeItem | undefined;
		homeItems.subscribe((items) => {
			currentItem = items.find((i) => i.id === id);
		})();

		if (!currentItem) {
			throw new Error('Item not found');
		}

		const input: HomeItemInput = {
			name: currentItem.name,
			category: currentItem.category,
			quantity,
			unit: currentItem.unit,
			lowStockThreshold: currentItem.lowStockThreshold,
			expiryDate: currentItem.expiryDate,
			location: currentItem.location,
			notes: currentItem.notes
		};

		return await editHomeItem(id, input);
	} catch (error) {
		console.error('Failed to update item quantity:', error);
		homeItemsError.set(error instanceof Error ? error.message : 'Failed to update quantity');
		return false;
	}
}

/**
 * Set filter
 */
export function setHomeItemFilter(filter: HomeFilter): void {
	homeItemFilter.set(filter);
}

/**
 * Clear filter
 */
export function clearHomeItemFilter(): void {
	homeItemFilter.set({});
}

/**
 * Set sort
 */
export function setHomeItemSort(sort: HomeSort): void {
	homeItemSort.set(sort);
}

/**
 * Clear error
 */
export function clearHomeItemsError(): void {
	homeItemsError.set(null);
}
