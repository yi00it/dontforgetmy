<script lang="ts">
	/**
	 * DocumentForm Component
	 * Form for creating and editing document reminders
	 */

	import type { DocumentReminder, DocumentReminderInput } from '$lib/types';
	import { DocumentType } from '$lib/types';
	import Input from '$lib/components/ui/Input.svelte';
	import Select from '$lib/components/ui/Select.svelte';
	import Button from '$lib/components/ui/Button.svelte';

	export let document: DocumentReminder | null = null;
	export let onSubmit: (data: DocumentReminderInput) => void | Promise<void>;
	export let onCancel: (() => void) | undefined = undefined;
	export let loading = false;

	// Form state
	let name = document?.name || '';
	let type = document?.type || DocumentType.Passport;
	let issuedDate = document?.issuedDate
		? document.issuedDate.toISOString().split('T')[0]
		: '';
	let expiryDate = document?.expiryDate
		? document.expiryDate.toISOString().split('T')[0]
		: '';
	let notes = document?.notes || '';
	let reminderOffsets = document?.reminderOffsets.join(', ') || '30, 7, 1';

	// Validation errors
	let errors: Record<string, string> = {};

	// Document type options
	const documentTypeOptions = Object.values(DocumentType).map((value) => ({
		value,
		label: value
			.split('_')
			.map((word) => word.charAt(0).toUpperCase() + word.slice(1))
			.join(' ')
	}));

	function validateForm(): boolean {
		errors = {};

		if (!name.trim()) {
			errors.name = 'Name is required';
		}

		if (!expiryDate) {
			errors.expiryDate = 'Expiry date is required';
		}

		// Validate reminder offsets
		if (reminderOffsets.trim()) {
			const offsets = reminderOffsets.split(',').map((s) => s.trim());
			const valid = offsets.every((offset) => {
				const num = parseInt(offset, 10);
				return !isNaN(num) && num >= 0;
			});

			if (!valid) {
				errors.reminderOffsets = 'Reminder offsets must be valid numbers (e.g., 30, 7, 1)';
			}
		}

		return Object.keys(errors).length === 0;
	}

	async function handleSubmit() {
		if (!validateForm()) {
			return;
		}

		const data: DocumentReminderInput = {
			name: name.trim(),
			type,
			expiryDate: new Date(expiryDate),
			notes: notes.trim() || undefined,
			reminderOffsets: reminderOffsets
				.split(',')
				.map((s) => parseInt(s.trim(), 10))
				.filter((n) => !isNaN(n))
		};

		if (issuedDate) {
			data.issuedDate = new Date(issuedDate);
		}

		await onSubmit(data);
	}

	function handleCancel() {
		if (onCancel) {
			onCancel();
		}
	}

	// Clear error when field changes
	function clearError(field: string) {
		if (errors[field]) {
			const { [field]: _, ...rest } = errors;
			errors = rest;
		}
	}
</script>

<form class="document-form" on:submit|preventDefault={handleSubmit}>
	<div class="document-form__fields">
		<Input
			label="Document Name"
			placeholder="e.g., My Passport"
			bind:value={name}
			error={errors.name}
			required
			on:input={() => clearError('name')}
		/>

		<Select
			label="Document Type"
			options={documentTypeOptions}
			bind:value={type}
			required
		/>

		<div class="document-form__row">
			<Input
				label="Issued Date"
				type="date"
				bind:value={issuedDate}
				on:input={() => clearError('issuedDate')}
			/>

			<Input
				label="Expiry Date"
				type="date"
				bind:value={expiryDate}
				error={errors.expiryDate}
				required
				on:input={() => clearError('expiryDate')}
			/>
		</div>

		<Input
			label="Reminder Offsets (days before expiry)"
			placeholder="30, 7, 1"
			bind:value={reminderOffsets}
			error={errors.reminderOffsets}
			on:input={() => clearError('reminderOffsets')}
		/>
		<p class="document-form__hint">
			Enter comma-separated numbers for when you want to be reminded (e.g., 30, 7, 1 means 30
			days before, 7 days before, and 1 day before expiry)
		</p>

		<div class="document-form__textarea-group">
			<label for="notes" class="document-form__label">Notes</label>
			<textarea
				id="notes"
				class="document-form__textarea"
				placeholder="Additional notes about this document..."
				rows="4"
				bind:value={notes}
			></textarea>
		</div>
	</div>

	<div class="document-form__actions">
		{#if onCancel}
			<Button type="button" variant="secondary" on:click={handleCancel} disabled={loading}>
				Cancel
			</Button>
		{/if}
		<Button type="submit" variant="primary" disabled={loading}>
			{loading ? 'Saving...' : document ? 'Update Document' : 'Add Document'}
		</Button>
	</div>
</form>

<style>
	.document-form {
		display: flex;
		flex-direction: column;
		gap: var(--spacing-6);
	}

	.document-form__fields {
		display: flex;
		flex-direction: column;
		gap: var(--spacing-4);
	}

	.document-form__row {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: var(--spacing-4);
	}

	.document-form__hint {
		font-size: var(--font-xs);
		color: var(--color-gray-600);
		margin: calc(-1 * var(--spacing-3)) 0 0;
		line-height: 1.4;
	}

	.document-form__textarea-group {
		display: flex;
		flex-direction: column;
		gap: var(--spacing-2);
	}

	.document-form__label {
		font-size: var(--font-sm);
		font-weight: 600;
		color: var(--color-gray-700);
	}

	.document-form__textarea {
		width: 100%;
		padding: var(--spacing-3) var(--spacing-4);
		font-size: var(--font-base);
		font-family: inherit;
		border: 1px solid var(--color-gray-300);
		border-radius: 6px;
		background-color: white;
		color: var(--color-gray-900);
		resize: vertical;
		transition:
			border-color 0.2s,
			box-shadow 0.2s;
	}

	.document-form__textarea:hover {
		border-color: var(--color-gray-400);
	}

	.document-form__textarea:focus {
		outline: none;
		border-color: var(--color-primary);
		box-shadow: 0 0 0 3px rgb(59 130 246 / 0.1);
	}

	.document-form__actions {
		display: flex;
		gap: var(--spacing-3);
		justify-content: flex-end;
		padding-top: var(--spacing-4);
		border-top: 1px solid var(--color-gray-200);
	}

	@media (max-width: 640px) {
		.document-form__row {
			grid-template-columns: 1fr;
		}

		.document-form__actions {
			flex-direction: column-reverse;
		}
	}
</style>
