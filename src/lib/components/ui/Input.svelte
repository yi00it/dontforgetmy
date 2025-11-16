<script lang="ts">
	/**
	 * Input Component
	 * Reusable input field with validation states
	 */

	type InputType = 'text' | 'email' | 'password' | 'number' | 'date' | 'time' | 'tel' | 'url';

	export let type: InputType = 'text';
	export let value: string | number = '';
	export let placeholder = '';
	export let disabled = false;
	export let required = false;
	export let error = '';
	export let label = '';
	export let id = '';
	export let name = '';
	export let min: string | number | undefined = undefined;
	export let max: string | number | undefined = undefined;
	export let step: string | number | undefined = undefined;

	const inputId = id || `input-${Math.random().toString(36).substr(2, 9)}`;
</script>

<div class="input-group">
	{#if label}
		<label for={inputId} class="input-label">
			{label}
			{#if required}
				<span class="input-required">*</span>
			{/if}
		</label>
	{/if}

	<input
		{type}
		{name}
		{placeholder}
		{disabled}
		{required}
		{min}
		{max}
		{step}
		id={inputId}
		class="input {error ? 'input--error' : ''}"
		bind:value
		on:input
		on:change
		on:blur
		on:focus
	/>

	{#if error}
		<span class="input-error-message">{error}</span>
	{/if}
</div>

<style>
	.input-group {
		display: flex;
		flex-direction: column;
		gap: var(--spacing-2);
	}

	.input-label {
		font-size: var(--font-sm);
		font-weight: 600;
		color: var(--color-gray-700);
	}

	.input-required {
		color: var(--color-error);
		margin-left: 2px;
	}

	.input {
		width: 100%;
		padding: var(--spacing-3) var(--spacing-4);
		font-size: var(--font-base);
		font-family: inherit;
		border: 1px solid var(--color-gray-300);
		border-radius: 6px;
		background-color: white;
		color: var(--color-gray-900);
		transition:
			border-color 0.2s,
			box-shadow 0.2s;
	}

	.input:hover:not(:disabled) {
		border-color: var(--color-gray-400);
	}

	.input:focus {
		outline: none;
		border-color: var(--color-primary);
		box-shadow: 0 0 0 3px rgb(59 130 246 / 0.1);
	}

	.input:disabled {
		background-color: var(--color-gray-100);
		cursor: not-allowed;
		opacity: 0.6;
	}

	.input--error {
		border-color: var(--color-error);
	}

	.input--error:focus {
		border-color: var(--color-error);
		box-shadow: 0 0 0 3px rgb(239 68 68 / 0.1);
	}

	.input-error-message {
		font-size: var(--font-sm);
		color: var(--color-error);
		margin-top: -4px;
	}

	/* Date and time inputs styling */
	input[type='date'],
	input[type='time'] {
		cursor: pointer;
	}
</style>
