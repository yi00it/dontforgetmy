<script lang="ts">
	/**
	 * Select Component
	 * Reusable dropdown select input
	 */

	export let value: string | number = '';
	export let options: { value: string | number; label: string }[] = [];
	export let placeholder = 'Select an option';
	export let disabled = false;
	export let required = false;
	export let error = '';
	export let label = '';
	export let id = '';
	export let name = '';

	const selectId = id || `select-${Math.random().toString(36).substr(2, 9)}`;
</script>

<div class="select-group">
	{#if label}
		<label for={selectId} class="select-label">
			{label}
			{#if required}
				<span class="select-required">*</span>
			{/if}
		</label>
	{/if}

	<select
		{name}
		{disabled}
		{required}
		id={selectId}
		class="select {error ? 'select--error' : ''}"
		bind:value
		on:change
		on:blur
		on:focus
	>
		{#if placeholder}
			<option value="" disabled selected={!value}>{placeholder}</option>
		{/if}

		{#each options as option}
			<option value={option.value}>{option.label}</option>
		{/each}
	</select>

	{#if error}
		<span class="select-error-message">{error}</span>
	{/if}
</div>

<style>
	.select-group {
		display: flex;
		flex-direction: column;
		gap: var(--spacing-2);
	}

	.select-label {
		font-size: var(--font-sm);
		font-weight: 600;
		color: var(--color-gray-700);
	}

	.select-required {
		color: var(--color-error);
		margin-left: 2px;
	}

	.select {
		width: 100%;
		padding: var(--spacing-3) var(--spacing-4);
		font-size: var(--font-base);
		font-family: inherit;
		border: 1px solid var(--color-gray-300);
		border-radius: 6px;
		background-color: white;
		color: var(--color-gray-900);
		cursor: pointer;
		transition:
			border-color 0.2s,
			box-shadow 0.2s;
		background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' fill='none' viewBox='0 0 20 20'%3e%3cpath stroke='%236b7280' stroke-linecap='round' stroke-linejoin='round' stroke-width='1.5' d='M6 8l4 4 4-4'/%3e%3c/svg%3e");
		background-position: right var(--spacing-3) center;
		background-repeat: no-repeat;
		background-size: 1.5em 1.5em;
		padding-right: calc(var(--spacing-4) + 1.5em + var(--spacing-3));
		appearance: none;
	}

	.select:hover:not(:disabled) {
		border-color: var(--color-gray-400);
	}

	.select:focus {
		outline: none;
		border-color: var(--color-primary);
		box-shadow: 0 0 0 3px rgb(59 130 246 / 0.1);
	}

	.select:disabled {
		background-color: var(--color-gray-100);
		cursor: not-allowed;
		opacity: 0.6;
	}

	.select--error {
		border-color: var(--color-error);
	}

	.select--error:focus {
		border-color: var(--color-error);
		box-shadow: 0 0 0 3px rgb(239 68 68 / 0.1);
	}

	.select-error-message {
		font-size: var(--font-sm);
		color: var(--color-error);
		margin-top: -4px;
	}
</style>
