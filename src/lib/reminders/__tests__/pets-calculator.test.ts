/**
 * Tests for Pet Care Reminder Calculator
 */

import { describe, it, expect } from 'vitest';
import type { PetCareTask } from '$lib/types/pets';
import { PetType, PetTaskType, RecurrenceType } from '$lib/types/pets';
import { ReminderSourceType, ReminderPriority } from '$lib/types';
import {
	calculatePetTaskPriority,
	generatePetReminderMessage,
	generatePetReminderDescription,
	generatePetReminders,
	getUpcomingPetReminders,
	calculateNextOccurrence,
	formatPetTaskDueDate,
	formatRecurrence
} from '../pets-calculator';

describe('calculatePetTaskPriority', () => {
	const now = new Date('2025-01-15T12:00:00Z');

	it('should return Urgent for overdue tasks', () => {
		const task: PetCareTask = {
			id: '1',
			petName: 'Max',
			petType: PetType.Dog,
			taskType: PetTaskType.Grooming,
			description: 'Nail trim',
			dueDate: new Date('2025-01-10T00:00:00Z'),
			completed: false,
			createdAt: now,
			updatedAt: now
		};

		expect(calculatePetTaskPriority(task, now)).toBe(ReminderPriority.Urgent);
	});

	it('should return Urgent for high-priority tasks due today', () => {
		const task: PetCareTask = {
			id: '1',
			petName: 'Max',
			petType: PetType.Dog,
			taskType: PetTaskType.Vaccination,
			description: 'Annual shots',
			dueDate: new Date('2025-01-15T18:00:00Z'),
			completed: false,
			createdAt: now,
			updatedAt: now
		};

		expect(calculatePetTaskPriority(task, now)).toBe(ReminderPriority.Urgent);
	});

	it('should return High for regular tasks due today', () => {
		const task: PetCareTask = {
			id: '1',
			petName: 'Max',
			petType: PetType.Dog,
			taskType: PetTaskType.Grooming,
			description: 'Bath',
			dueDate: new Date('2025-01-15T18:00:00Z'),
			completed: false,
			createdAt: now,
			updatedAt: now
		};

		expect(calculatePetTaskPriority(task, now)).toBe(ReminderPriority.High);
	});

	it('should return High for medical tasks due within 3 days', () => {
		const task: PetCareTask = {
			id: '1',
			petName: 'Max',
			petType: PetType.Dog,
			taskType: PetTaskType.Medication,
			description: 'Heartworm pill',
			dueDate: new Date('2025-01-17T00:00:00Z'),
			completed: false,
			createdAt: now,
			updatedAt: now
		};

		expect(calculatePetTaskPriority(task, now)).toBe(ReminderPriority.High);
	});

	it('should return Medium for regular tasks due within 3 days', () => {
		const task: PetCareTask = {
			id: '1',
			petName: 'Max',
			petType: PetType.Dog,
			taskType: PetTaskType.Training,
			description: 'Obedience class',
			dueDate: new Date('2025-01-17T00:00:00Z'),
			completed: false,
			createdAt: now,
			updatedAt: now
		};

		expect(calculatePetTaskPriority(task, now)).toBe(ReminderPriority.Medium);
	});

	it('should return Medium for medical tasks due within a week', () => {
		const task: PetCareTask = {
			id: '1',
			petName: 'Max',
			petType: PetType.Dog,
			taskType: PetTaskType.VetCheckup,
			description: 'Annual checkup',
			dueDate: new Date('2025-01-20T00:00:00Z'),
			completed: false,
			createdAt: now,
			updatedAt: now
		};

		expect(calculatePetTaskPriority(task, now)).toBe(ReminderPriority.Medium);
	});

	it('should return Low for tasks further out', () => {
		const task: PetCareTask = {
			id: '1',
			petName: 'Max',
			petType: PetType.Dog,
			taskType: PetTaskType.Grooming,
			description: 'Haircut',
			dueDate: new Date('2025-01-30T00:00:00Z'),
			completed: false,
			createdAt: now,
			updatedAt: now
		};

		expect(calculatePetTaskPriority(task, now)).toBe(ReminderPriority.Low);
	});
});

