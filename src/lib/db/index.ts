/**
 * Database Module
 * Central export for all database functionality
 */

// Core database
export { db, initializeDatabase, clearAllData, exportAllData, importData, getStorageStats } from './schema';
export { runMigrations, validateDataIntegrity, backupBeforeMigration } from './migrations';
export type { DontForgetMyDB } from './schema';

// Documents operations
export * from './documents';

// Health operations
export * from './health';

// Home operations
export * from './home';

// Pets operations
export * from './pets';

// Settings operations
export * from './settings';
