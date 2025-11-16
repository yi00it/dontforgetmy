<script lang="ts">
	/**
	 * Toast Notification Component
	 * Temporary notification message
	 */

	import { onMount } from 'svelte';

	type ToastType = 'success' | 'error' | 'warning' | 'info';

	export let message = '';
	export let type: ToastType = 'info';
	export let duration = 3000; // milliseconds
	export let show = false;

	const typeClasses = {
		success: 'toast--success',
		error: 'toast--error',
		warning: 'toast--warning',
		info: 'toast--info'
	};

	const icons = {
		success: '✓',
		error: '✕',
		warning: '⚠',
		info: 'i'
	};

	let timeout: ReturnType<typeof setTimeout>;

	$: if (show && duration > 0) {
		clearTimeout(timeout);
		timeout = setTimeout(() => {
			show = false;
		}, duration);
	}

	onMount(() => {
		return () => {
			clearTimeout(timeout);
		};
	});
</script>

{#if show}
	<div class="toast {typeClasses[type]}" role="alert">
		<div class="toast__icon">{icons[type]}</div>
		<div class="toast__message">{message}</div>
		<button type="button" class="toast__close" on:click={() => (show = false)} aria-label="Close">
			✕
		</button>
	</div>
{/if}

<style>
	.toast {
		position: fixed;
		bottom: var(--spacing-6);
		right: var(--spacing-6);
		min-width: 300px;
		max-width: 500px;
		display: flex;
		align-items: center;
		gap: var(--spacing-3);
		padding: var(--spacing-4);
		background: white;
		border-radius: 8px;
		box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.1);
		z-index: 2000;
		animation: slideIn 0.3s ease-out;
	}

	.toast__icon {
		flex-shrink: 0;
		width: 24px;
		height: 24px;
		display: flex;
		align-items: center;
		justify-content: center;
		border-radius: 50%;
		font-weight: 700;
		font-size: var(--font-sm);
	}

	.toast__message {
		flex: 1;
		font-size: var(--font-sm);
		color: var(--color-gray-900);
	}

	.toast__close {
		flex-shrink: 0;
		width: 24px;
		height: 24px;
		display: flex;
		align-items: center;
		justify-content: center;
		border: none;
		background: transparent;
		color: var(--color-gray-500);
		cursor: pointer;
		border-radius: 4px;
		padding: 0;
		font-size: var(--font-base);
		transition: background-color 0.2s;
	}

	.toast__close:hover {
		background-color: var(--color-gray-100);
	}

	/* Type variants */
	.toast--success {
		border-left: 4px solid var(--color-success);
	}

	.toast--success .toast__icon {
		background-color: #d1fae5;
		color: #065f46;
	}

	.toast--error {
		border-left: 4px solid var(--color-error);
	}

	.toast--error .toast__icon {
		background-color: #fee2e2;
		color: #991b1b;
	}

	.toast--warning {
		border-left: 4px solid var(--color-warning);
	}

	.toast--warning .toast__icon {
		background-color: #fed7aa;
		color: #92400e;
	}

	.toast--info {
		border-left: 4px solid var(--color-primary);
	}

	.toast--info .toast__icon {
		background-color: #dbeafe;
		color: #1e40af;
	}

	@keyframes slideIn {
		from {
			opacity: 0;
			transform: translateX(100%);
		}
		to {
			opacity: 1;
			transform: translateX(0);
		}
	}

	@media (max-width: 640px) {
		.toast {
			left: var(--spacing-4);
			right: var(--spacing-4);
			min-width: auto;
		}
	}
</style>
