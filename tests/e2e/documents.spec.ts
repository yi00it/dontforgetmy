/**
 * E2E Tests for Documents Module
 * Tests the complete user flow for managing document reminders
 */

import { test, expect } from '@playwright/test';

test.describe('Documents Module', () => {
	test.beforeEach(async ({ page }) => {
		// Start on the home page
		await page.goto('/');
	});

	test('should display empty state on first visit', async ({ page }) => {
		// Navigate to documents page
		await page.click('a[href="/documents"]');
		await expect(page).toHaveURL('/documents');

		// Should show empty state
		await expect(page.locator('text=No documents yet')).toBeVisible();
		await expect(
			page.locator('text=Add your first document to start tracking expiry dates')
		).toBeVisible();
	});

	test('should add a new document', async ({ page }) => {
		// Navigate to documents page
		await page.click('a[href="/documents"]');

		// Click "Add Your First Document" button
		await page.click('button:has-text("Add Your First Document")');

		// Modal should open
		await expect(page.locator('text=Add Document')).toBeVisible();

		// Fill in the form
		await page.getByLabel('Document Name').fill('Test Passport');
		await page.getByLabel('Document Type').selectOption('passport');

		// Set dates (30 days from now for expiry)
		const today = new Date();
		const issuedDate = new Date(today.getFullYear() - 1, today.getMonth(), today.getDate());
		const expiryDate = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 30);

		await page.getByLabel('Issued Date').fill(issuedDate.toISOString().split('T')[0]);
		await page.getByLabel('Expiry Date').fill(expiryDate.toISOString().split('T')[0]);

		// Add notes
		await page.getByLabel('Notes').fill('This is a test passport document');

		// Submit the form
		await page.click('button[type="submit"]:has-text("Add Document")');

		// Should show success toast
		await expect(page.locator('text=Document added successfully')).toBeVisible();

		// Document should appear in the list
		await expect(page.locator('text=Test Passport')).toBeVisible();
		await expect(page.locator('text=Passport')).toBeVisible();
	});

	test('should edit an existing document', async ({ page }) => {
		// First, add a document
		await page.click('a[href="/documents"]');
		await page.click('button:has-text("Add Document")');

		await page.getByLabel('Document Name').fill('Original Name');
		await page.getByLabel('Document Type').selectOption('id');

		const expiryDate = new Date();
		expiryDate.setDate(expiryDate.getDate() + 60);
		await page.getByLabel('Expiry Date').fill(expiryDate.toISOString().split('T')[0]);

		await page.click('button[type="submit"]:has-text("Add Document")');
		await expect(page.locator('text=Document added successfully')).toBeVisible();

		// Now edit it
		await page.click('button[aria-label="Edit"]').first();

		// Modal should open with "Edit Document" title
		await expect(page.locator('text=Edit Document')).toBeVisible();

		// Change the name
		await page.getByLabel('Document Name').fill('Updated Name');

		// Submit
		await page.click('button[type="submit"]:has-text("Update Document")');

		// Should show success toast
		await expect(page.locator('text=Document updated successfully')).toBeVisible();

		// Updated name should appear
		await expect(page.locator('text=Updated Name')).toBeVisible();
		await expect(page.locator('text=Original Name')).not.toBeVisible();
	});

	test('should delete a document', async ({ page }) => {
		// First, add a document
		await page.click('a[href="/documents"]');
		await page.click('button:has-text("Add Document")');

		await page.getByLabel('Document Name').fill('Document to Delete');
		await page.getByLabel('Document Type').selectOption('visa');

		const expiryDate = new Date();
		expiryDate.setDate(expiryDate.getDate() + 45);
		await page.getByLabel('Expiry Date').fill(expiryDate.toISOString().split('T')[0]);

		await page.click('button[type="submit"]:has-text("Add Document")');
		await expect(page.locator('text=Document added successfully')).toBeVisible();

		// Click delete button
		await page.click('button[aria-label="Delete"]').first();

		// Confirmation modal should appear
		await expect(page.locator('text=Delete Document')).toBeVisible();
		await expect(page.locator('text=Are you sure you want to delete')).toBeVisible();

		// Confirm deletion
		await page.click('button:has-text("Delete")');

		// Should show success toast
		await expect(page.locator('text=Document deleted successfully')).toBeVisible();

		// Document should be removed from list
		await expect(page.locator('text=Document to Delete')).not.toBeVisible();
	});

	test('should filter documents by type', async ({ page }) => {
		// Add multiple documents with different types
		await page.click('a[href="/documents"]');

		// Add passport
		await page.click('button:has-text("Add Document")');
		await page.getByLabel('Document Name').fill('My Passport');
		await page.getByLabel('Document Type').selectOption('passport');
		const expiryDate1 = new Date();
		expiryDate1.setDate(expiryDate1.getDate() + 30);
		await page.getByLabel('Expiry Date').fill(expiryDate1.toISOString().split('T')[0]);
		await page.click('button[type="submit"]:has-text("Add Document")');
		await page.waitForTimeout(500);

		// Add ID card
		await page.click('button:has-text("Add Document")');
		await page.getByLabel('Document Name').fill('My ID Card');
		await page.getByLabel('Document Type').selectOption('id');
		const expiryDate2 = new Date();
		expiryDate2.setDate(expiryDate2.getDate() + 60);
		await page.getByLabel('Expiry Date').fill(expiryDate2.toISOString().split('T')[0]);
		await page.click('button[type="submit"]:has-text("Add Document")');
		await page.waitForTimeout(500);

		// Both should be visible
		await expect(page.locator('text=My Passport')).toBeVisible();
		await expect(page.locator('text=My ID Card')).toBeVisible();

		// Filter by Passport type
		await page.selectOption('select:near(:text("Filter by type"))', 'passport');

		// Only passport should be visible
		await expect(page.locator('text=My Passport')).toBeVisible();
		await expect(page.locator('text=My ID Card')).not.toBeVisible();

		// Clear filters
		await page.click('button:has-text("Clear Filters")');

		// Both should be visible again
		await expect(page.locator('text=My Passport')).toBeVisible();
		await expect(page.locator('text=My ID Card')).toBeVisible();
	});

	test('should search documents by name', async ({ page }) => {
		// Add documents
		await page.click('a[href="/documents"]');

		await page.click('button:has-text("Add Document")');
		await page.getByLabel('Document Name').fill('Unique Passport Name');
		await page.getByLabel('Document Type').selectOption('passport');
		const expiryDate = new Date();
		expiryDate.setDate(expiryDate.getDate() + 30);
		await page.getByLabel('Expiry Date').fill(expiryDate.toISOString().split('T')[0]);
		await page.click('button[type="submit"]:has-text("Add Document")');
		await page.waitForTimeout(500);

		await page.click('button:has-text("Add Document")');
		await page.getByLabel('Document Name').fill('Different Document');
		await page.getByLabel('Document Type').selectOption('id');
		const expiryDate2 = new Date();
		expiryDate2.setDate(expiryDate2.getDate() + 60);
		await page.getByLabel('Expiry Date').fill(expiryDate2.toISOString().split('T')[0]);
		await page.click('button[type="submit"]:has-text("Add Document")');
		await page.waitForTimeout(500);

		// Search for "Unique"
		await page.fill('input[placeholder*="Search"]', 'Unique');

		// Only matching document should be visible
		await expect(page.locator('text=Unique Passport Name')).toBeVisible();
		await expect(page.locator('text=Different Document')).not.toBeVisible();
	});

	test('should sort documents', async ({ page }) => {
		// Add multiple documents
		await page.click('a[href="/documents"]');

		await page.click('button:has-text("Add Document")');
		await page.getByLabel('Document Name').fill('Zebra Document');
		await page.getByLabel('Document Type').selectOption('passport');
		const expiryDate1 = new Date();
		expiryDate1.setDate(expiryDate1.getDate() + 30);
		await page.getByLabel('Expiry Date').fill(expiryDate1.toISOString().split('T')[0]);
		await page.click('button[type="submit"]:has-text("Add Document")');
		await page.waitForTimeout(500);

		await page.click('button:has-text("Add Document")');
		await page.getByLabel('Document Name').fill('Apple Document');
		await page.getByLabel('Document Type').selectOption('id');
		const expiryDate2 = new Date();
		expiryDate2.setDate(expiryDate2.getDate() + 60);
		await page.getByLabel('Expiry Date').fill(expiryDate2.toISOString().split('T')[0]);
		await page.click('button[type="submit"]:has-text("Add Document")');
		await page.waitForTimeout(500);

		// Sort by Name (A-Z)
		await page.selectOption('select:near(:text("Sort by"))', 'name-asc');

		// Get all document names in order
		const documentNames = await page.locator('.document-card h3').allTextContents();

		// Apple should come before Zebra
		expect(documentNames.indexOf('Apple Document')).toBeLessThan(
			documentNames.indexOf('Zebra Document')
		);
	});

	test('should show documents on dashboard', async ({ page }) => {
		// Add a document that expires soon
		await page.click('a[href="/documents"]');
		await page.click('button:has-text("Add Document")');

		await page.getByLabel('Document Name').fill('Dashboard Test Document');
		await page.getByLabel('Document Type').selectOption('passport');

		// Set expiry to 5 days from now (should show in "This Week")
		const expiryDate = new Date();
		expiryDate.setDate(expiryDate.getDate() + 5);
		await page.getByLabel('Expiry Date').fill(expiryDate.toISOString().split('T')[0]);

		await page.click('button[type="submit"]:has-text("Add Document")');
		await page.waitForTimeout(500);

		// Navigate to dashboard
		await page.click('a[href="/"]');
		await expect(page).toHaveURL('/');

		// Should show summary cards with counts
		await expect(page.locator('text=Total Documents')).toBeVisible();
		await expect(page.locator('.summary-card__value:has-text("1")')).toBeVisible();

		// Should show reminder in "This Week" section
		await expect(page.locator('text=This Week')).toBeVisible();
		await expect(page.locator('text=Dashboard Test Document')).toBeVisible();
	});

	test('should show empty dashboard when no documents', async ({ page }) => {
		// Dashboard should show empty state
		await expect(page.locator('text=No documents yet')).toBeVisible();
		await expect(
			page.locator('text=Add your first document to start tracking important expiry dates')
		).toBeVisible();

		// Should have a button to add first document
		await expect(page.locator('button:has-text("Add Your First Document")')).toBeVisible();
	});

	test('should navigate between dashboard and documents', async ({ page }) => {
		// Should start on dashboard
		await expect(page).toHaveURL('/');

		// Click on documents nav link
		await page.click('a[href="/documents"]');
		await expect(page).toHaveURL('/documents');

		// Active state should be highlighted
		await expect(page.locator('a[href="/documents"][aria-current="page"]')).toBeVisible();

		// Navigate back to dashboard
		await page.click('a[href="/"]');
		await expect(page).toHaveURL('/');

		// Dashboard should be highlighted
		await expect(page.locator('a[href="/"][aria-current="page"]')).toBeVisible();
	});

	test('should validate required fields', async ({ page }) => {
		await page.click('a[href="/documents"]');
		await page.click('button:has-text("Add Document")');

		// Try to submit without filling required fields
		await page.click('button[type="submit"]:has-text("Add Document")');

		// Should show validation errors
		await expect(page.locator('text=Name is required')).toBeVisible();
		await expect(page.locator('text=Expiry date is required')).toBeVisible();
	});

	test('should cancel document creation', async ({ page }) => {
		await page.click('a[href="/documents"]');
		await page.click('button:has-text("Add Document")');

		// Fill in some data
		await page.getByLabel('Document Name').fill('Cancelled Document');

		// Click cancel
		await page.click('button:has-text("Cancel")');

		// Modal should close
		await expect(page.locator('text=Add Document')).not.toBeVisible();

		// Document should not be in the list
		await expect(page.locator('text=Cancelled Document')).not.toBeVisible();
	});

	test('should cancel document deletion', async ({ page }) => {
		// Add a document
		await page.click('a[href="/documents"]');
		await page.click('button:has-text("Add Document")');

		await page.getByLabel('Document Name').fill('Safe Document');
		await page.getByLabel('Document Type').selectOption('passport');
		const expiryDate = new Date();
		expiryDate.setDate(expiryDate.getDate() + 30);
		await page.getByLabel('Expiry Date').fill(expiryDate.toISOString().split('T')[0]);
		await page.click('button[type="submit"]:has-text("Add Document")');
		await page.waitForTimeout(500);

		// Click delete
		await page.click('button[aria-label="Delete"]').first();

		// Confirmation modal should appear
		await expect(page.locator('text=Delete Document')).toBeVisible();

		// Click cancel
		await page.click('button:has-text("Cancel")');

		// Modal should close and document should still exist
		await expect(page.locator('text=Delete Document')).not.toBeVisible();
		await expect(page.locator('text=Safe Document')).toBeVisible();
	});
});