describe('generatePetReminderMessage', () => {
	const now = new Date('2025-01-15T12:00:00Z');

	it('should generate message for vaccination', () => {
		const task: PetCareTask = {
			id: '1',
			petName: 'Max',
			petType: PetType.Dog,
			taskType: PetTaskType.Vaccination,
			description: 'Annual shots',
			dueDate: now,
			completed: false,
			createdAt: now,
			updatedAt: now
		};

		expect(generatePetReminderMessage(task)).toBe("Max's vaccination: Annual shots");
	});

	it('should generate message for grooming', () => {
		const task: PetCareTask = {
			id: '1',
			petName: 'Whiskers',
			petType: PetType.Cat,
			taskType: PetTaskType.Grooming,
			description: 'Nail trim',
			dueDate: now,
			completed: false,
			createdAt: now,
			updatedAt: now
		};

		expect(generatePetReminderMessage(task)).toBe("Whiskers's grooming: Nail trim");
	});
});

describe('generatePetReminderDescription', () => {
	const now = new Date('2025-01-15T12:00:00Z');

	it('should include pet type and due date', () => {
		const task: PetCareTask = {
			id: '1',
			petName: 'Max',
			petType: PetType.Dog,
			taskType: PetTaskType.Grooming,
			description: 'Bath',
			dueDate: new Date('2025-01-17T00:00:00Z'),
			completed: false,
			createdAt: now,
			updatedAt: now
		};

		const description = generatePetReminderDescription(task, now);
		expect(description).toContain('Pet: Dog');
		expect(description).toContain('Due in 2 days');
	});

	it('should show "Due today" for same day', () => {
		const task: PetCareTask = {
			id: '1',
			petName: 'Max',
			petType: PetType.Dog,
			taskType: PetTaskType.Medication,
			description: 'Pill',
			dueDate: new Date('2025-01-15T18:00:00Z'),
			completed: false,
			createdAt: now,
			updatedAt: now
		};

		const description = generatePetReminderDescription(task, now);
		expect(description).toContain('Due today');
	});

	it('should show overdue days', () => {
		const task: PetCareTask = {
			id: '1',
			petName: 'Max',
			petType: PetType.Dog,
			taskType: PetTaskType.VetCheckup,
			description: 'Checkup',
			dueDate: new Date('2025-01-10T00:00:00Z'),
			completed: false,
			createdAt: now,
			updatedAt: now
		};

		const description = generatePetReminderDescription(task, now);
		expect(description).toContain('Overdue by 5 days');
	});

	it('should include recurrence info', () => {
		const task: PetCareTask = {
			id: '1',
			petName: 'Max',
			petType: PetType.Dog,
			taskType: PetTaskType.Medication,
			description: 'Monthly pill',
			dueDate: new Date('2025-01-20T00:00:00Z'),
			recurrence: { type: RecurrenceType.Monthly },
			completed: false,
			createdAt: now,
			updatedAt: now
		};

		const description = generatePetReminderDescription(task, now);
		expect(description).toContain('Monthly');
	});
});

describe('generatePetReminders', () => {
	const now = new Date('2025-01-15T12:00:00Z');

	it('should generate reminder for upcoming task', () => {
		const task: PetCareTask = {
			id: '1',
			petName: 'Max',
			petType: PetType.Dog,
			taskType: PetTaskType.Vaccination,
			description: 'Annual shots',
			dueDate: new Date('2025-01-17T00:00:00Z'),
			completed: false,
			createdAt: now,
			updatedAt: now
		};

		const reminders = generatePetReminders(task, now);
		expect(reminders).toHaveLength(1);
		expect(reminders[0].title).toContain("Max's vaccination");
		expect(reminders[0].sourceType).toBe(ReminderSourceType.Pet);
		expect(reminders[0].priority).toBe(ReminderPriority.High);
	});

	it('should not generate reminder for completed tasks', () => {
		const task: PetCareTask = {
			id: '1',
			petName: 'Max',
			petType: PetType.Dog,
			taskType: PetTaskType.Grooming,
			description: 'Bath',
			dueDate: new Date('2025-01-17T00:00:00Z'),
			completed: true,
			completedDate: now,
			createdAt: now,
			updatedAt: now
		};

		const reminders = generatePetReminders(task, now);
		expect(reminders).toHaveLength(0);
	});

	it('should not generate reminder for tasks too far in future', () => {
		const task: PetCareTask = {
			id: '1',
			petName: 'Max',
			petType: PetType.Dog,
			taskType: PetTaskType.VetCheckup,
			description: 'Checkup',
			dueDate: new Date('2025-03-01T00:00:00Z'), // > 30 days
			completed: false,
			createdAt: now,
			updatedAt: now
		};

		const reminders = generatePetReminders(task, now);
		expect(reminders).toHaveLength(0);
	});

	it('should include metadata', () => {
		const task: PetCareTask = {
			id: '1',
			petName: 'Max',
			petType: PetType.Dog,
			taskType: PetTaskType.Medication,
			description: 'Pill',
			dueDate: new Date('2025-01-16T00:00:00Z'),
			recurrence: { type: RecurrenceType.Daily },
			completed: false,
			createdAt: now,
			updatedAt: now
		};

		const reminders = generatePetReminders(task, now);
		expect(reminders[0].metadata).toMatchObject({
			petName: 'Max',
			petType: PetType.Dog,
			taskType: PetTaskType.Medication
		});
	});
});

