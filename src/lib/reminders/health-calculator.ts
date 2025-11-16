/**
 * Health Reminder Calculator
 * Calculates reminders for health routines (medications, vitamins, etc.)
 */

import type { HealthRoutine, DoseLog } from '$lib/types/health';
import type { ReminderInstance } from '$lib/types/reminders';
import {
	HealthType,
	FrequencyType,
	ReminderSourceType,
	ReminderPriority,
	ReminderStatus
} from '$lib/types';

/**
 * Calculate the next scheduled dose time for a health routine
 */
export function getNextDoseTime(
	routine: HealthRoutine,
	fromDate: Date = new Date()
): Date | null {
	const { frequency, startDate, endDate, reminderTimes } = routine;

	// If routine has ended, no next dose
	if (endDate && endDate < fromDate) {
		return null;
	}

	// If routine hasn't started yet, use start date
	const baseDate = fromDate < startDate ? startDate : fromDate;

	// Get today's reminder times
	const todayTimes = reminderTimes.map((time) => {
		const [hours, minutes] = time.split(':').map(Number);
		const date = new Date(baseDate);
		date.setHours(hours, minutes, 0, 0);
		return date;
	});

	// Find next time today that hasn't passed
	const nextTimeToday = todayTimes.find((time) => time > fromDate);
	if (nextTimeToday) {
		return nextTimeToday;
	}

	// No more times today, calculate next day based on frequency
	const tomorrow = new Date(baseDate);
	tomorrow.setDate(tomorrow.getDate() + 1);
	tomorrow.setHours(0, 0, 0, 0);

	switch (frequency.type) {
		case FrequencyType.Daily: {
			// Next dose is tomorrow at first reminder time
			const [hours, minutes] = reminderTimes[0].split(':').map(Number);
			tomorrow.setHours(hours, minutes, 0, 0);
			return tomorrow;
		}

		case FrequencyType.Weekly: {
			// Find next day of week
			if (!frequency.daysOfWeek || frequency.daysOfWeek.length === 0) {
				return null;
			}

			const sortedDays = [...frequency.daysOfWeek].sort((a, b) => a - b);
			const currentDay = tomorrow.getDay();

			// Find next day in the week
			let nextDay = sortedDays.find((day) => day > currentDay);

			// If no day found this week, use first day of next week
			if (nextDay === undefined) {
				nextDay = sortedDays[0];
				const daysToAdd = (7 - currentDay + nextDay) % 7;
				tomorrow.setDate(tomorrow.getDate() + daysToAdd);
			} else {
				tomorrow.setDate(tomorrow.getDate() + (nextDay - currentDay));
			}

			const [hours, minutes] = reminderTimes[0].split(':').map(Number);
			tomorrow.setHours(hours, minutes, 0, 0);
			return tomorrow;
		}

		case FrequencyType.Interval: {
			// Every N days
			const intervalDays = frequency.value || 1;
			const daysSinceStart = Math.floor(
				(baseDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)
			);
			const daysUntilNext = intervalDays - (daysSinceStart % intervalDays);

			const nextDate = new Date(baseDate);
			nextDate.setDate(nextDate.getDate() + daysUntilNext);
			const [hours, minutes] = reminderTimes[0].split(':').map(Number);
			nextDate.setHours(hours, minutes, 0, 0);
			return nextDate;
		}

		case FrequencyType.AsNeeded:
			// No scheduled next dose for as-needed medications
			return null;

		default:
			return null;
	}
}

/**
 * Get all scheduled doses for a health routine for a specific date
 */
export function getScheduledDosesForDate(routine: HealthRoutine, date: Date): Date[] {
	const { frequency, startDate, endDate, reminderTimes } = routine;

	// Check if routine is active on this date
	if (date < startDate || (endDate && date > endDate)) {
		return [];
	}

	// Check if this date matches the frequency pattern
	const dayOfWeek = date.getDay();
	const daysSinceStart = Math.floor(
		(date.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)
	);

	let isScheduledDay = false;

	switch (frequency.type) {
		case FrequencyType.Daily:
			isScheduledDay = true;
			break;

		case FrequencyType.Weekly:
			isScheduledDay = frequency.daysOfWeek?.includes(dayOfWeek) || false;
			break;

		case FrequencyType.Interval:
			isScheduledDay = daysSinceStart % (frequency.value || 1) === 0;
			break;

		case FrequencyType.AsNeeded:
			isScheduledDay = false;
			break;
	}

	if (!isScheduledDay) {
		return [];
	}

	// Return all reminder times for this date
	return reminderTimes.map((time) => {
		const [hours, minutes] = time.split(':').map(Number);
		const doseTime = new Date(date);
		doseTime.setHours(hours, minutes, 0, 0);
		return doseTime;
	});
}

/**
 * Calculate priority for a health reminder based on time until due
 */
