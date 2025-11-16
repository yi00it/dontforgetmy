<script lang="ts">
	/**
	 * Premium Button Component
	 * Enhanced with modern styling and smooth interactions
	 */

	type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'ghost' | 'outline';
	type ButtonSize = 'sm' | 'md' | 'lg';

	export let variant: ButtonVariant = 'primary';
	export let size: ButtonSize = 'md';
	export let type: 'button' | 'submit' | 'reset' = 'button';
	export let disabled = false;
	export let fullWidth = false;
	export let loading = false;

	const variantClasses = {
		primary: 'button--primary',
		secondary: 'button--secondary',
		danger: 'button--danger',
		ghost: 'button--ghost',
		outline: 'button--outline'
	};

	const sizeClasses = {
		sm: 'button--sm',
		md: 'button--md',
		lg: 'button--lg'
	};
</script>

<button
	{type}
	disabled={disabled || loading}
	class="button {variantClasses[variant]} {sizeClasses[size]} {fullWidth ? 'button--full' : ''} {loading ? 'button--loading' : ''}"
	on:click
>
	{#if loading}
		<span class="button__spinner"></span>
	{/if}
	<span class="button__content" class:button__content--hidden={loading}>
		<slot />
	</span>
</button>

<style>
	.button {
		position: relative;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: var(--spacing-2);
		border: 1px solid transparent;
		border-radius: var(--radius-lg);
		font-weight: var(--font-weight-semibold);
		cursor: pointer;
		transition: all var(--transition-base);
		font-family: inherit;
		white-space: nowrap;
		letter-spacing: -0.011em;
		user-select: none;
		-webkit-tap-highlight-color: transparent;
	}

	.button:disabled {
		cursor: not-allowed;
		opacity: 0.5;
	}

	.button:not(:disabled):active {
		transform: translateY(1px) scale(0.99);
	}

	/* Loading state */
	.button--loading {
		pointer-events: none;
	}

	.button__content {
		display: inline-flex;
		align-items: center;
		gap: var(--spacing-2);
		transition: opacity var(--transition-fast);
	}

	.button__content--hidden {
		opacity: 0;
	}

	.button__spinner {
		position: absolute;
		width: 16px;
		height: 16px;
		border: 2px solid currentColor;
		border-top-color: transparent;
		border-radius: 50%;
		animation: spin 0.6s linear infinite;
	}

	@keyframes spin {
		to {
			transform: rotate(360deg);
		}
	}

	/* Sizes */
	.button--sm {
		padding: var(--spacing-2) var(--spacing-4);
		font-size: var(--font-sm);
		min-height: 36px;
	}

	.button--md {
		padding: 10px var(--spacing-5);
		font-size: var(--font-base);
		min-height: 44px;
	}

	.button--lg {
		padding: var(--spacing-4) var(--spacing-6);
		font-size: var(--font-lg);
		min-height: 52px;
	}

	/* Variants */
	.button--primary {
		background: linear-gradient(135deg, var(--color-primary) 0%, var(--color-primary-dark) 100%);
		color: white;
		box-shadow:
			0 1px 2px rgba(99, 102, 241, 0.15),
			0 0 0 0 rgba(99, 102, 241, 0);
	}

	.button--primary:hover:not(:disabled) {
		background: linear-gradient(135deg, var(--color-primary-hover) 0%, var(--color-primary-dark) 100%);
		box-shadow:
			0 4px 8px rgba(99, 102, 241, 0.2),
			0 0 0 3px rgba(99, 102, 241, 0.1);
		transform: translateY(-1px);
	}

	.button--primary:active:not(:disabled) {
		background: var(--color-primary-dark);
		box-shadow:
			0 2px 4px rgba(99, 102, 241, 0.15),
			0 0 0 3px rgba(99, 102, 241, 0.1);
	}

	.button--secondary {
		background-color: var(--color-bg-elevated);
		color: var(--color-gray-900);
		border-color: var(--color-border-default);
		box-shadow: var(--shadow-xs);
	}

	.button--secondary:hover:not(:disabled) {
		background-color: var(--color-gray-50);
		border-color: var(--color-border-strong);
		box-shadow: var(--shadow-sm);
		transform: translateY(-1px);
	}

	.button--secondary:active:not(:disabled) {
		background-color: var(--color-gray-100);
		box-shadow: var(--shadow-xs);
	}

	.button--danger {
		background: linear-gradient(135deg, var(--color-error) 0%, var(--color-error-dark) 100%);
		color: white;
		box-shadow:
			0 1px 2px rgba(239, 68, 68, 0.15),
			0 0 0 0 rgba(239, 68, 68, 0);
	}

	.button--danger:hover:not(:disabled) {
		background: linear-gradient(135deg, #f87171 0%, var(--color-error-dark) 100%);
		box-shadow:
			0 4px 8px rgba(239, 68, 68, 0.2),
			0 0 0 3px rgba(239, 68, 68, 0.1);
		transform: translateY(-1px);
	}

	.button--danger:active:not(:disabled) {
		background: var(--color-error-dark);
		box-shadow:
			0 2px 4px rgba(239, 68, 68, 0.15),
			0 0 0 3px rgba(239, 68, 68, 0.1);
	}

	.button--ghost {
		background-color: transparent;
		color: var(--color-gray-700);
	}

	.button--ghost:hover:not(:disabled) {
		background-color: var(--color-gray-100);
		color: var(--color-gray-900);
	}

	.button--ghost:active:not(:disabled) {
		background-color: var(--color-gray-200);
	}

	.button--outline {
		background-color: transparent;
		color: var(--color-primary);
		border-color: var(--color-primary);
	}

	.button--outline:hover:not(:disabled) {
		background-color: var(--color-primary-light);
		border-color: var(--color-primary-dark);
		color: var(--color-primary-dark);
	}

	.button--outline:active:not(:disabled) {
		background-color: var(--color-primary-light);
		border-color: var(--color-primary-dark);
	}

	/* Full width */
	.button--full {
		width: 100%;
	}

	/* Focus styles */
	.button:focus-visible {
		outline: 2px solid var(--color-primary);
		outline-offset: 2px;
	}
</style>