describe('getUpcomingPetReminders', () => {
	const now = new Date('2025-01-15T12:00:00Z');

	it('should aggregate reminders from multiple tasks', () => {
		const tasks: PetCareTask[] = [
			{
				id: '1',
				petName: 'Max',
				petType: PetType.Dog,
				taskType: PetTaskType.Vaccination,
				description: 'Shots',
				dueDate: new Date('2025-01-17T00:00:00Z'),
				completed: false,
				createdAt: now,
				updatedAt: now
			},
			{
				id: '2',
				petName: 'Whiskers',
				petType: PetType.Cat,
				taskType: PetTaskType.Grooming,
				description: 'Nail trim',
				dueDate: new Date('2025-01-20T00:00:00Z'),
				completed: false,
				createdAt: now,
				updatedAt: now
			}
		];

		const reminders = getUpcomingPetReminders(tasks, now);
		expect(reminders).toHaveLength(2);
	});

	it('should sort by priority then date', () => {
		const tasks: PetCareTask[] = [
			{
				id: '1',
				petName: 'Max',
				petType: PetType.Dog,
				taskType: PetTaskType.Grooming,
				description: 'Bath',
				dueDate: new Date('2025-01-20T00:00:00Z'),
				completed: false,
				createdAt: now,
				updatedAt: now
			},
			{
				id: '2',
				petName: 'Whiskers',
				petType: PetType.Cat,
				taskType: PetTaskType.Vaccination,
				description: 'Shots',
				dueDate: new Date('2025-01-16T00:00:00Z'),
				completed: false,
				createdAt: now,
				updatedAt: now
			}
		];

		const reminders = getUpcomingPetReminders(tasks, now);
		expect(reminders[0].title).toContain('Whiskers'); // Urgent priority first
	});
});

