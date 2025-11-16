/**
 * Unit tests for reminder calculation logic
 */

import { describe, it, expect } from 'vitest';
import {
	daysBetween,
	calculateDocumentStatus,
	calculatePriority,
	calculateTimeframe,
	generateDocumentReminders,
	getUpcomingDocumentReminders,
	groupRemindersByTimeframe,
	formatRelativeTime
} from '$lib/reminders/calculator';
import type { DocumentReminder } from '$lib/types';
import {
	DocumentType,
	DocumentStatus,
	ReminderPriority,
	ReminderTimeframe,
	ReminderSourceType,
	ReminderStatus
} from '$lib/types';

describe('Reminder Calculator', () => {
	const today = new Date('2025-01-17');

	describe('daysBetween', () => {
		it('should calculate days between two dates', () => {
			const date1 = new Date('2025-01-17');
			const date2 = new Date('2025-01-20');
			expect(daysBetween(date1, date2)).toBe(3);
		});

		it('should return negative for past dates', () => {
			const date1 = new Date('2025-01-17');
			const date2 = new Date('2025-01-14');
			expect(daysBetween(date1, date2)).toBe(-3);
		});

		it('should return 0 for same date', () => {
			const date1 = new Date('2025-01-17');
			const date2 = new Date('2025-01-17');
			expect(daysBetween(date1, date2)).toBe(0);
		});
	});

	describe('calculateDocumentStatus', () => {
		it('should return "expired" for past dates', () => {
			const expiryDate = new Date('2025-01-10');
			expect(calculateDocumentStatus(expiryDate, today)).toBe(DocumentStatus.Expired);
		});

		it('should return "urgent" for dates within 7 days', () => {
			const expiryDate = new Date('2025-01-20'); // 3 days from today
			expect(calculateDocumentStatus(expiryDate, today)).toBe(DocumentStatus.Urgent);
		});

		it('should return "soon" for dates within 30 days', () => {
			const expiryDate = new Date('2025-02-10'); // 24 days from today
			expect(calculateDocumentStatus(expiryDate, today)).toBe(DocumentStatus.Soon);
		});

		it('should return "ok" for dates beyond 30 days', () => {
			const expiryDate = new Date('2025-03-17'); // 59 days from today
			expect(calculateDocumentStatus(expiryDate, today)).toBe(DocumentStatus.OK);
		});
	});

	describe('calculatePriority', () => {
		it('should return "urgent" for overdue items', () => {
			expect(calculatePriority(-1)).toBe(ReminderPriority.Urgent);
		});

		it('should return "urgent" for items due today', () => {
			expect(calculatePriority(0)).toBe(ReminderPriority.Urgent);
		});

		it('should return "high" for items due tomorrow', () => {
			expect(calculatePriority(1)).toBe(ReminderPriority.High);
		});

		it('should return "medium" for items due this week', () => {
			expect(calculatePriority(5)).toBe(ReminderPriority.Medium);
		});

		it('should return "low" for items due later', () => {
			expect(calculatePriority(10)).toBe(ReminderPriority.Low);
		});
	});

	describe('calculateTimeframe', () => {
		it('should return "overdue" for past dates', () => {
			const dueDate = new Date('2025-01-10');
			expect(calculateTimeframe(dueDate, today)).toBe(ReminderTimeframe.Overdue);
		});

		it('should return "today" for today', () => {
			const dueDate = new Date('2025-01-17');
			expect(calculateTimeframe(dueDate, today)).toBe(ReminderTimeframe.Today);
		});

		it('should return "tomorrow" for tomorrow', () => {
			const dueDate = new Date('2025-01-18');
			expect(calculateTimeframe(dueDate, today)).toBe(ReminderTimeframe.Tomorrow);
		});

		it('should return "this_week" for dates within 7 days', () => {
			const dueDate = new Date('2025-01-22');
			expect(calculateTimeframe(dueDate, today)).toBe(ReminderTimeframe.ThisWeek);
		});

		it('should return "next_week" for dates within 14 days', () => {
			const dueDate = new Date('2025-01-28');
			expect(calculateTimeframe(dueDate, today)).toBe(ReminderTimeframe.NextWeek);
		});

		it('should return "later" for dates beyond 14 days', () => {
			const dueDate = new Date('2025-02-17');
			expect(calculateTimeframe(dueDate, today)).toBe(ReminderTimeframe.Later);
		});
	});

	describe('generateDocumentReminders', () => {
		it('should generate reminders for each offset', () => {
			const document: DocumentReminder = {
				id: 'doc1',
				name: 'Passport',
				type: DocumentType.Passport,
				expiryDate: new Date('2025-02-17'), // 31 days from today
				reminderOffsets: [30, 7, 1],
				createdAt: today,
				updatedAt: today
			};

			const reminders = generateDocumentReminders(document, today);

			expect(reminders).toHaveLength(3);
			expect(reminders[0].title).toContain('Passport');
			expect(reminders[0].sourceId).toBe('doc1');
			expect(reminders[0].sourceType).toBe(ReminderSourceType.Document);
		});

		it('should only include future reminders', () => {
			const document: DocumentReminder = {
				id: 'doc2',
				name: 'ID Card',
				type: DocumentType.ID,
				expiryDate: new Date('2025-01-20'), // 3 days from today
				reminderOffsets: [30, 7, 1],
				createdAt: today,
				updatedAt: today
			};

			const reminders = generateDocumentReminders(document, today);

			// Only 1-day offset should be in the future
			expect(reminders.length).toBeGreaterThan(0);
			expect(reminders.every((r) => r.dueDate >= today)).toBe(true);
		});

		it('should calculate correct priority for reminders', () => {
			const document: DocumentReminder = {
				id: 'doc3',
				name: 'License',
				type: DocumentType.DriversLicense,
				expiryDate: new Date('2025-01-18'), // 1 day from today
				reminderOffsets: [1],
				createdAt: today,
				updatedAt: today
			};

			const reminders = generateDocumentReminders(document, today);

			expect(reminders[0].priority).toBe(ReminderPriority.High);
		});
	});

	describe('getUpcomingDocumentReminders', () => {
		it('should aggregate reminders from multiple documents', () => {
			const documents: DocumentReminder[] = [
				{
					id: 'doc1',
					name: 'Passport',
					type: DocumentType.Passport,
					expiryDate: new Date('2025-02-17'),
					reminderOffsets: [30, 7],
					createdAt: today,
					updatedAt: today
				},
				{
					id: 'doc2',
					name: 'ID Card',
					type: DocumentType.ID,
					expiryDate: new Date('2025-01-25'),
					reminderOffsets: [7, 1],
					createdAt: today,
					updatedAt: today
				}
			];

			const reminders = getUpcomingDocumentReminders(documents, today);

			expect(reminders.length).toBeGreaterThan(0);
			// Should be sorted by due date
			for (let i = 1; i < reminders.length; i++) {
				expect(reminders[i].dueDate.getTime()).toBeGreaterThanOrEqual(
					reminders[i - 1].dueDate.getTime()
				);
			}
		});

		it('should return empty array for no documents', () => {
			const reminders = getUpcomingDocumentReminders([], today);
			expect(reminders).toHaveLength(0);
		});
	});

	describe('groupRemindersByTimeframe', () => {
		it('should group reminders correctly', () => {
			const reminders = [
				{
					id: 'r1',
					sourceId: 'doc1',
					sourceType: ReminderSourceType.Document,
					title: 'Overdue',
					dueDate: new Date('2025-01-10'),
					priority: ReminderPriority.Urgent,
					status: ReminderStatus.Pending,
					createdAt: today,
					updatedAt: today
				},
				{
					id: 'r2',
					sourceId: 'doc2',
					sourceType: ReminderSourceType.Document,
					title: 'Today',
					dueDate: new Date('2025-01-17'),
					priority: ReminderPriority.Urgent,
					status: ReminderStatus.Pending,
					createdAt: today,
					updatedAt: today
				},
				{
					id: 'r3',
					sourceId: 'doc3',
					sourceType: ReminderSourceType.Document,
					title: 'This Week',
					dueDate: new Date('2025-01-22'),
					priority: ReminderPriority.Medium,
					status: ReminderStatus.Pending,
					createdAt: today,
					updatedAt: today
				}
			];

			const grouped = groupRemindersByTimeframe(reminders, today);

			expect(grouped[ReminderTimeframe.Overdue]).toHaveLength(1);
			expect(grouped[ReminderTimeframe.Today]).toHaveLength(1);
			expect(grouped[ReminderTimeframe.ThisWeek]).toHaveLength(1);
			expect(grouped[ReminderTimeframe.Tomorrow]).toHaveLength(0);
		});
	});

	describe('formatRelativeTime', () => {
		it('should format past dates correctly', () => {
			const pastDate = new Date('2025-01-10');
			expect(formatRelativeTime(pastDate, today)).toBe('7 days ago');
		});

		it('should format today correctly', () => {
			expect(formatRelativeTime(today, today)).toBe('today');
		});

		it('should format tomorrow correctly', () => {
			const tomorrow = new Date('2025-01-18');
			expect(formatRelativeTime(tomorrow, today)).toBe('tomorrow');
		});

		it('should format days within a week correctly', () => {
			const futureDate = new Date('2025-01-22');
			expect(formatRelativeTime(futureDate, today)).toBe('in 5 days');
		});

		it('should format next week correctly', () => {
			const futureDate = new Date('2025-01-25');
			expect(formatRelativeTime(futureDate, today)).toBe('next week');
		});

		it('should format months correctly', () => {
			const futureDate = new Date('2025-03-17');
			expect(formatRelativeTime(futureDate, today)).toContain('month');
		});
	});
});
