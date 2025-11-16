/**
 * Demo Data Loader
 * Functions to load demo data into the app
 */

import { addDocument } from '$lib/stores/documents';
import { addHealthRoutine } from '$lib/stores/health';
import { addHomeItem } from '$lib/stores/home';
import { addPetTask } from '$lib/stores/pets';
import { demoDocuments, demoHealthRoutines, demoHomeItems, demoPetTasks } from './data';

export interface LoadDemoDataResult {
	success: boolean;
	documentsLoaded: number;
	healthRoutinesLoaded: number;
	homeItemsLoaded: number;
	petTasksLoaded: number;
	errors: string[];
}

/**
 * Load all demo data into the app
 */
export async function loadDemoData(): Promise<LoadDemoDataResult> {
	const result: LoadDemoDataResult = {
		success: true,
		documentsLoaded: 0,
		healthRoutinesLoaded: 0,
		homeItemsLoaded: 0,
		petTasksLoaded: 0,
		errors: []
	};

	// Load documents
	for (const doc of demoDocuments) {
		try {
			const created = await addDocument(doc);
			if (created) {
				result.documentsLoaded++;
			}
		} catch (error) {
			result.errors.push(`Failed to load document "${doc.name}": ${error}`);
			result.success = false;
		}
	}

	// Load health routines
	for (const routine of demoHealthRoutines) {
		try {
			const created = await addHealthRoutine(routine);
			if (created) {
				result.healthRoutinesLoaded++;
			}
		} catch (error) {
			result.errors.push(`Failed to load health routine "${routine.name}": ${error}`);
			result.success = false;
		}
	}

	// Load home items
	for (const item of demoHomeItems) {
		try {
			const created = await addHomeItem(item);
			if (created) {
				result.homeItemsLoaded++;
			}
		} catch (error) {
			result.errors.push(`Failed to load home item "${item.name}": ${error}`);
			result.success = false;
		}
	}

	// Load pet tasks
	for (const task of demoPetTasks) {
		try {
			const created = await addPetTask(task);
			if (created) {
				result.petTasksLoaded++;
			}
		} catch (error) {
			result.errors.push(
				`Failed to load pet task "${task.description}" for ${task.petName}: ${error}`
			);
			result.success = false;
		}
	}

	return result;
}

/**
 * Check if demo data is already loaded
 * Returns true if there's any data in any module
 */
export async function hasDemoData(): Promise<boolean> {
	const { documents } = await import('$lib/stores/documents');
	const { healthRoutines } = await import('$lib/stores/health');
	const { homeItems } = await import('$lib/stores/home');
	const { petTasks } = await import('$lib/stores/pets');

	return new Promise((resolve) => {
		let hasData = false;

		// Check documents
		const unsubDocs = documents.subscribe((docs) => {
			if (docs.length > 0) hasData = true;
		});
		unsubDocs();

		// Check health routines
		const unsubHealth = healthRoutines.subscribe((routines) => {
			if (routines.length > 0) hasData = true;
		});
		unsubHealth();

		// Check home items
		const unsubHome = homeItems.subscribe((items) => {
			if (items.length > 0) hasData = true;
		});
		unsubHome();

		// Check pet tasks
		const unsubPets = petTasks.subscribe((tasks) => {
			if (tasks.length > 0) hasData = true;
		});
		unsubPets();

		resolve(hasData);
	});
}