describe('calculateNextOccurrence', () => {
	const now = new Date('2025-01-15T12:00:00Z');

	it('should calculate daily recurrence', () => {
		const task: PetCareTask = {
			id: '1',
			petName: 'Max',
			petType: PetType.Dog,
			taskType: PetTaskType.Medication,
			description: 'Daily pill',
			dueDate: now,
			recurrence: { type: RecurrenceType.Daily },
			completed: false,
			createdAt: now,
			updatedAt: now
		};

		const next = calculateNextOccurrence(task, now);
		expect(next).not.toBeNull();
		expect(next!.getDate()).toBe(16);
	});

	it('should calculate weekly recurrence', () => {
		const task: PetCareTask = {
			id: '1',
			petName: 'Max',
			petType: PetType.Dog,
			taskType: PetTaskType.Grooming,
			description: 'Bath',
			dueDate: now,
			recurrence: { type: RecurrenceType.Weekly },
			completed: false,
			createdAt: now,
			updatedAt: now
		};

		const next = calculateNextOccurrence(task, now);
		expect(next).not.toBeNull();
		expect(next!.getDate()).toBe(22);
	});

	it('should calculate monthly recurrence', () => {
		const task: PetCareTask = {
			id: '1',
			petName: 'Max',
			petType: PetType.Dog,
			taskType: PetTaskType.Medication,
			description: 'Monthly pill',
			dueDate: now,
			recurrence: { type: RecurrenceType.Monthly },
			completed: false,
			createdAt: now,
			updatedAt: now
		};

		const next = calculateNextOccurrence(task, now);
		expect(next).not.toBeNull();
		expect(next!.getMonth()).toBe(1); // February
	});

	it('should calculate yearly recurrence', () => {
		const task: PetCareTask = {
			id: '1',
			petName: 'Max',
			petType: PetType.Dog,
			taskType: PetTaskType.Vaccination,
			description: 'Annual shots',
			dueDate: now,
			recurrence: { type: RecurrenceType.Yearly },
			completed: false,
			createdAt: now,
			updatedAt: now
		};

		const next = calculateNextOccurrence(task, now);
		expect(next).not.toBeNull();
		expect(next!.getFullYear()).toBe(2026);
	});

	it('should calculate custom recurrence', () => {
		const task: PetCareTask = {
			id: '1',
			petName: 'Max',
			petType: PetType.Dog,
			taskType: PetTaskType.VetCheckup,
			description: 'Checkup',
			dueDate: now,
			recurrence: { type: RecurrenceType.Custom, interval: 3, unit: 'months' },
			completed: false,
			createdAt: now,
			updatedAt: now
		};

		const next = calculateNextOccurrence(task, now);
		expect(next).not.toBeNull();
		expect(next!.getMonth()).toBe(3); // April (3 months later)
	});

	it('should return null for one-time tasks', () => {
		const task: PetCareTask = {
			id: '1',
			petName: 'Max',
			petType: PetType.Dog,
			taskType: PetTaskType.Grooming,
			description: 'Bath',
			dueDate: now,
			recurrence: { type: RecurrenceType.Once },
			completed: false,
			createdAt: now,
			updatedAt: now
		};

		const next = calculateNextOccurrence(task, now);
		expect(next).toBeNull();
	});
});

describe('formatPetTaskDueDate', () => {
	const now = new Date('2025-01-15T12:00:00Z');

	it('should format overdue date', () => {
		const dueDate = new Date('2025-01-10T00:00:00Z');
		expect(formatPetTaskDueDate(dueDate, now)).toBe('Overdue by 5 days');
	});

	it('should format "Due today"', () => {
		const dueDate = new Date('2025-01-15T18:00:00Z');
		expect(formatPetTaskDueDate(dueDate, now)).toBe('Due today');
	});

	it('should format "Due tomorrow"', () => {
		const dueDate = new Date('2025-01-16T00:00:00Z');
		expect(formatPetTaskDueDate(dueDate, now)).toBe('Due tomorrow');
	});

	it('should format days until due', () => {
		const dueDate = new Date('2025-01-20T00:00:00Z');
		expect(formatPetTaskDueDate(dueDate, now)).toBe('Due in 5 days');
	});

	it('should format full date for dates beyond a week', () => {
		const dueDate = new Date('2025-02-01T00:00:00Z');
		const formatted = formatPetTaskDueDate(dueDate, now);
		expect(formatted).toContain('2/1/2025');
	});
});

describe('formatRecurrence', () => {
	it('should format one-time', () => {
		expect(formatRecurrence()).toBe('One-time');
		expect(formatRecurrence({ type: RecurrenceType.Once })).toBe('One-time');
	});

	it('should format daily', () => {
		expect(formatRecurrence({ type: RecurrenceType.Daily })).toBe('Daily');
	});

	it('should format weekly', () => {
		expect(formatRecurrence({ type: RecurrenceType.Weekly })).toBe('Weekly');
	});

	it('should format monthly', () => {
		expect(formatRecurrence({ type: RecurrenceType.Monthly })).toBe('Monthly');
	});

	it('should format yearly', () => {
		expect(formatRecurrence({ type: RecurrenceType.Yearly })).toBe('Yearly');
	});

	it('should format custom recurrence', () => {
		expect(formatRecurrence({ type: RecurrenceType.Custom, interval: 2, unit: 'weeks' })).toBe(
			'Every 2 weeks'
		);
	});
});