export function calculateHealthPriority(dueTime: Date, now: Date = new Date()): ReminderPriority {
	const minutesUntil = Math.floor((dueTime.getTime() - now.getTime()) / (1000 * 60));

	if (minutesUntil < 0) {
		// Overdue
		return ReminderPriority.Urgent;
	} else if (minutesUntil <= 30) {
		// Due within 30 minutes
		return ReminderPriority.High;
	} else if (minutesUntil <= 120) {
		// Due within 2 hours
		return ReminderPriority.Medium;
	} else {
		return ReminderPriority.Low;
	}
}

/**
 * Generate reminder instances for upcoming doses
 */
export function generateHealthReminders(
	routine: HealthRoutine,
	today: Date = new Date(),
	daysAhead: number = 7
): ReminderInstance[] {
	const reminders: ReminderInstance[] = [];

	// Get all scheduled doses for the next N days
	for (let i = 0; i < daysAhead; i++) {
		const checkDate = new Date(today);
		checkDate.setDate(checkDate.getDate() + i);
		checkDate.setHours(0, 0, 0, 0);

		const doses = getScheduledDosesForDate(routine, checkDate);

		for (const doseTime of doses) {
			// Only include future reminders
			if (doseTime >= today) {
				const priority = calculateHealthPriority(doseTime, today);

				reminders.push({
					id: `${routine.id}-${doseTime.getTime()}`,
					sourceId: routine.id,
					sourceType: ReminderSourceType.Health,
					title: routine.name,
					description: routine.dosage
						? `Take ${routine.dosage}`
						: `${routine.type} reminder`,
					dueDate: doseTime,
					priority,
					status: ReminderStatus.Pending,
					metadata: {
						healthType: routine.type,
						dosage: routine.dosage
					},
					createdAt: today,
					updatedAt: today
				});
			}
		}
	}

	return reminders.sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime());
}

/**
 * Get upcoming health reminders from multiple routines
 */
export function getUpcomingHealthReminders(
	routines: HealthRoutine[],
	today: Date = new Date(),
	daysAhead: number = 7
): ReminderInstance[] {
	const allReminders = routines.flatMap((routine) =>
		generateHealthReminders(routine, today, daysAhead)
	);

	return allReminders.sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime());
}

/**
 * Check if a dose has been logged
 */
export function isDoseLogged(
	routine: HealthRoutine,
	doseTime: Date,
	doseLogs: DoseLog[]
): DoseLog | undefined {
	return doseLogs.find(
		(log) =>
			log.routineId === routine.id &&
			log.scheduledTime.getTime() === doseTime.getTime()
	);
}

/**
 * Get adherence rate for a health routine (percentage of doses taken)
 */
export function getAdherenceRate(
	routine: HealthRoutine,
	doseLogs: DoseLog[],
	fromDate: Date,
	toDate: Date = new Date()
): number {
	const routineLogs = doseLogs.filter((log) => log.routineId === routine.id);

	// Count scheduled doses in the date range
	let scheduledCount = 0;
	const currentDate = new Date(fromDate);

	while (currentDate <= toDate) {
		const doses = getScheduledDosesForDate(routine, currentDate);
		scheduledCount += doses.filter((dose) => dose <= toDate).length;
		currentDate.setDate(currentDate.getDate() + 1);
	}

	if (scheduledCount === 0) {
		return 0;
	}

	// Count taken doses
	const takenCount = routineLogs.filter(
		(log) =>
			!log.skipped &&
			log.scheduledTime >= fromDate &&
			log.scheduledTime <= toDate
	).length;

	return Math.round((takenCount / scheduledCount) * 100);
}

/**
 * Format time as HH:MM (24-hour) or h:MM AM/PM (12-hour)
 */
export function formatTime(date: Date, format24Hour: boolean = false): string {
	const hours = date.getHours();
	const minutes = date.getMinutes();

	if (format24Hour) {
		return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
	} else {
		const period = hours >= 12 ? 'PM' : 'AM';
		const displayHours = hours % 12 || 12;
		return `${displayHours}:${minutes.toString().padStart(2, '0')} ${period}`;
	}
}

/**
 * Get relative time description for a health reminder
 */
export function formatHealthReminderTime(dueTime: Date, now: Date = new Date()): string {
	const minutesUntil = Math.floor((dueTime.getTime() - now.getTime()) / (1000 * 60));

	if (minutesUntil < 0) {
		const minutesOverdue = Math.abs(minutesUntil);
		if (minutesOverdue < 60) {
			return `${minutesOverdue} min overdue`;
		} else {
			const hoursOverdue = Math.floor(minutesOverdue / 60);
			return `${hoursOverdue}h overdue`;
		}
	} else if (minutesUntil === 0) {
		return 'now';
	} else if (minutesUntil < 60) {
		return `in ${minutesUntil} min`;
	} else if (minutesUntil < 1440) {
		// Less than 24 hours
		const hours = Math.floor(minutesUntil / 60);
		const mins = minutesUntil % 60;
		if (mins === 0) {
			return `in ${hours}h`;
		}
		return `in ${hours}h ${mins}m`;
	} else {
		const days = Math.floor(minutesUntil / 1440);
		return `in ${days} day${days !== 1 ? 's' : ''}`;
	}
}
