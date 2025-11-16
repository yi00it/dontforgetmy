/**
 * Pet Care Module
 * Types for tracking pet care tasks, vaccinations, medications, etc.
 */

export enum PetType {
	Dog = 'dog',
	Cat = 'cat',
	Bird = 'bird',
	Fish = 'fish',
	Rabbit = 'rabbit',
	Hamster = 'hamster',
	GuineaPig = 'guinea_pig',
	Reptile = 'reptile',
	Other = 'other'
}

export enum PetTaskType {
	Vaccination = 'vaccination',
	Medication = 'medication',
	Grooming = 'grooming',
	VetCheckup = 'vet_checkup',
	Feeding = 'feeding',
	Training = 'training',
	Exercise = 'exercise',
	Other = 'other'
}

export enum RecurrenceType {
	Once = 'once',
	Daily = 'daily',
	Weekly = 'weekly',
	Monthly = 'monthly',
	Yearly = 'yearly',
	Custom = 'custom' // Every N days/weeks/months
}

export interface Recurrence {
	type: RecurrenceType;
	interval?: number; // For custom recurrence (e.g., every 2 weeks)
	unit?: 'days' | 'weeks' | 'months' | 'years'; // For custom recurrence
}

export interface PetCareTask {
	id: string;
	petName: string;
	petType: PetType;
	taskType: PetTaskType;
	description: string;
	dueDate: Date;
	recurrence?: Recurrence;
	completed: boolean;
	completedDate?: Date;
	notes?: string;
	createdAt: Date;
	updatedAt: Date;
}

export interface PetCareTaskInput {
	petName: string;
	petType: PetType;
	taskType: PetTaskType;
	description: string;
	dueDate: Date;
	recurrence?: Recurrence;
	notes?: string;
}

export interface PetFilter {
	petName?: string;
	petType?: PetType;
	taskType?: PetTaskType;
	completed?: boolean;
	searchTerm?: string;
}

export interface PetSort {
	field: 'petName' | 'dueDate' | 'taskType';
	direction: 'asc' | 'desc';
}
