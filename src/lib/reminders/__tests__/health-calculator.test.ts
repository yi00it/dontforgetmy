/**
 * Unit tests for health reminder calculation logic
 */

import { describe, it, expect } from 'vitest';
import {
	getNextDoseTime,
	getScheduledDosesForDate,
	calculateHealthPriority,
	generateHealthReminders,
	getUpcomingHealthReminders,
	isDoseLogged,
	getAdherenceRate,
	formatTime,
	formatHealthReminderTime
} from '$lib/reminders/health-calculator';
import type { HealthRoutine, DoseLog } from '$lib/types/health';
import {
	HealthType,
	FrequencyType,
	ReminderPriority,
	ReminderSourceType,
	ReminderStatus
} from '$lib/types';

describe('Health Reminder Calculator', () => {
	const today = new Date('2025-01-17T10:00:00');

	describe('getNextDoseTime', () => {
		it('should return next time today for daily routine', () => {
			const routine: HealthRoutine = {
				id: 'r1',
				name: 'Vitamin D',
				type: HealthType.Vitamin,
				frequency: { type: FrequencyType.Daily },
				startDate: new Date('2025-01-01'),
				reminderTimes: ['09:00', '21:00'],
				createdAt: today,
				updatedAt: today
			};

			const nextTime = getNextDoseTime(routine, today);
			expect(nextTime).toBeTruthy();
			if (nextTime) {
				expect(nextTime.getHours()).toBe(21);
				expect(nextTime.getMinutes()).toBe(0);
			}
		});

		it('should return tomorrow for daily routine when all times passed', () => {
			const routine: HealthRoutine = {
				id: 'r2',
				name: 'Medicine',
				type: HealthType.Medication,
				frequency: { type: FrequencyType.Daily },
				startDate: new Date('2025-01-01'),
				reminderTimes: ['09:00'],
				createdAt: today,
				updatedAt: today
			};

			const nextTime = getNextDoseTime(routine, today); // 10:00, after 09:00
			expect(nextTime).toBeTruthy();
			if (nextTime) {
				expect(nextTime.getDate()).toBe(18); // Tomorrow
				expect(nextTime.getHours()).toBe(9);
			}
		});

		it('should handle weekly frequency', () => {
			const routine: HealthRoutine = {
				id: 'r3',
				name: 'Weekly Med',
				type: HealthType.Medication,
				frequency: {
					type: FrequencyType.Weekly,
					daysOfWeek: [1, 3, 5] // Mon, Wed, Fri
				},
				startDate: new Date('2025-01-01'),
				reminderTimes: ['09:00'],
				createdAt: today,
				updatedAt: today
			};

			// Jan 17, 2025 is a Friday (day 5)
			const nextTime = getNextDoseTime(routine, today);
			expect(nextTime).toBeTruthy();
			if (nextTime) {
				// Next dose should be Monday (day 1)
				expect(nextTime.getDay()).toBe(1);
			}
		});

		it('should handle interval frequency', () => {
			const routine: HealthRoutine = {
				id: 'r4',
				name: 'Every 3 Days',
				type: HealthType.Medication,
				frequency: {
					type: FrequencyType.Interval,
					value: 3
				},
				startDate: new Date('2025-01-15'), // 2 days ago
				reminderTimes: ['09:00'],
				createdAt: today,
				updatedAt: today
			};

			const nextTime = getNextDoseTime(routine, today);
			expect(nextTime).toBeTruthy();
			if (nextTime) {
				// Next dose should be Jan 18 (3 days after Jan 15)
				expect(nextTime.getDate()).toBe(18);
			}
		});

		it('should return null for as-needed routine', () => {
			const routine: HealthRoutine = {
				id: 'r5',
				name: 'As Needed',
				type: HealthType.Medication,
				frequency: { type: FrequencyType.AsNeeded },
				startDate: new Date('2025-01-01'),
				reminderTimes: [],
				createdAt: today,
				updatedAt: today
			};

			const nextTime = getNextDoseTime(routine, today);
			expect(nextTime).toBeNull();
		});

		it('should return null for ended routine', () => {
			const routine: HealthRoutine = {
				id: 'r6',
				name: 'Ended Med',
				type: HealthType.Medication,
				frequency: { type: FrequencyType.Daily },
				startDate: new Date('2025-01-01'),
				endDate: new Date('2025-01-10'),
				reminderTimes: ['09:00'],
				createdAt: today,
				updatedAt: today
			};

			const nextTime = getNextDoseTime(routine, today);
			expect(nextTime).toBeNull();
		});
	});

	describe('getScheduledDosesForDate', () => {
		it('should return all doses for daily routine', () => {
			const routine: HealthRoutine = {
				id: 'r7',
				name: 'Multi-dose',
				type: HealthType.Medication,
				frequency: { type: FrequencyType.Daily },
				startDate: new Date('2025-01-01'),
				reminderTimes: ['08:00', '12:00', '18:00'],
				createdAt: today,
				updatedAt: today
			};

			const doses = getScheduledDosesForDate(routine, today);
			expect(doses).toHaveLength(3);
			expect(doses[0].getHours()).toBe(8);
			expect(doses[1].getHours()).toBe(12);
			expect(doses[2].getHours()).toBe(18);
		});

		it('should return empty for non-scheduled weekly day', () => {
			const routine: HealthRoutine = {
				id: 'r8',
				name: 'Weekly Med',
				type: HealthType.Medication,
				frequency: {
					type: FrequencyType.Weekly,
					daysOfWeek: [1, 3] // Mon, Wed
				},
				startDate: new Date('2025-01-01'),
				reminderTimes: ['09:00'],
				createdAt: today,
				updatedAt: today
			};

			// Jan 17 is Friday (day 5), not scheduled
			const doses = getScheduledDosesForDate(routine, today);
			expect(doses).toHaveLength(0);
		});

		it('should return empty for date before start', () => {
			const routine: HealthRoutine = {
				id: 'r9',
				name: 'Future Med',
				type: HealthType.Medication,
				frequency: { type: FrequencyType.Daily },
				startDate: new Date('2025-01-20'),
				reminderTimes: ['09:00'],
				createdAt: today,
				updatedAt: today
			};

			const doses = getScheduledDosesForDate(routine, today);
			expect(doses).toHaveLength(0);
		});
	});

	describe('calculateHealthPriority', () => {
		it('should return urgent for overdue', () => {
			const dueTime = new Date('2025-01-17T09:00:00');
			const priority = calculateHealthPriority(dueTime, today); // 10:00
			expect(priority).toBe(ReminderPriority.Urgent);
		});

		it('should return high for due within 30 minutes', () => {
			const dueTime = new Date('2025-01-17T10:15:00');
			const priority = calculateHealthPriority(dueTime, today); // 10:00
			expect(priority).toBe(ReminderPriority.High);
		});

		it('should return medium for due within 2 hours', () => {
			const dueTime = new Date('2025-01-17T11:30:00');
			const priority = calculateHealthPriority(dueTime, today); // 10:00
			expect(priority).toBe(ReminderPriority.Medium);
		});

		it('should return low for due later', () => {
			const dueTime = new Date('2025-01-17T14:00:00');
			const priority = calculateHealthPriority(dueTime, today); // 10:00
			expect(priority).toBe(ReminderPriority.Low);
		});
	});

	describe('generateHealthReminders', () => {
		it('should generate reminders for daily routine', () => {
			const routine: HealthRoutine = {
				id: 'r10',
				name: 'Daily Vitamin',
				type: HealthType.Vitamin,
				dosage: '1000mg',
				frequency: { type: FrequencyType.Daily },
				startDate: new Date('2025-01-01'),
				reminderTimes: ['09:00', '21:00'],
				createdAt: today,
				updatedAt: today
			};

			const reminders = generateHealthReminders(routine, today, 3);

			// Should have doses for today (21:00) + next 2 days (2 doses each) = 5 total
			expect(reminders.length).toBeGreaterThan(0);
			expect(reminders[0].title).toBe('Daily Vitamin');
			expect(reminders[0].sourceType).toBe(ReminderSourceType.Health);
			expect(reminders[0].description).toContain('1000mg');
		});

		it('should only include future reminders', () => {
			const routine: HealthRoutine = {
				id: 'r11',
				name: 'Test Med',
				type: HealthType.Medication,
				frequency: { type: FrequencyType.Daily },
				startDate: new Date('2025-01-01'),
				reminderTimes: ['09:00'], // Past time today
				createdAt: today,
				updatedAt: today
			};

			const reminders = generateHealthReminders(routine, today, 2);

			// Should not include 09:00 today (already passed)
			const todayReminders = reminders.filter(
				(r) => r.dueDate.getDate() === today.getDate()
			);
			expect(todayReminders).toHaveLength(0);
		});
	});

	describe('getUpcomingHealthReminders', () => {
		it('should aggregate reminders from multiple routines', () => {
			const routines: HealthRoutine[] = [
				{
					id: 'r12',
					name: 'Vitamin',
					type: HealthType.Vitamin,
					frequency: { type: FrequencyType.Daily },
					startDate: new Date('2025-01-01'),
					reminderTimes: ['09:00'],
					createdAt: today,
					updatedAt: today
				},
				{
					id: 'r13',
					name: 'Medicine',
					type: HealthType.Medication,
					frequency: { type: FrequencyType.Daily },
					startDate: new Date('2025-01-01'),
					reminderTimes: ['21:00'],
					createdAt: today,
					updatedAt: today
				}
			];

			const reminders = getUpcomingHealthReminders(routines, today, 2);

			expect(reminders.length).toBeGreaterThan(0);
			// Should be sorted by due date
			for (let i = 1; i < reminders.length; i++) {
				expect(reminders[i].dueDate.getTime()).toBeGreaterThanOrEqual(
					reminders[i - 1].dueDate.getTime()
				);
			}
		});
	});

	describe('isDoseLogged', () => {
		it('should find matching dose log', () => {
			const routine: HealthRoutine = {
				id: 'r14',
				name: 'Test',
				type: HealthType.Medication,
				frequency: { type: FrequencyType.Daily },
				startDate: new Date('2025-01-01'),
				reminderTimes: ['09:00'],
				createdAt: today,
				updatedAt: today
			};

			const doseTime = new Date('2025-01-17T09:00:00');

			const doseLogs: DoseLog[] = [
				{
					id: 'log1',
					routineId: 'r14',
					scheduledTime: doseTime,
					takenTime: new Date('2025-01-17T09:05:00'),
					skipped: false
				}
			];

			const log = isDoseLogged(routine, doseTime, doseLogs);
			expect(log).toBeTruthy();
			expect(log?.id).toBe('log1');
		});

		it('should return undefined when no log exists', () => {
			const routine: HealthRoutine = {
				id: 'r15',
				name: 'Test',
				type: HealthType.Medication,
				frequency: { type: FrequencyType.Daily },
				startDate: new Date('2025-01-01'),
				reminderTimes: ['09:00'],
				createdAt: today,
				updatedAt: today
			};

			const doseTime = new Date('2025-01-17T09:00:00');

			const log = isDoseLogged(routine, doseTime, []);
			expect(log).toBeUndefined();
		});
	});

	describe('getAdherenceRate', () => {
		it('should calculate correct adherence rate', () => {
			const routine: HealthRoutine = {
				id: 'r16',
				name: 'Daily Med',
				type: HealthType.Medication,
				frequency: { type: FrequencyType.Daily },
				startDate: new Date('2025-01-01'),
				reminderTimes: ['09:00'],
				createdAt: today,
				updatedAt: today
			};

			// 3 days = 3 scheduled doses
			// 2 taken, 1 skipped
			const doseLogs: DoseLog[] = [
				{
					id: 'log1',
					routineId: 'r16',
					scheduledTime: new Date('2025-01-15T09:00:00'),
					takenTime: new Date('2025-01-15T09:05:00'),
					skipped: false
				},
				{
					id: 'log2',
					routineId: 'r16',
					scheduledTime: new Date('2025-01-16T09:00:00'),
					takenTime: new Date('2025-01-16T09:10:00'),
					skipped: false
				},
				{
					id: 'log3',
					routineId: 'r16',
					scheduledTime: new Date('2025-01-17T09:00:00'),
					skipped: true
				}
			];

			const fromDate = new Date('2025-01-15');
			const toDate = new Date('2025-01-17');

			const rate = getAdherenceRate(routine, doseLogs, fromDate, toDate);

			// 2 out of 3 = 67%
			expect(rate).toBe(67);
		});

		it('should return 0 for no scheduled doses', () => {
			const routine: HealthRoutine = {
				id: 'r17',
				name: 'Future Med',
				type: HealthType.Medication,
				frequency: { type: FrequencyType.Daily },
				startDate: new Date('2025-02-01'), // Future start
				reminderTimes: ['09:00'],
				createdAt: today,
				updatedAt: today
			};

			const fromDate = new Date('2025-01-15');
			const toDate = new Date('2025-01-17');

			const rate = getAdherenceRate(routine, [], fromDate, toDate);
			expect(rate).toBe(0);
		});
	});

	describe('formatTime', () => {
		it('should format 24-hour time', () => {
			const time = new Date('2025-01-17T14:30:00');
			expect(formatTime(time, true)).toBe('14:30');
		});

		it('should format 12-hour time', () => {
			const time1 = new Date('2025-01-17T14:30:00');
			expect(formatTime(time1, false)).toBe('2:30 PM');

			const time2 = new Date('2025-01-17T09:15:00');
			expect(formatTime(time2, false)).toBe('9:15 AM');

			const time3 = new Date('2025-01-17T00:00:00');
			expect(formatTime(time3, false)).toBe('12:00 AM');
		});
	});

	describe('formatHealthReminderTime', () => {
		it('should format overdue time', () => {
			const dueTime = new Date('2025-01-17T09:00:00');
			const now = new Date('2025-01-17T10:30:00');
			expect(formatHealthReminderTime(dueTime, now)).toBe('90 min overdue');
		});

		it('should format time in minutes', () => {
			const dueTime = new Date('2025-01-17T10:45:00');
			const now = new Date('2025-01-17T10:00:00');
			expect(formatHealthReminderTime(dueTime, now)).toBe('in 45 min');
		});

		it('should format time in hours', () => {
			const dueTime = new Date('2025-01-17T13:00:00');
			const now = new Date('2025-01-17T10:00:00');
			expect(formatHealthReminderTime(dueTime, now)).toBe('in 3h');
		});

		it('should format time in days', () => {
			const dueTime = new Date('2025-01-20T10:00:00');
			const now = new Date('2025-01-17T10:00:00');
			expect(formatHealthReminderTime(dueTime, now)).toBe('in 3 days');
		});

		it('should format now', () => {
			const dueTime = new Date('2025-01-17T10:00:00');
			const now = new Date('2025-01-17T10:00:00');
			expect(formatHealthReminderTime(dueTime, now)).toBe('now');
		});
	});
});
