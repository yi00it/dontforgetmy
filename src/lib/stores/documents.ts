/**
 * Documents Store
 * Svelte store for managing document reminders state
 */

import { writable, derived, get } from 'svelte/store';
import type { DocumentReminder, DocumentReminderInput, DocumentFilter, DocumentSort } from '$lib/types';
import { DocumentStatus } from '$lib/types';
import {
	getAllDocuments,
	createDocument,
	updateDocument,
	deleteDocument,
	getDocumentsSorted,
	calculateDocumentStatus
} from '$lib/db';

/**
 * Loading state
 */
export const documentsLoading = writable(false);

/**
 * Error state
 */
export const documentsError = writable<string | null>(null);

/**
 * Main documents store
 */
export const documents = writable<DocumentReminder[]>([]);

/**
 * Current filter settings
 */
export const documentFilter = writable<DocumentFilter>({});

/**
 * Current sort settings
 */
export const documentSort = writable<DocumentSort>({
	field: 'expiryDate',
	direction: 'asc'
});

/**
 * Filtered and sorted documents
 */
export const filteredDocuments = derived(
	[documents, documentFilter, documentSort],
	([$documents, $filter, $sort]) => {
		let filtered = [...$documents];

		// Apply filters
		if ($filter.type) {
			filtered = filtered.filter((doc) => doc.type === $filter.type);
		}

		if ($filter.status) {
			const today = new Date();
			filtered = filtered.filter((doc) => {
				const status = calculateDocumentStatus(doc.expiryDate, today);
				return status === $filter.status;
			});
		}

		if ($filter.searchTerm) {
			const searchLower = $filter.searchTerm.toLowerCase();
			filtered = filtered.filter(
				(doc) =>
					doc.name.toLowerCase().includes(searchLower) ||
					doc.notes?.toLowerCase().includes(searchLower)
			);
		}

		// Apply sort
		filtered.sort((a, b) => {
			let aVal, bVal;

			switch ($sort.field) {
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

			if (aVal < bVal) return $sort.direction === 'asc' ? -1 : 1;
			if (aVal > bVal) return $sort.direction === 'asc' ? 1 : -1;
			return 0;
		});

		return filtered;
	}
);

/**
 * Documents grouped by status
 */
export const documentsByStatus = derived(documents, ($documents) => {
	const today = new Date();
	const grouped: Record<DocumentStatus, DocumentReminder[]> = {
		ok: [],
		soon: [],
		urgent: [],
		expired: []
	};

	for (const doc of $documents) {
		const status = calculateDocumentStatus(doc.expiryDate, today);
		grouped[status].push(doc);
	}

	return grouped;
});

/**
 * Count of documents by status
 */
export const documentStatusCounts = derived(documentsByStatus, ($grouped) => {
	return {
		ok: $grouped.ok.length,
		soon: $grouped.soon.length,
		urgent: $grouped.urgent.length,
		expired: $grouped.expired.length,
		total: Object.values($grouped).reduce((sum, docs) => sum + docs.length, 0)
	};
});

/**
 * Load all documents from database
 */
export async function loadDocuments(): Promise<void> {
	try {
		documentsLoading.set(true);
		documentsError.set(null);

		const docs = await getAllDocuments();
		documents.set(docs);
	} catch (error) {
		const errorMessage = error instanceof Error ? error.message : 'Failed to load documents';
		documentsError.set(errorMessage);
		console.error('Error loading documents:', error);
	} finally {
		documentsLoading.set(false);
	}
}

/**
 * Add a new document
 */
export async function addDocument(input: DocumentReminderInput): Promise<DocumentReminder | null> {
	try {
		documentsError.set(null);

		const newDocument = await createDocument(input);

		// Add to store
		documents.update((docs) => [...docs, newDocument]);

		return newDocument;
	} catch (error) {
		const errorMessage = error instanceof Error ? error.message : 'Failed to add document';
		documentsError.set(errorMessage);
		console.error('Error adding document:', error);
		return null;
	}
}

/**
 * Update an existing document
 */
export async function editDocument(
	id: string,
	updates: Partial<DocumentReminderInput>
): Promise<boolean> {
	try {
		documentsError.set(null);

		const updatedDocument = await updateDocument(id, updates);
		if (!updatedDocument) {
			throw new Error('Document not found');
		}

		// Update in store
		documents.update((docs) => docs.map((doc) => (doc.id === id ? updatedDocument : doc)));

		return true;
	} catch (error) {
		const errorMessage = error instanceof Error ? error.message : 'Failed to update document';
		documentsError.set(errorMessage);
		console.error('Error updating document:', error);
		return false;
	}
}

/**
 * Delete a document
 */
export async function removeDocument(id: string): Promise<boolean> {
	try {
		documentsError.set(null);

		await deleteDocument(id);

		// Remove from store
		documents.update((docs) => docs.filter((doc) => doc.id !== id));

		return true;
	} catch (error) {
		const errorMessage = error instanceof Error ? error.message : 'Failed to delete document';
		documentsError.set(errorMessage);
		console.error('Error deleting document:', error);
		return false;
	}
}

/**
 * Set filter
 */
export function setFilter(filter: Partial<DocumentFilter>): void {
	documentFilter.update((current) => ({ ...current, ...filter }));
}

/**
 * Clear filter
 */
export function clearFilter(): void {
	documentFilter.set({});
}

/**
 * Set sort
 */
export function setSort(sort: DocumentSort): void {
	documentSort.set(sort);
}

/**
 * Clear error
 */
export function clearError(): void {
	documentsError.set(null);
}
