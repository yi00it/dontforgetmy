/**
 * Documents Database Operations
 * CRUD operations for document reminders
 */

import { db } from './schema';
import type {
	DocumentReminder,
	DocumentReminderInput,
	DocumentFilter,
	DocumentSort,
	DocumentStatus
} from '$lib/types';
import { DocumentType } from '$lib/types';

/**
 * Generate a unique ID
 */
function generateId(): string {
	return `doc_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

/**
 * Create a new document reminder
 */
export async function createDocument(input: DocumentReminderInput): Promise<DocumentReminder> {
	const now = new Date();
	const document: DocumentReminder = {
		id: generateId(),
		name: input.name,
		type: input.type,
		issuedDate: input.issuedDate,
		expiryDate: input.expiryDate,
		notes: input.notes,
		reminderOffsets: input.reminderOffsets || [30, 7, 1],
		createdAt: now,
		updatedAt: now
	};

	await db.documents.add(document);
	return document;
}

/**
 * Get a document by ID
 */
export async function getDocument(id: string): Promise<DocumentReminder | undefined> {
	return await db.documents.get(id);
}

/**
 * Get all documents
 */
export async function getAllDocuments(): Promise<DocumentReminder[]> {
	return await db.documents.toArray();
}

/**
 * Update a document
 */
export async function updateDocument(
	id: string,
	updates: Partial<DocumentReminderInput>
): Promise<DocumentReminder | undefined> {
	const document = await db.documents.get(id);
	if (!document) {
		throw new Error(`Document with id ${id} not found`);
	}

	await db.documents.update(id, {
		...updates,
		updatedAt: new Date()
	});

	return await db.documents.get(id);
}

/**
 * Delete a document
 */
export async function deleteDocument(id: string): Promise<void> {
	await db.documents.delete(id);
}

/**
 * Get documents with filtering
 */
export async function getDocumentsFiltered(filter: DocumentFilter): Promise<DocumentReminder[]> {
	let collection = db.documents.toCollection();

	// Apply type filter
	if (filter.type) {
		collection = db.documents.where('type').equals(filter.type);
	}

	let results = await collection.toArray();

	// Apply search term filter
	if (filter.searchTerm) {
		const searchLower = filter.searchTerm.toLowerCase();
		results = results.filter(
			(doc) =>
				doc.name.toLowerCase().includes(searchLower) ||
				doc.notes?.toLowerCase().includes(searchLower)
		);
	}

	// Apply status filter
	if (filter.status) {
		const now = new Date();
		results = results.filter((doc) => {
			const status = calculateDocumentStatus(doc.expiryDate, now);
			return status === filter.status;
		});
	}

	return results;
}

/**
 * Get documents sorted
 */
export async function getDocumentsSorted(
	sort: DocumentSort,
	filter?: DocumentFilter
): Promise<DocumentReminder[]> {
	let documents = filter ? await getDocumentsFiltered(filter) : await getAllDocuments();

	documents.sort((a, b) => {
		let aVal, bVal;

		switch (sort.field) {
			case 'name':
				aVal = a.name.toLowerCase();
				bVal = b.name.toLowerCase();
				break;
			case 'expiryDate':
				aVal = a.expiryDate.getTime();
				bVal = b.expiryDate.getTime();
				break;
			case 'createdAt':
				aVal = a.createdAt.getTime();
				bVal = b.createdAt.getTime();
				break;
		}

		if (aVal < bVal) return sort.direction === 'asc' ? -1 : 1;
		if (aVal > bVal) return sort.direction === 'asc' ? 1 : -1;
		return 0;
	});

	return documents;
}

/**
 * Calculate document status based on expiry date
 */
export function calculateDocumentStatus(expiryDate: Date, today: Date = new Date()): DocumentStatus {
	const daysUntilExpiry = Math.floor(
		(expiryDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
	);

	if (daysUntilExpiry < 0) {
		return 'expired' as DocumentStatus;
	} else if (daysUntilExpiry < 7) {
		return 'urgent' as DocumentStatus;
	} else if (daysUntilExpiry < 30) {
		return 'soon' as DocumentStatus;
	} else {
		return 'ok' as DocumentStatus;
	}
}

/**
 * Get documents by status
 */
export async function getDocumentsByStatus(status: DocumentStatus): Promise<DocumentReminder[]> {
	return await getDocumentsFiltered({ status });
}

/**
 * Get documents expiring within N days
 */
export async function getDocumentsExpiringWithin(days: number): Promise<DocumentReminder[]> {
	const futureDate = new Date();
	futureDate.setDate(futureDate.getDate() + days);

	const documents = await db.documents
		.where('expiryDate')
		.between(new Date(), futureDate, true, true)
		.toArray();

	return documents;
}

/**
 * Get count of documents by type
 */
export async function getDocumentCountByType(): Promise<Record<DocumentType, number>> {
	const documents = await getAllDocuments();
	const counts = {} as Record<DocumentType, number>;

	// Initialize counts
	Object.values(DocumentType).forEach((type) => {
		counts[type as DocumentType] = 0;
	});

	// Count documents
	documents.forEach((doc) => {
		counts[doc.type]++;
	});

	return counts;
}
