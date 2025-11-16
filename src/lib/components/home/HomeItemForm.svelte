<script lang="ts">
	/**
	 * HomeItemForm Component
	 * Form for creating and editing home inventory items
	 */

	import type { HomeItem, HomeItemInput } from '$lib/types/home';
	import { HomeCategory } from '$lib/types/home';
	import Input from '$lib/components/ui/Input.svelte';
	import Select from '$lib/components/ui/Select.svelte';
	import Button from '$lib/components/ui/Button.svelte';

	export let item: HomeItem | null = null;
	export let onSubmit: (data: HomeItemInput) => void;
	export let onCancel: () => void;
	export let loading = false;

	// Form state
	let name = item?.name || '';
	let category = item?.category || HomeCategory.Other;
	let quantity = item?.quantity ?? 1;
	let unit = item?.unit || '';
	let lowStockThreshold = item?.lowStockThreshold ?? 2;
	let expiryDate = item?.expiryDate ? formatDateForInput(item.expiryDate) : '';
	let location = item?.location || '';
	let notes = item?.notes || '';

	// Validation
	let errors: Record<string, string> = {};

	// Category options
	const categoryOptions = Object.values(HomeCategory).map((value) => ({
		value,
		label: value.charAt(0).toUpperCase() + value.slice(1)
	}));

	// Common unit options
	const commonUnits = [
		'',
		'pieces',
		'kg',
		'g',
		'liters',
		'ml',
		'cans',
		'bottles',
		'boxes',
		'rolls',
		'packs'
	];

	function formatDateForInput(date: Date): string {
		return date.toISOString().split('T')[0];
	}

	function validate(): boolean {
		errors = {};

		if (!name.trim()) {
			errors.name = 'Name is required';
		}

		if (quantity < 0) {
			errors.quantity = 'Quantity cannot be negative';
		}

		if (lowStockThreshold < 0) {
			errors.lowStockThreshold = 'Threshold cannot be negative';
		}

		return Object.keys(errors).length === 0;
	}

	function handleSubmit(e: Event) {
		e.preventDefault();

		if (!validate()) {
			return;
		}

		const data: HomeItemInput = {
			name: name.trim(),
			category,
			quantity,
			unit: unit.trim() || undefined,
			lowStockThreshold,
			expiryDate: expiryDate ? new Date(expiryDate) : undefined,
			location: location.trim() || undefined,
			notes: notes.trim() || undefined
		};

		onSubmit(data);
	}
</script>

