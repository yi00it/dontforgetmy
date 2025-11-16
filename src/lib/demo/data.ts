/**
 * Demo Data
 * Sample data for all modules to showcase the app
 */

import type {
	DocumentReminderInput,
	HealthRoutineInput,
	HomeItemInput,
	PetCareTaskInput,
	Frequency
} from '$lib/types';
import {
	DocumentType,
	HealthType,
	FrequencyType,
	HomeCategory,
	PetType,
	PetTaskType,
	RecurrenceType
} from '$lib/types';

/**
 * Demo Documents
 */
export const demoDocuments: DocumentReminderInput[] = [
	{
		name: 'Driver License',
		type: DocumentType.DriversLicense,
		issuedDate: new Date('2020-03-15'),
		expiryDate: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000), // 45 days from now
		notes: 'Remember to renew at DMV or online',
		reminderOffsets: [30, 7, 1]
	},
	{
		name: 'Passport',
		type: DocumentType.Passport,
		issuedDate: new Date('2019-06-20'),
		expiryDate: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000), // 6 months from now
		notes: 'Valid for international travel',
		reminderOffsets: [90, 30, 7]
	},
	{
		name: 'Car Insurance',
		type: DocumentType.Insurance,
		issuedDate: new Date('2024-01-01'),
		expiryDate: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000), // 15 days from now
		notes: 'Auto-renewal enabled with Progressive',
		reminderOffsets: [30, 14, 3]
	},
	{
		name: 'Health Insurance Card',
		type: DocumentType.Insurance,
		issuedDate: new Date('2024-01-01'),
		expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000), // 1 year from now
		notes: 'Blue Cross Blue Shield - Family plan',
		reminderOffsets: [60, 30, 7]
	},
	{
		name: 'Work Permit',
		type: DocumentType.License,
		issuedDate: new Date('2023-02-10'),
		expiryDate: new Date(Date.now() + 90 * 24 * 60 * 60 * 1000), // 3 months from now
		notes: 'H1B work authorization - requires renewal with employer',
		reminderOffsets: [90, 60, 30]
	}
];

/**
 * Demo Health Routines
 */
export const demoHealthRoutines: HealthRoutineInput[] = [
	{
		name: 'Vitamin D',
		type: HealthType.Vitamin,
		dosage: '2000 IU',
		frequency: {
			type: FrequencyType.Daily,
			timesPerDay: 1
		},
		startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // Started 30 days ago
		reminderTimes: ['09:00'],
		notes: 'Take with breakfast for better absorption'
	},
	{
		name: 'Blood Pressure Medication',
		type: HealthType.Medication,
		dosage: '10mg Lisinopril',
		frequency: {
			type: FrequencyType.Daily,
			timesPerDay: 1
		},
		startDate: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
		reminderTimes: ['08:00'],
		notes: 'Take in the morning before breakfast'
	},
	{
		name: 'Multivitamin',
		type: HealthType.Vitamin,
		dosage: '1 tablet',
		frequency: {
			type: FrequencyType.Daily,
			timesPerDay: 1
		},
		startDate: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000),
		reminderTimes: ['09:00'],
		notes: 'Centrum Adult'
	},
	{
		name: 'Allergy Medication',
		type: HealthType.Medication,
		dosage: '10mg Cetirizine',
		frequency: {
			type: FrequencyType.Interval,
			value: 2, // Every 2 days
			timesPerDay: 1
		},
		startDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
		reminderTimes: ['20:00'],
		notes: 'Take every other day during allergy season'
	},
	{
		name: 'Fish Oil',
		type: HealthType.Supplement,
		dosage: '1000mg EPA/DHA',
		frequency: {
			type: FrequencyType.Daily,
			timesPerDay: 2
		},
		startDate: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000),
		reminderTimes: ['09:00', '21:00'],
		notes: 'Take twice daily with meals'
	}
];

/**
 * Demo Home Items
 */
