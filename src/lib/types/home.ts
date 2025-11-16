/**
 * Home Inventory Module
 * Types for tracking household items, stock levels, and expiry dates
 */

export enum HomeCategory {
	Food = 'food',
	Beverages = 'beverages',
	Cleaning = 'cleaning',
	Bathroom = 'bathroom',
	Kitchen = 'kitchen',
	Baby = 'baby',
	Tools = 'tools',
	Electronics = 'electronics',
	Garden = 'garden',
	Other = 'other'
}

export enum HomeItemStatus {
	InStock = 'in_stock',
	LowStock = 'low_stock',
	OutOfStock = 'out_of_stock',
	ExpiringSoon = 'expiring_soon',
	Expired = 'expired'
}

export interface HomeItem {
	id: string;
	name: string;
	category: HomeCategory;
	quantity: number;
	unit?: string; // e.g., "pieces", "kg", "liters"
	lowStockThreshold: number;
	expiryDate?: Date;
	location?: string; // e.g., "pantry", "fridge", "bathroom cabinet"
	notes?: string;
	createdAt: Date;
	updatedAt: Date;
}

export interface HomeItemInput {
	name: string;
	category: HomeCategory;
	quantity: number;
	unit?: string;
	lowStockThreshold?: number;
	expiryDate?: Date;
	location?: string;
	notes?: string;
}

export interface HomeFilter {
	category?: HomeCategory;
	status?: HomeItemStatus;
	location?: string;
	searchTerm?: string;
}

export interface HomeSort {
	field: 'name' | 'quantity' | 'expiryDate' | 'category';
	direction: 'asc' | 'desc';
}
