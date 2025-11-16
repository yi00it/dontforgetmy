/**
 * Database Migrations
 * Handles schema version upgrades and data migrations
 */

import type { DontForgetMyDB } from './schema';

/**
 * Migration function type
 */
type MigrationFunction = (db: DontForgetMyDB) => Promise<void>;

/**
 * Migration registry
 * Add new migrations here as the schema evolves
 */
const migrations: Record<number, MigrationFunction> = {
	// Version 1 is the initial schema (no migration needed)
	// 1: async (db) => {
	//   // Initial migration would go here if needed
	// },

	// Example future migration:
	// 2: async (db) => {
	//   // Migrate to version 2
	//   // e.g., add new fields, transform data, etc.
	// }
};

/**
 * Run all necessary migrations
 */
export async function runMigrations(db: DontForgetMyDB, currentVersion: number): Promise<void> {
	const targetVersion = db.verno;

	if (currentVersion >= targetVersion) {
		// No migrations needed
		return;
	}

	console.log(`Running migrations from version ${currentVersion} to ${targetVersion}`);

	// Run migrations in sequence
	for (let version = currentVersion + 1; version <= targetVersion; version++) {
		const migration = migrations[version];
		if (migration) {
			console.log(`Running migration for version ${version}`);
			await migration(db);
		}
	}

	console.log('Migrations completed');
}

/**
 * Validate data integrity after migration
 */
export async function validateDataIntegrity(db: DontForgetMyDB): Promise<boolean> {
	try {
		// Check that all tables are accessible
		await db.documents.count();
		await db.healthRoutines.count();
		await db.homeItems.count();
		await db.petTasks.count();
		await db.doseLogs.count();
		await db.settings.count();

		console.log('Data integrity check passed');
		return true;
	} catch (error) {
		console.error('Data integrity check failed:', error);
		return false;
	}
}

/**
 * Backup data before migration
 */
export async function backupBeforeMigration(db: DontForgetMyDB): Promise<string> {
	try {
		const { exportAllData } = await import('./schema');
		const backup = await exportAllData();

		// Store in localStorage as a safety backup
		localStorage.setItem('dontforgetmy_backup_' + Date.now(), backup);

		return backup;
	} catch (error) {
		console.error('Error creating backup:', error);
		throw error;
	}
}
