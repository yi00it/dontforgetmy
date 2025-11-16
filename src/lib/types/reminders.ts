/**
 * Reminders Module
 * Shared types for the unified reminder system across all modules
 */

export enum ReminderSourceType {
	Document = 'document',
	Health = 'health',
	Home = 'home',
	Pet = 'pet'
}

export enum ReminderPriority {
	Low = 'low',
	Medium = 'medium',
	High = 'high',
	Urgent = 'urgent'
}

export enum ReminderStatus {
	Pending = 'pending',
	Completed = 'completed',
	Dismissed = 'dismissed',
	Snoozed = 'snoozed'
}

/**
 * A computed reminder instance from any source
 * These are generated from the underlying documents, health routines, etc.
 */
export interface ReminderInstance {
	id: string; // Unique reminder instance ID
	sourceId: string; // ID of the source item (document, health routine, etc.)
	sourceType: ReminderSourceType;
	title: string;
	description?: string;
	dueDate: Date;
	priority: ReminderPriority;
	status: ReminderStatus;
	metadata?: Record<string, unknown>; // Additional source-specific data
	createdAt: Date;
	updatedAt: Date;
}

/**
 * Global reminder settings
 */
export interface ReminderSettings {
	// Default reminder offsets for documents (in days)
	defaultDocumentOffsets: number[];

	// Default reminder time for health routines (minutes before)
	defaultHealthMinutesBefore: number;

	// Default reminder for home items expiry (days before)
	defaultHomeExpiryDays: number;

	// Default reminder for pet tasks (days before)
	defaultPetDaysBefore: number;

	// User preferences
	timezone: string;
	timeFormat: '12h' | '24h';
	dateFormat: 'MM/DD/YYYY' | 'DD/MM/YYYY' | 'YYYY-MM-DD';

	// Notification settings
	notificationsEnabled: boolean;
	quietHoursEnabled: boolean;
	quietHoursStart?: string; // HH:MM format
	quietHoursEnd?: string; // HH:MM format

	// Module toggles
	modulesEnabled: {
		documents: boolean;
		health: boolean;
		home: boolean;
		pets: boolean;
	};
}

/**
 * Default settings for new users
 */
export const DEFAULT_REMINDER_SETTINGS: ReminderSettings = {
	defaultDocumentOffsets: [30, 7, 1],
	defaultHealthMinutesBefore: 15,
	defaultHomeExpiryDays: 7,
	defaultPetDaysBefore: 3,
	timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
	timeFormat: '24h',
	dateFormat: 'YYYY-MM-DD',
	notificationsEnabled: true,
	quietHoursEnabled: false,
	quietHoursStart: '22:00',
	quietHoursEnd: '08:00',
	modulesEnabled: {
		documents: true,
		health: true,
		home: true,
		pets: true
	}
};

/**
 * Timeframe groupings for dashboard
 */
export enum ReminderTimeframe {
	Overdue = 'overdue',
	Today = 'today',
	Tomorrow = 'tomorrow',
	ThisWeek = 'this_week',
	NextWeek = 'next_week',
	Later = 'later'
}

export interface GroupedReminders {
	[ReminderTimeframe.Overdue]: ReminderInstance[];
	[ReminderTimeframe.Today]: ReminderInstance[];
	[ReminderTimeframe.Tomorrow]: ReminderInstance[];
	[ReminderTimeframe.ThisWeek]: ReminderInstance[];
	[ReminderTimeframe.NextWeek]: ReminderInstance[];
	[ReminderTimeframe.Later]: ReminderInstance[];
}