<form class="item-form" on:submit={handleSubmit}>
	<div class="item-form__section">
		<label for="name" class="item-form__label">Name *</label>
		<Input
			id="name"
			bind:value={name}
			placeholder="e.g., Milk, Paper Towels, Dish Soap"
			error={errors.name}
			disabled={loading}
		/>
	</div>

	<div class="item-form__row">
		<div class="item-form__section">
			<label for="category" class="item-form__label">Category</label>
			<Select id="category" bind:value={category} options={categoryOptions} disabled={loading} />
		</div>

		<div class="item-form__section">
			<label for="location" class="item-form__label">Location</label>
			<Input
				id="location"
				bind:value={location}
				placeholder="e.g., Pantry, Fridge, Bathroom Cabinet"
				disabled={loading}
			/>
		</div>
	</div>

	<div class="item-form__row">
		<div class="item-form__section">
			<label for="quantity" class="item-form__label">Quantity *</label>
			<Input
				id="quantity"
				type="number"
				bind:value={quantity}
				min="0"
				step="0.1"
				error={errors.quantity}
				disabled={loading}
			/>
		</div>

		<div class="item-form__section">
			<label for="unit" class="item-form__label">Unit</label>
			<div class="item-form__unit-input">
				<input
					id="unit"
					class="item-form__unit-field"
					bind:value={unit}
					placeholder="e.g., liters, kg, pieces"
					list="unit-suggestions"
					disabled={loading}
				/>
				<datalist id="unit-suggestions">
					{#each commonUnits as unitOption}
						<option value={unitOption} />
					{/each}
				</datalist>
			</div>
		</div>
	</div>

	<div class="item-form__row">
		<div class="item-form__section">
			<label for="lowStockThreshold" class="item-form__label">Low Stock Alert</label>
			<Input
				id="lowStockThreshold"
				type="number"
				bind:value={lowStockThreshold}
				min="0"
				step="0.1"
				error={errors.lowStockThreshold}
				disabled={loading}
			/>
			<p class="item-form__hint">Alert when stock falls to or below this amount</p>
		</div>

		<div class="item-form__section">
			<label for="expiryDate" class="item-form__label">Expiry Date</label>
			<Input id="expiryDate" type="date" bind:value={expiryDate} disabled={loading} />
		</div>
	</div>

	<div class="item-form__section">
		<label for="notes" class="item-form__label">Notes</label>
		<textarea
			id="notes"
			class="item-form__textarea"
			bind:value={notes}
			placeholder="Additional notes or details..."
			rows="3"
			disabled={loading}
		></textarea>
	</div>

	<div class="item-form__actions">
		<Button type="button" variant="secondary" on:click={onCancel} disabled={loading}>
			Cancel
		</Button>
		<Button type="submit" variant="primary" disabled={loading}>
			{loading ? 'Saving...' : item ? 'Update Item' : 'Add Item'}
		</Button>
	</div>
</form>

<style>
	.item-form {
		display: flex;
		flex-direction: column;
		gap: var(--spacing-5);
	}

	.item-form__section {
		display: flex;
		flex-direction: column;
		gap: var(--spacing-2);
	}

	.item-form__row {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: var(--spacing-4);
	}

	.item-form__label {
		font-size: var(--font-sm);
		font-weight: 600;
		color: var(--color-gray-700);
	}

	.item-form__unit-input {
		position: relative;
	}

	.item-form__unit-field {
		width: 100%;
		padding: var(--spacing-2) var(--spacing-3);
		border: 1px solid var(--color-gray-300);
		border-radius: 4px;
		font-family: inherit;
		font-size: var(--font-base);
		color: var(--color-gray-900);
		transition:
			border-color 0.2s,
			box-shadow 0.2s;
	}

	.item-form__unit-field:focus {
		outline: none;
		border-color: var(--color-primary);
		box-shadow: 0 0 0 3px var(--color-primary-light);
	}

	.item-form__unit-field:disabled {
		background-color: var(--color-gray-100);
		cursor: not-allowed;
	}

	.item-form__unit-field::placeholder {
		color: var(--color-gray-500);
	}

	.item-form__hint {
		font-size: var(--font-xs);
		color: var(--color-gray-600);
		margin: 0;
		font-style: italic;
	}

	.item-form__textarea {
		width: 100%;
		padding: var(--spacing-2) var(--spacing-3);
		border: 1px solid var(--color-gray-300);
		border-radius: 4px;
		font-family: inherit;
		font-size: var(--font-base);
		color: var(--color-gray-900);
		resize: vertical;
		min-height: 80px;
		transition:
			border-color 0.2s,
			box-shadow 0.2s;
	}

	.item-form__textarea:focus {
		outline: none;
		border-color: var(--color-primary);
		box-shadow: 0 0 0 3px var(--color-primary-light);
	}

	.item-form__textarea:disabled {
		background-color: var(--color-gray-100);
		cursor: not-allowed;
	}

	.item-form__textarea::placeholder {
		color: var(--color-gray-500);
	}

	.item-form__actions {
		display: flex;
		justify-content: flex-end;
		gap: var(--spacing-3);
		padding-top: var(--spacing-4);
		border-top: 1px solid var(--color-gray-200);
	}

	@media (max-width: 768px) {
		.item-form__row {
			grid-template-columns: 1fr;
		}
	}
</style>
