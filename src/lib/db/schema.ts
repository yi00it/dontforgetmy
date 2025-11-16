/**
 * Dexie Database Schema
 * Defines the IndexedDB structure for local data storage
 */

import Dexie, { type EntityTable } from 'dexie';
import type {
	DocumentReminder,
	HealthRoutine,
	HomeItem,
	PetCareTask,
	ReminderSettings,
	DoseLog
} from '$lib/types';

/**
 * Main database class extending Dexie
 */
export class DontForgetMyDB extends Dexie {
	// Typed table references
	documents!: EntityTable<DocumentReminder, 'id'>;
	healthRoutines!: EntityTable<HealthRoutine, 'id'>;
	homeItems!: EntityTable<HomeItem, 'id'>;
	petTasks!: EntityTable<PetCareTask, 'id'>;
	doseLogs!: EntityTable<DoseLog, 'id'>;
	settings!: EntityTable<ReminderSettings & { id: string }, 'id'>;

	constructor() {
		super('DontForgetMyDB');

		// Define database schema
		// Version 1: Initial schema
		this.version(1).stores({
			// Documents table
			// Indexes: type, expiryDate for filtering and sorting
			documents: 'id, type, expiryDate, createdAt, updatedAt',

			// Health Routines table
			// Indexes: type, startDate, endDate for filtering active routines
			healthRoutines: 'id, type, startDate, endDate, createdAt, updatedAt',

			// Home Items table
			// Indexes: category, expiryDate, quantity for filtering and stock checking
			homeItems: 'id, category, expiryDate, quantity, location, createdAt, updatedAt',

			// Pet Care Tasks table
			// Indexes: petName, taskType, dueDate, completed for filtering
			petTasks: 'id, petName, petType, taskType, dueDate, completed, createdAt, updatedAt',

			// Dose Logs table (for health routine tracking)
			// Indexes: routineId, scheduledTime for querying dose history
			doseLogs: 'id, routineId, scheduledTime, takenTime, skipped',

			// Settings table (single row)
			settings: 'id'
		});
	}
}

/**
 * Type-safe database instance
 */
export const db = new DontForgetMyDB();

/**
 * Initialize database with default settings if needed
 */
export async function initializeDatabase(): Promise<void> {
	try {
		// Check if settings exist
		const settingsCount = await db.settings.count();

		if (settingsCount === 0) {
			// Create default settings
			const { DEFAULT_REMINDER_SETTINGS } = await import('$lib/types/reminders');
			await db.settings.add({
				id: 'default',
				...DEFAULT_REMINDER_SETTINGS
			});
			console.log('Database initialized with default settings');
		}
	} catch (error) {
		console.error('Error initializing database:', error);
		throw error;
	}
}

/**
 * Clear all data from the database (use with caution)
 */
export async function clearAllData(): Promise<void> {
	try {
		await db.documents.clear();
		await db.healthRoutines.clear();
		await db.homeItems.clear();
		await db.petTasks.clear();
		await db.doseLogs.clear();
		// Don't clear settings - user preferences should persist
		console.log('All data cleared successfully');
	} catch (error) {
		console.error('Error clearing data:', error);
		throw error;
	}
}

/**
 * Export all data as JSON for backup
 */
export async function exportAllData(): Promise<string> {
	try {
		const data = {
			version: 1,
			exportDate: new Date().toISOString(),
			documents: await db.documents.toArray(),
			healthRoutines: await db.healthRoutines.toArray(),
			homeItems: await db.homeItems.toArray(),
			petTasks: await db.petTasks.toArray(),
			doseLogs: await db.doseLogs.toArray(),
			settings: await db.settings.toArray()
		};
		return JSON.stringify(data, null, 2);
	} catch (error) {
		console.error('Error exporting data:', error);
		throw error;
	}
}

/**
 * Import data from JSON backup
 */
export async function importData(jsonString: string): Promise<void> {
	try {
		const data = JSON.parse(jsonString);

		// Validate data structure
		if (!data.version || !data.exportDate) {
			throw new Error('Invalid backup file format');
		}

		// Import data (this will merge with existing data)
		if (data.documents?.length) {
			await db.documents.bulkPut(data.documents);
		}
		if (data.healthRoutines?.length) {
			await db.healthRoutines.bulkPut(data.healthRoutines);
		}
		if (data.homeItems?.length) {
			await db.homeItems.bulkPut(data.homeItems);
		}
		if (data.petTasks?.length) {
			await db.petTasks.bulkPut(data.petTasks);
		}
		if (data.doseLogs?.length) {
			await db.doseLogs.bulkPut(data.doseLogs);
		}
		if (data.settings?.length) {
			await db.settings.bulkPut(data.settings);
		}

		console.log('Data imported successfully');
	} catch (error) {
		console.error('Error importing data:', error);
		throw error;
	}
}

/**
 * Get database storage usage statistics
 */
export async function getStorageStats(): Promise<{
	documents: number;
	healthRoutines: number;
	homeItems: number;
	petTasks: number;
	doseLogs: number;
	total: number;
}> {
	try {
		const stats = {
			documents: await db.documents.count(),
			healthRoutines: await db.healthRoutines.count(),
			homeItems: await db.homeItems.count(),
			petTasks: await db.petTasks.count(),
			doseLogs: await db.doseLogs.count(),
			total: 0
		};

		stats.total =
			stats.documents +
			stats.healthRoutines +
			stats.homeItems +
			stats.petTasks +
			stats.doseLogs;

		return stats;
	} catch (error) {
		console.error('Error getting storage stats:', error);
		throw error;
	}
}
