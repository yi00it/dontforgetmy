/**
 * Pet Care Store
 * Manages state for pet care tasks
 */

import { writable, derived } from 'svelte/store';
import type { PetCareTask, PetCareTaskInput, PetFilter, PetSort } from '$lib/types/pets';
import {
	getAllPetTasks,
	createPetTask,
	updatePetTask,
	deletePetTask,
	markTaskCompleted,
	markTaskIncomplete
} from '$lib/db/pets';
import { calculateNextOccurrence } from '$lib/reminders/pets-calculator';

// Tasks store
export const petTasks = writable<PetCareTask[]>([]);
export const petTasksLoading = writable(false);
export const petTasksError = writable<string | null>(null);

// Filter and sort
export const petTaskFilter = writable<PetFilter>({});
export const petTaskSort = writable<PetSort>({
	field: 'dueDate',
	direction: 'asc'
});

/**
 * Filtered and sorted tasks
 */
export const filteredPetTasks = derived(
	[petTasks, petTaskFilter, petTaskSort],
	([$tasks, $filter, $sort]) => {
		let filtered = [...$tasks];

		// Apply filters
		if ($filter.petName) {
			filtered = filtered.filter((task) =>
				task.petName.toLowerCase().includes($filter.petName!.toLowerCase())
			);
		}

		if ($filter.petType) {
			filtered = filtered.filter((task) => task.petType === $filter.petType);
		}

		if ($filter.taskType) {
			filtered = filtered.filter((task) => task.taskType === $filter.taskType);
		}

		if ($filter.completed !== undefined) {
			filtered = filtered.filter((task) => task.completed === $filter.completed);
		}

		if ($filter.searchTerm) {
			const search = $filter.searchTerm.toLowerCase();
			filtered = filtered.filter(
				(task) =>
					task.petName.toLowerCase().includes(search) ||
					task.description.toLowerCase().includes(search) ||
					task.notes?.toLowerCase().includes(search)
			);
		}

		// Apply sort
		filtered.sort((a, b) => {
			let aValue: any;
			let bValue: any;

			switch ($sort.field) {
				case 'petName':
					aValue = a.petName.toLowerCase();
					bValue = b.petName.toLowerCase();
					break;
				case 'dueDate':
					aValue = a.dueDate.getTime();
					bValue = b.dueDate.getTime();
					break;
				case 'taskType':
					aValue = a.taskType;
					bValue = b.taskType;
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
 * Active tasks (not completed)
 */
export const activePetTasks = derived(petTasks, ($tasks) => {
	return $tasks.filter((task) => !task.completed);
});

/**
 * Completed tasks
 */
export const completedPetTasks = derived(petTasks, ($tasks) => {
	return $tasks.filter((task) => task.completed);
});

/**
 * Tasks grouped by pet
 */
export const tasksByPet = derived(petTasks, ($tasks) => {
	return $tasks.reduce(
		(acc, task) => {
			if (!acc[task.petName]) {
				acc[task.petName] = [];
			}
			acc[task.petName].push(task);
			return acc;
		},
		{} as Record<string, PetCareTask[]>
	);
});

/**
 * Upcoming tasks (next 7 days)
 */
export const upcomingPetTasks = derived(petTasks, ($tasks) => {
	const now = new Date();
	const nextWeek = new Date(now);
	nextWeek.setDate(nextWeek.getDate() + 7);

	return $tasks
		.filter(
			(task) => !task.completed && task.dueDate >= now && task.dueDate <= nextWeek
		)
		.sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime());
});

/**
 * Overdue tasks
 */
export const overduePetTasks = derived(petTasks, ($tasks) => {
	const now = new Date();
	return $tasks
		.filter((task) => !task.completed && task.dueDate < now)
		.sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime());
});

/**
 * Statistics
 */
export const petTaskStats = derived(
	[petTasks, activePetTasks, completedPetTasks, overduePetTasks, upcomingPetTasks],
	([$tasks, $active, $completed, $overdue, $upcoming]) => {
		const uniquePets = new Set($tasks.map((t) => t.petName));

		return {
			total: $tasks.length,
			active: $active.length,
			completed: $completed.length,
			overdue: $overdue.length,
			upcoming: $upcoming.length,
			pets: uniquePets.size
		};
	}
);

/**
 * Load pet tasks from database
 */
export async function loadPetTasks(): Promise<void> {
	petTasksLoading.set(true);
	petTasksError.set(null);

	try {
		const tasks = await getAllPetTasks();
		petTasks.set(tasks);
	} catch (error) {
		console.error('Failed to load pet tasks:', error);
		petTasksError.set(error instanceof Error ? error.message : 'Failed to load pet tasks');
	} finally {
		petTasksLoading.set(false);
	}
}

/**
 * Add a new pet task
 */
export async function addPetTask(input: PetCareTaskInput): Promise<PetCareTask | null> {
	petTasksError.set(null);

	try {
		const task = await createPetTask(input);
		petTasks.update((tasks) => [...tasks, task]);
		return task;
	} catch (error) {
		console.error('Failed to add pet task:', error);
		petTasksError.set(error instanceof Error ? error.message : 'Failed to add pet task');
		return null;
	}
}

/**
 * Edit an existing pet task
 */
export async function editPetTask(id: string, input: PetCareTaskInput): Promise<boolean> {
	petTasksError.set(null);

	try {
		const updated = await updatePetTask(id, input);
		if (updated) {
			petTasks.update((tasks) => tasks.map((task) => (task.id === id ? updated : task)));
			return true;
		}
		return false;
	} catch (error) {
		console.error('Failed to update pet task:', error);
		petTasksError.set(error instanceof Error ? error.message : 'Failed to update pet task');
		return false;
	}
}

/**
 * Remove a pet task
 */
export async function removePetTask(id: string): Promise<boolean> {
	petTasksError.set(null);

	try {
		await deletePetTask(id);
		petTasks.update((tasks) => tasks.filter((task) => task.id !== id));
		return true;
	} catch (error) {
		console.error('Failed to delete pet task:', error);
		petTasksError.set(error instanceof Error ? error.message : 'Failed to delete pet task');
		return false;
	}
}

/**
 * Mark a task as complete
 */
export async function completePetTask(id: string): Promise<boolean> {
	petTasksError.set(null);

	try {
		let currentTask: PetCareTask | undefined;
		petTasks.subscribe((tasks) => {
			currentTask = tasks.find((t) => t.id === id);
		})();

		if (!currentTask) {
			throw new Error('Task not found');
		}

		await markTaskCompleted(id);

		// Create updated task object
		const updated: PetCareTask = {
			...currentTask,
			completed: true,
			completedDate: new Date(),
			updatedAt: new Date()
		};

		petTasks.update((tasks) => tasks.map((task) => (task.id === id ? updated : task)));

		// If recurring, create next occurrence
		if (currentTask.recurrence) {
			const nextDate = calculateNextOccurrence(currentTask);
			if (nextDate) {
				const nextTask: PetCareTaskInput = {
					petName: currentTask.petName,
					petType: currentTask.petType,
					taskType: currentTask.taskType,
					description: currentTask.description,
					dueDate: nextDate,
					recurrence: currentTask.recurrence,
					notes: currentTask.notes
				};
				await addPetTask(nextTask);
			}
		}

		return true;
	} catch (error) {
		console.error('Failed to complete pet task:', error);
		petTasksError.set(error instanceof Error ? error.message : 'Failed to complete task');
		return false;
	}
}

/**
 * Uncomplete a task (mark as incomplete)
 */
export async function uncompletePetTask(id: string): Promise<boolean> {
	petTasksError.set(null);

	try {
		let currentTask: PetCareTask | undefined;
		petTasks.subscribe((tasks) => {
			currentTask = tasks.find((t) => t.id === id);
		})();

		if (!currentTask) {
			throw new Error('Task not found');
		}

		await markTaskIncomplete(id);

		// Create updated task object
		const updated: PetCareTask = {
			...currentTask,
			completed: false,
			completedDate: undefined,
			updatedAt: new Date()
		};

		petTasks.update((tasks) => tasks.map((task) => (task.id === id ? updated : task)));

		return true;
	} catch (error) {
		console.error('Failed to uncomplete pet task:', error);
		petTasksError.set(error instanceof Error ? error.message : 'Failed to uncomplete task');
		return false;
	}
}

/**
 * Set filter
 */
export function setPetTaskFilter(filter: PetFilter): void {
	petTaskFilter.set(filter);
}

/**
 * Clear filter
 */
export function clearPetTaskFilter(): void {
	petTaskFilter.set({});
}

/**
 * Set sort
 */
export function setPetTaskSort(sort: PetSort): void {
	petTaskSort.set(sort);
}

/**
 * Clear error
 */
export function clearPetTasksError(): void {
	petTasksError.set(null);
}
