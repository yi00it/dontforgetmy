/**
 * Pet Care Database Operations
 * CRUD operations for pet care tasks
 */

import { db } from './schema';
import type {
	PetCareTask,
	PetCareTaskInput,
	PetFilter,
	PetSort,
	PetType,
	PetTaskType
} from '$lib/types';

/**
 * Generate a unique ID
 */
function generateId(): string {
	return `pet_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Create a new pet care task
 */
export async function createPetTask(input: PetCareTaskInput): Promise<PetCareTask> {
	const now = new Date();
	const task: PetCareTask = {
		id: generateId(),
		petName: input.petName,
		petType: input.petType,
		taskType: input.taskType,
		description: input.description,
		dueDate: input.dueDate,
		recurrence: input.recurrence,
		completed: false,
		notes: input.notes,
		createdAt: now,
		updatedAt: now
	};

	await db.petTasks.add(task);
	return task;
}

/**
 * Get a pet task by ID
 */
export async function getPetTask(id: string): Promise<PetCareTask | undefined> {
	return await db.petTasks.get(id);
}

/**
 * Get all pet tasks
 */
export async function getAllPetTasks(): Promise<PetCareTask[]> {
	return await db.petTasks.toArray();
}

/**
 * Update a pet task
 */
export async function updatePetTask(
	id: string,
	updates: Partial<PetCareTaskInput>
): Promise<PetCareTask | undefined> {
	const task = await db.petTasks.get(id);
	if (!task) {
		throw new Error(`Pet task with id ${id} not found`);
	}

	await db.petTasks.update(id, {
		...updates,
		updatedAt: new Date()
	});

	return await db.petTasks.get(id);
}

/**
 * Delete a pet task
 */
export async function deletePetTask(id: string): Promise<void> {
	await db.petTasks.delete(id);
}

/**
 * Mark a task as completed
 */
export async function markTaskCompleted(id: string): Promise<void> {
	await db.petTasks.update(id, {
		completed: true,
		completedDate: new Date(),
		updatedAt: new Date()
	});
}

/**
 * Mark a task as incomplete
 */
export async function markTaskIncomplete(id: string): Promise<void> {
	await db.petTasks.update(id, {
		completed: false,
		completedDate: undefined,
		updatedAt: new Date()
	});
}

/**
 * Get pet tasks with filtering
 */
export async function getPetTasksFiltered(filter: PetFilter): Promise<PetCareTask[]> {
	let collection = db.petTasks.toCollection();

	// Apply pet name filter
	if (filter.petName) {
		collection = db.petTasks.where('petName').equals(filter.petName);
	}

	// Apply pet type filter
	if (filter.petType) {
		collection = db.petTasks.where('petType').equals(filter.petType);
	}

	// Apply task type filter
	if (filter.taskType) {
		collection = db.petTasks.where('taskType').equals(filter.taskType);
	}

	let results = await collection.toArray();

	// Apply completed filter
	if (filter.completed !== undefined) {
		results = results.filter((task) => task.completed === filter.completed);
	}

	// Apply search term filter
	if (filter.searchTerm) {
		const searchLower = filter.searchTerm.toLowerCase();
		results = results.filter(
			(task) =>
				task.petName.toLowerCase().includes(searchLower) ||
				task.description.toLowerCase().includes(searchLower) ||
				task.notes?.toLowerCase().includes(searchLower)
		);
	}

	return results;
}

/**
 * Get pet tasks sorted
 */
export async function getPetTasksSorted(sort: PetSort, filter?: PetFilter): Promise<PetCareTask[]> {
	let tasks = filter ? await getPetTasksFiltered(filter) : await getAllPetTasks();

	tasks.sort((a, b) => {
		let aVal, bVal;

		switch (sort.field) {
			case 'petName':
				aVal = a.petName.toLowerCase();
				bVal = b.petName.toLowerCase();
				break;
			case 'dueDate':
				aVal = a.dueDate.getTime();
				bVal = b.dueDate.getTime();
				break;
			case 'taskType':
				aVal = a.taskType;
				bVal = b.taskType;
				break;
		}

		if (aVal < bVal) return sort.direction === 'asc' ? -1 : 1;
		if (aVal > bVal) return sort.direction === 'asc' ? 1 : -1;
		return 0;
	});

	return tasks;
}

/**
 * Get tasks by pet name
 */
export async function getTasksByPet(petName: string): Promise<PetCareTask[]> {
	return await db.petTasks.where('petName').equals(petName).toArray();
}

/**
 * Get upcoming tasks (not completed, due within N days)
 */
export async function getUpcomingTasks(days: number = 7): Promise<PetCareTask[]> {
	const now = new Date();
	const futureDate = new Date();
	futureDate.setDate(futureDate.getDate() + days);

	const tasks = await db.petTasks
		.where('dueDate')
		.between(now, futureDate, true, true)
		.and((task) => !task.completed)
		.toArray();

	return tasks;
}

/**
 * Get overdue tasks
 */
export async function getOverdueTasks(): Promise<PetCareTask[]> {
	const now = new Date();

	const tasks = await db.petTasks
		.where('dueDate')
		.below(now)
		.and((task) => !task.completed)
		.toArray();

	return tasks;
}

/**
 * Get all unique pet names
 */
export async function getUniquePetNames(): Promise<string[]> {
	const tasks = await getAllPetTasks();
	const names = new Set(tasks.map((task) => task.petName));
	return Array.from(names).sort();
}

/**
 * Get pet count by type
 */
export async function getPetCountByType(): Promise<Record<string, number>> {
	const tasks = await getAllPetTasks();
	const petsByName = new Map<string, PetType>();

	// Get unique pets with their types
	tasks.forEach((task) => {
		if (!petsByName.has(task.petName)) {
			petsByName.set(task.petName, task.petType);
		}
	});

	// Count by type
	const counts: Record<string, number> = {};
	petsByName.forEach((type) => {
		counts[type] = (counts[type] || 0) + 1;
	});

	return counts;
}

/**
 * Complete task and create next recurring instance
 */
export async function completeAndRecur(id: string): Promise<PetCareTask | null> {
	const task = await db.petTasks.get(id);
	if (!task) {
		throw new Error(`Pet task with id ${id} not found`);
	}

	// Mark current task as completed
	await markTaskCompleted(id);

	// If task has recurrence, create next instance
	if (task.recurrence && task.recurrence.type !== 'once') {
		const nextDueDate = calculateNextDueDate(task.dueDate, task.recurrence);

		if (nextDueDate) {
			const nextTask = await createPetTask({
				petName: task.petName,
				petType: task.petType,
				taskType: task.taskType,
				description: task.description,
				dueDate: nextDueDate,
				recurrence: task.recurrence,
				notes: task.notes
			});

			return nextTask;
		}
	}

	return null;
}

/**
 * Calculate next due date based on recurrence
 */
function calculateNextDueDate(currentDueDate: Date, recurrence: any): Date | null {
	const nextDate = new Date(currentDueDate);

	switch (recurrence.type) {
		case 'daily':
			nextDate.setDate(nextDate.getDate() + 1);
			break;
		case 'weekly':
			nextDate.setDate(nextDate.getDate() + 7);
			break;
		case 'monthly':
			nextDate.setMonth(nextDate.getMonth() + 1);
			break;
		case 'yearly':
			nextDate.setFullYear(nextDate.getFullYear() + 1);
			break;
		case 'custom':
			if (recurrence.interval && recurrence.unit) {
				switch (recurrence.unit) {
					case 'days':
						nextDate.setDate(nextDate.getDate() + recurrence.interval);
						break;
					case 'weeks':
						nextDate.setDate(nextDate.getDate() + recurrence.interval * 7);
						break;
					case 'months':
						nextDate.setMonth(nextDate.getMonth() + recurrence.interval);
						break;
					case 'years':
						nextDate.setFullYear(nextDate.getFullYear() + recurrence.interval);
						break;
				}
			}
			break;
		default:
			return null;
	}

	return nextDate;
}
