/**
 * Document Reminders Module
 * Types for tracking expiring documents like passports, IDs, insurance, etc.
 */

export enum DocumentType {
	Passport = 'passport',
	ID = 'id',
	DriversLicense = 'drivers_license',
	Insurance = 'insurance',
	Contract = 'contract',
	License = 'license',
	Membership = 'membership',
	Warranty = 'warranty',
	Other = 'other'
}

export enum DocumentStatus {
	OK = 'ok', // > 30 days until expiry
	Soon = 'soon', // 7-30 days until expiry
	Urgent = 'urgent', // < 7 days until expiry
	Expired = 'expired' // Past expiry date
}

export interface DocumentReminder {
	id: string;
	name: string;
	type: DocumentType;
	issuedDate?: Date;
	expiryDate: Date;
	notes?: string;
	reminderOffsets: number[]; // Days before expiry to remind (e.g., [30, 7, 1])
	createdAt: Date;
	updatedAt: Date;
}

export interface DocumentReminderInput {
	name: string;
	type: DocumentType;
	issuedDate?: Date;
	expiryDate: Date;
	notes?: string;
	reminderOffsets?: number[];
}

export interface DocumentFilter {
	type?: DocumentType;
	status?: DocumentStatus;
	searchTerm?: string;
}

export interface DocumentSort {
	field: 'name' | 'expiryDate' | 'createdAt';
	direction: 'asc' | 'desc';
}
