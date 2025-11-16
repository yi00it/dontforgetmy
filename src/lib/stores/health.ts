/**
 * Health Routines Store
 * Manages state for health routines and dose logs
 */

import { writable, derived, get } from 'svelte/store';
import type { HealthRoutine, HealthRoutineInput, DoseLog } from '$lib/types/health';
import {
	getAllHealthRoutines,
	createHealthRoutine,
	updateHealthRoutine,
	deleteHealthRoutine,
	createDoseLog,
	getDoseLogsByRoutine,
	getDoseLogsByDateRange
} from '$lib/db/health';
import type { HealthFilter, HealthSort } from '$lib/types';
import { getNextDoseTime, getAdherenceRate } from '$lib/reminders/health-calculator';

// Routines store
export const healthRoutines = writable<HealthRoutine[]>([]);
export const healthRoutinesLoading = writable(false);
export const healthRoutinesError = writable<string | null>(null);

// Dose logs store
export const doseLogs = writable<DoseLog[]>([]);
export const doseLogsLoading = writable(false);

// Filter and sort
export const healthRoutineFilter = writable<HealthFilter>({});
export const healthRoutineSort = writable<HealthSort>({
	field: 'name',
	direction: 'asc'
});

/**
 * Filtered and sorted routines
 */
export const filteredHealthRoutines = derived(
	[healthRoutines, healthRoutineFilter, healthRoutineSort],
	([$routines, $filter, $sort]) => {
		let filtered = [...$routines];

		// Apply filters
		if ($filter.type) {
			filtered = filtered.filter((r) => r.type === $filter.type);
		}

		if ($filter.searchTerm) {
			const search = $filter.searchTerm.toLowerCase();
			filtered = filtered.filter(
				(r) =>
					r.name.toLowerCase().includes(search) ||
					r.notes?.toLowerCase().includes(search) ||
					r.dosage?.toLowerCase().includes(search)
			);
		}

		if ($filter.active !== undefined) {
			const now = new Date();
			filtered = filtered.filter((r) => {
				const isActive = !r.endDate || r.endDate > now;
				return $filter.active ? isActive : !isActive;
			});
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
				case 'type':
					aValue = a.type;
					bValue = b.type;
					break;
				case 'startDate':
					aValue = a.startDate.getTime();
					bValue = b.startDate.getTime();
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
 * Active vs inactive routines
 */
export const activeRoutines = derived(healthRoutines, ($routines) => {
	const now = new Date();
	return $routines.filter((r) => !r.endDate || r.endDate > now);
});

export const inactiveRoutines = derived(healthRoutines, ($routines) => {
	const now = new Date();
	return $routines.filter((r) => r.endDate && r.endDate <= now);
});

/**
 * Routines grouped by type
 */
export const routinesByType = derived(healthRoutines, ($routines) => {
	return $routines.reduce(
		(acc, routine) => {
			if (!acc[routine.type]) {
				acc[routine.type] = [];
			}
			acc[routine.type].push(routine);
			return acc;
		},
		{} as Record<string, HealthRoutine[]>
	);
});

/**
 * Statistics
 */
export const healthRoutineStats = derived([healthRoutines, doseLogs], ([$routines, $logs]) => {
	const now = new Date();
	const thirtyDaysAgo = new Date(now);
	thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

	const active = $routines.filter((r) => !r.endDate || r.endDate > now).length;
	const inactive = $routines.length - active;

	// Calculate overall adherence for last 30 days
	let totalAdherence = 0;
	let routinesWithData = 0;

	$routines.forEach((routine) => {
		const rate = getAdherenceRate(routine, $logs, thirtyDaysAgo, now);
		if (rate > 0) {
			totalAdherence += rate;
			routinesWithData++;
		}
	});

	const averageAdherence =
		routinesWithData > 0 ? Math.round(totalAdherence / routinesWithData) : 0;

	return {
		total: $routines.length,
		active,
		inactive,
		adherence: averageAdherence
	};
});

/**
 * Load health routines from database
 */
export async function loadHealthRoutines(): Promise<void> {
	healthRoutinesLoading.set(true);
	healthRoutinesError.set(null);

	try {
		const routines = await getAllHealthRoutines();
		healthRoutines.set(routines);
	} catch (error) {
		console.error('Failed to load health routines:', error);
		healthRoutinesError.set(
			error instanceof Error ? error.message : 'Failed to load health routines'
		);
	} finally {
		healthRoutinesLoading.set(false);
	}
}

/**
 * Add a new health routine
 */
export async function addHealthRoutine(input: HealthRoutineInput): Promise<HealthRoutine | null> {
	healthRoutinesError.set(null);

	try {
		const routine = await createHealthRoutine(input);
		healthRoutines.update((routines) => [...routines, routine]);
		return routine;
	} catch (error) {
		console.error('Failed to add health routine:', error);
		healthRoutinesError.set(
			error instanceof Error ? error.message : 'Failed to add health routine'
		);
		return null;
	}
}

/**
 * Edit an existing health routine
 */
export async function editHealthRoutine(
	id: string,
	input: HealthRoutineInput
): Promise<boolean> {
	healthRoutinesError.set(null);

	try {
		const updated = await updateHealthRoutine(id, input);
		if (updated) {
			healthRoutines.update((routines) =>
				routines.map((r) => (r.id === id ? updated : r))
			);
			return true;
		}
		return false;
	} catch (error) {
		console.error('Failed to update health routine:', error);
		healthRoutinesError.set(
			error instanceof Error ? error.message : 'Failed to update health routine'
		);
		return false;
	}
}

/**
 * Remove a health routine
 */
export async function removeHealthRoutine(id: string): Promise<boolean> {
	healthRoutinesError.set(null);

	try {
		await deleteHealthRoutine(id);
		healthRoutines.update((routines) => routines.filter((r) => r.id !== id));
		return true;
	} catch (error) {
		console.error('Failed to delete health routine:', error);
		healthRoutinesError.set(
			error instanceof Error ? error.message : 'Failed to delete health routine'
		);
		return false;
	}
}

/**
 * Load dose logs for a date range
 */
export async function loadDoseLogs(startDate: Date, endDate: Date): Promise<void> {
	doseLogsLoading.set(true);

	try {
		const logs = await getDoseLogsByDateRange(startDate, endDate);
		doseLogs.set(logs);
	} catch (error) {
		console.error('Failed to load dose logs:', error);
	} finally {
		doseLogsLoading.set(false);
	}
}

/**
 * Load dose logs for a specific routine
 */
export async function loadDoseLogsForRoutine(routineId: string): Promise<void> {
	doseLogsLoading.set(true);

	try {
		const logs = await getDoseLogsByRoutine(routineId);
		doseLogs.set(logs);
	} catch (error) {
		console.error('Failed to load dose logs:', error);
	} finally {
		doseLogsLoading.set(false);
	}
}

/**
 * Mark a dose as taken
 */
export async function logDoseTaken(routineId: string, scheduledTime: Date): Promise<boolean> {
	try {
		// Create a dose log entry
		const log = await createDoseLog(
			routineId,
			scheduledTime,
			new Date(), // takenTime
			false // skipped
		);

		if (log) {
			doseLogs.update((logs) => {
				const existing = logs.findIndex(
					(l) =>
						l.routineId === routineId &&
						l.scheduledTime.getTime() === scheduledTime.getTime()
				);
				if (existing >= 0) {
					logs[existing] = log;
					return [...logs];
				} else {
					return [...logs, log];
				}
			});
			return true;
		}
		return false;
	} catch (error) {
		console.error('Failed to log dose as taken:', error);
		return false;
	}
}

/**
 * Mark a dose as skipped
 */
export async function logDoseSkipped(routineId: string, scheduledTime: Date): Promise<boolean> {
	try {
		// Create a dose log entry with skipped flag
		const log = await createDoseLog(
			routineId,
			scheduledTime,
			undefined, // takenTime (not taken)
			true // skipped
		);

		if (log) {
			doseLogs.update((logs) => {
				const existing = logs.findIndex(
					(l) =>
						l.routineId === routineId &&
						l.scheduledTime.getTime() === scheduledTime.getTime()
				);
				if (existing >= 0) {
					logs[existing] = log;
					return [...logs];
				} else {
					return [...logs, log];
				}
			});
			return true;
		}
		return false;
	} catch (error) {
		console.error('Failed to log dose as skipped:', error);
		return false;
	}
}

/**
 * Set filter
 */
export function setHealthRoutineFilter(filter: HealthFilter): void {
	healthRoutineFilter.set(filter);
}

/**
 * Clear filter
 */
export function clearHealthRoutineFilter(): void {
	healthRoutineFilter.set({});
}

/**
 * Set sort
 */
export function setHealthRoutineSort(sort: HealthSort): void {
	healthRoutineSort.set(sort);
}

/**
 * Clear error
 */
export function clearHealthRoutinesError(): void {
	healthRoutinesError.set(null);
}
