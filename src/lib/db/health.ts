/**
 * Health Routines Database Operations
 * CRUD operations for health routines and dose logs
 */

import { db } from './schema';
import type {
	HealthRoutine,
	HealthRoutineInput,
	HealthFilter,
	HealthSort,
	DoseLog
} from '$lib/types';

/**
 * Generate a unique ID
 */
function generateId(prefix: string = 'health'): string {
	return `${prefix}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Create a new health routine
 */
export async function createHealthRoutine(input: HealthRoutineInput): Promise<HealthRoutine> {
	const now = new Date();
	const routine: HealthRoutine = {
		id: generateId('health'),
		name: input.name,
		type: input.type,
		dosage: input.dosage,
		frequency: input.frequency,
		startDate: input.startDate,
		endDate: input.endDate,
		reminderTimes: input.reminderTimes,
		notes: input.notes,
		createdAt: now,
		updatedAt: now
	};

	await db.healthRoutines.add(routine);
	return routine;
}

/**
 * Get a health routine by ID
 */
export async function getHealthRoutine(id: string): Promise<HealthRoutine | undefined> {
	return await db.healthRoutines.get(id);
}

/**
 * Get all health routines
 */
export async function getAllHealthRoutines(): Promise<HealthRoutine[]> {
	return await db.healthRoutines.toArray();
}

/**
 * Update a health routine
 */
export async function updateHealthRoutine(
	id: string,
	updates: Partial<HealthRoutineInput>
): Promise<HealthRoutine | undefined> {
	const routine = await db.healthRoutines.get(id);
	if (!routine) {
		throw new Error(`Health routine with id ${id} not found`);
	}

	await db.healthRoutines.update(id, {
		...updates,
		updatedAt: new Date()
	});

	return await db.healthRoutines.get(id);
}

/**
 * Delete a health routine
 */
export async function deleteHealthRoutine(id: string): Promise<void> {
	await db.healthRoutines.delete(id);
	// Also delete associated dose logs
	await db.doseLogs.where('routineId').equals(id).delete();
}

/**
 * Get active health routines (not past endDate)
 */
export async function getActiveHealthRoutines(): Promise<HealthRoutine[]> {
	const now = new Date();
	const routines = await db.healthRoutines.toArray();

	return routines.filter((routine) => !routine.endDate || routine.endDate > now);
}

/**
 * Get health routines with filtering
 */
export async function getHealthRoutinesFiltered(filter: HealthFilter): Promise<HealthRoutine[]> {
	let collection = db.healthRoutines.toCollection();

	// Apply type filter
	if (filter.type) {
		collection = db.healthRoutines.where('type').equals(filter.type);
	}

	let results = await collection.toArray();

	// Apply active filter
	if (filter.active !== undefined) {
		const now = new Date();
		results = results.filter((routine) => {
			const isActive = !routine.endDate || routine.endDate > now;
			return filter.active === isActive;
		});
	}

	// Apply search term filter
	if (filter.searchTerm) {
		const searchLower = filter.searchTerm.toLowerCase();
		results = results.filter(
			(routine) =>
				routine.name.toLowerCase().includes(searchLower) ||
				routine.notes?.toLowerCase().includes(searchLower) ||
				routine.dosage?.toLowerCase().includes(searchLower)
		);
	}

	return results;
}

/**
 * Get health routines sorted
 */
export async function getHealthRoutinesSorted(
	sort: HealthSort,
	filter?: HealthFilter
): Promise<HealthRoutine[]> {
	let routines = filter ? await getHealthRoutinesFiltered(filter) : await getAllHealthRoutines();

	routines.sort((a, b) => {
		let aVal, bVal;

		switch (sort.field) {
			case 'name':
				aVal = a.name.toLowerCase();
				bVal = b.name.toLowerCase();
				break;
			case 'startDate':
				aVal = a.startDate.getTime();
				bVal = b.startDate.getTime();
				break;
			case 'type':
				aVal = a.type;
				bVal = b.type;
				break;
		}

		if (aVal < bVal) return sort.direction === 'asc' ? -1 : 1;
		if (aVal > bVal) return sort.direction === 'asc' ? 1 : -1;
		return 0;
	});

	return routines;
}

/**
 * Create a dose log entry
 */
export async function createDoseLog(
	routineId: string,
	scheduledTime: Date,
	takenTime?: Date,
	skipped: boolean = false,
	notes?: string
): Promise<DoseLog> {
	const log: DoseLog = {
		id: generateId('dose'),
		routineId,
		scheduledTime,
		takenTime,
		skipped,
		notes
	};

	await db.doseLogs.add(log);
	return log;
}

/**
 * Get dose logs for a routine
 */
export async function getDoseLogsByRoutine(routineId: string): Promise<DoseLog[]> {
	return await db.doseLogs.where('routineId').equals(routineId).toArray();
}

/**
 * Get dose logs for a date range
 */
export async function getDoseLogsByDateRange(startDate: Date, endDate: Date): Promise<DoseLog[]> {
	return await db.doseLogs
		.where('scheduledTime')
		.between(startDate, endDate, true, true)
		.toArray();
}

/**
 * Mark a dose as taken
 */
export async function markDoseAsTaken(logId: string): Promise<void> {
	await db.doseLogs.update(logId, {
		takenTime: new Date(),
		skipped: false
	});
}

/**
 * Mark a dose as skipped
 */
export async function markDoseAsSkipped(logId: string, reason?: string): Promise<void> {
	await db.doseLogs.update(logId, {
		skipped: true,
		notes: reason
	});
}
