/**
 * Settings Database Operations
 * CRUD operations for user settings
 */

import { db } from './schema';
import type { ReminderSettings } from '$lib/types';
import { DEFAULT_REMINDER_SETTINGS } from '$lib/types';

const SETTINGS_ID = 'default';

/**
 * Get current settings
 */
export async function getSettings(): Promise<ReminderSettings> {
	const settings = await db.settings.get(SETTINGS_ID);

	if (!settings) {
		// Initialize with defaults if not found
		await db.settings.add({
			id: SETTINGS_ID,
			...DEFAULT_REMINDER_SETTINGS
		});
		return DEFAULT_REMINDER_SETTINGS;
	}

	// Remove the id field when returning
	const { id, ...settingsWithoutId } = settings;
	return settingsWithoutId;
}

/**
 * Update settings
 */
export async function updateSettings(
	updates: Partial<ReminderSettings>
): Promise<ReminderSettings> {
	const currentSettings = await getSettings();
	const updatedSettings = {
		...currentSettings,
		...updates
	};

	await db.settings.update(SETTINGS_ID, updatedSettings);
	return updatedSettings;
}

/**
 * Reset settings to defaults
 */
export async function resetSettings(): Promise<ReminderSettings> {
	await db.settings.put({
		id: SETTINGS_ID,
		...DEFAULT_REMINDER_SETTINGS
	});
	return DEFAULT_REMINDER_SETTINGS;
}

/**
 * Update a specific module's enabled state
 */
export async function toggleModule(
	module: keyof ReminderSettings['modulesEnabled'],
	enabled: boolean
): Promise<void> {
	const settings = await getSettings();
	settings.modulesEnabled[module] = enabled;
	await updateSettings({ modulesEnabled: settings.modulesEnabled });
}

/**
 * Update default document offsets
 */
export async function updateDocumentOffsets(offsets: number[]): Promise<void> {
	await updateSettings({ defaultDocumentOffsets: offsets });
}

/**
 * Update notification settings
 */
export async function updateNotificationSettings(
	enabled: boolean,
	quietHours?: { enabled: boolean; start?: string; end?: string }
): Promise<void> {
	const updates: Partial<ReminderSettings> = {
		notificationsEnabled: enabled
	};

	if (quietHours) {
		updates.quietHoursEnabled = quietHours.enabled;
		if (quietHours.start) updates.quietHoursStart = quietHours.start;
		if (quietHours.end) updates.quietHoursEnd = quietHours.end;
	}

	await updateSettings(updates);
}
