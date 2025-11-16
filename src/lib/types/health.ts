/**
 * Health Routines Module
 * Types for tracking medications, vitamins, and health routines
 */

export enum HealthType {
	Medication = 'medication',
	Vitamin = 'vitamin',
	Supplement = 'supplement',
	Routine = 'routine', // Exercise, meditation, etc.
	Checkup = 'checkup'
}

export enum FrequencyType {
	Daily = 'daily',
	Weekly = 'weekly',
	Interval = 'interval', // Every N days
	AsNeeded = 'as_needed'
}

export interface Frequency {
	type: FrequencyType;
	value?: number; // For interval type (every N days)
	daysOfWeek?: number[]; // For weekly (0=Sunday, 6=Saturday)
	timesPerDay?: number; // How many times per day
}

export interface HealthRoutine {
	id: string;
	name: string;
	type: HealthType;
	dosage?: string; // e.g., "10mg", "2 pills"
	frequency: Frequency;
	startDate: Date;
	endDate?: Date; // Optional end date for temporary medications
	reminderTimes: string[]; // Array of times in HH:MM format (e.g., ["09:00", "21:00"])
	notes?: string;
	createdAt: Date;
	updatedAt: Date;
}

export interface HealthRoutineInput {
	name: string;
	type: HealthType;
	dosage?: string;
	frequency: Frequency;
	startDate: Date;
	endDate?: Date;
	reminderTimes: string[];
	notes?: string;
}

export interface DoseLog {
	id: string;
	routineId: string;
	scheduledTime: Date;
	takenTime?: Date;
	skipped: boolean;
	notes?: string;
}

export interface HealthFilter {
	type?: HealthType;
	active?: boolean; // Active routines (not past endDate)
	searchTerm?: string;
}

export interface HealthSort {
	field: 'name' | 'startDate' | 'type';
	direction: 'asc' | 'desc';
}