export const demoHomeItems: HomeItemInput[] = [
	{
		name: 'Milk',
		category: HomeCategory.Food,
		quantity: 1,
		unit: 'gallon',
		lowStockThreshold: 0.5,
		expiryDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000), // 5 days from now
		location: 'Refrigerator',
		notes: 'Organic whole milk'
	},
	{
		name: 'Eggs',
		category: HomeCategory.Food,
		quantity: 6,
		unit: 'count',
		lowStockThreshold: 6,
		expiryDate: new Date(Date.now() + 12 * 24 * 60 * 60 * 1000),
		location: 'Refrigerator',
		notes: 'Free-range eggs'
	},
	{
		name: 'Dish Soap',
		category: HomeCategory.Cleaning,
		quantity: 0.3,
		unit: 'bottles',
		lowStockThreshold: 0.5,
		location: 'Under Kitchen Sink',
		notes: 'Dawn Ultra - running low!'
	},
	{
		name: 'Laundry Detergent',
		category: HomeCategory.Cleaning,
		quantity: 2,
		unit: 'bottles',
		lowStockThreshold: 1,
		location: 'Laundry Room',
		notes: 'Tide Free & Gentle'
	},
	{
		name: 'Toothpaste',
		category: HomeCategory.Bathroom,
		quantity: 1,
		unit: 'tubes',
		lowStockThreshold: 2,
		location: 'Bathroom Cabinet',
		notes: 'Crest Pro-Health'
	},
	{
		name: 'Coffee',
		category: HomeCategory.Beverages,
		quantity: 0.5,
		unit: 'lbs',
		lowStockThreshold: 1,
		location: 'Kitchen Pantry',
		notes: 'Medium roast whole beans'
	},
	{
		name: 'AA Batteries',
		category: HomeCategory.Electronics,
		quantity: 4,
		unit: 'count',
		lowStockThreshold: 8,
		location: 'Utility Drawer',
		notes: 'Energizer - need to stock up'
	},
	{
		name: 'Paper Towels',
		category: HomeCategory.Kitchen,
		quantity: 3,
		unit: 'rolls',
		lowStockThreshold: 4,
		location: 'Pantry',
		notes: 'Bounty brand'
	},
	{
		name: 'Fresh Basil',
		category: HomeCategory.Food,
		quantity: 1,
		unit: 'bunch',
		lowStockThreshold: 0,
		expiryDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000), // 3 days - expiring soon!
		location: 'Refrigerator',
		notes: 'Use for pasta this week'
	}
];

/**
 * Demo Pet Tasks
 */
export const demoPetTasks: PetCareTaskInput[] = [
	{
		petName: 'Max',
		petType: PetType.Dog,
		taskType: PetTaskType.Vaccination,
		description: 'Annual rabies vaccination',
		dueDate: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000), // 20 days from now
		recurrence: {
			type: RecurrenceType.Yearly
		},
		notes: 'Vet appointment at Parkside Animal Hospital'
	},
	{
		petName: 'Max',
		petType: PetType.Dog,
		taskType: PetTaskType.VetCheckup,
		description: 'Annual wellness exam',
		dueDate: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
		recurrence: {
			type: RecurrenceType.Yearly
		},
		notes: 'Check weight, teeth, and overall health'
	},
	{
		petName: 'Max',
		petType: PetType.Dog,
		taskType: PetTaskType.Grooming,
		description: 'Bath and nail trim',
		dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 1 week
		recurrence: {
			type: RecurrenceType.Custom,
			interval: 6,
			unit: 'weeks'
		},
		notes: 'Schedule appointment at PetSmart'
	},
	{
		petName: 'Luna',
		petType: PetType.Cat,
		taskType: PetTaskType.Vaccination,
		description: 'FVRCP booster shot',
		dueDate: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
		recurrence: {
			type: RecurrenceType.Yearly
		},
		notes: 'Feline viral rhinotracheitis, calicivirus and panleukopenia'
	},
	{
		petName: 'Luna',
		petType: PetType.Cat,
		taskType: PetTaskType.Medication,
		description: 'Flea and tick prevention',
		dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // 2 days - soon!
		recurrence: {
			type: RecurrenceType.Monthly
		},
		notes: 'Revolution Plus topical treatment'
	},
	{
		petName: 'Bubbles',
		petType: PetType.Fish,
		taskType: PetTaskType.Other,
		description: 'Clean aquarium filter',
		dueDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
		recurrence: {
			type: RecurrenceType.Custom,
			interval: 2,
			unit: 'weeks'
		},
		notes: 'Replace filter cartridge and clean intake tube'
	},
	{
		petName: 'Bubbles',
		petType: PetType.Fish,
		taskType: PetTaskType.Other,
		description: 'Water change (25%)',
		dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
		recurrence: {
			type: RecurrenceType.Weekly
		},
		notes: 'Test water parameters before changing'
	}
];
