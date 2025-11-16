<script lang="ts">
	/**
	 * Modal Component
	 * Accessible modal dialog
	 */

	import { onMount } from 'svelte';

	export let open = false;
	export let title = '';
	export let size: 'sm' | 'md' | 'lg' | 'xl' = 'md';
	export let showCloseButton = true;

	const sizeClasses = {
		sm: 'modal__content--sm',
		md: 'modal__content--md',
		lg: 'modal__content--lg',
		xl: 'modal__content--xl'
	};

	function close() {
		open = false;
	}

	function handleKeydown(e: KeyboardEvent) {
		if (e.key === 'Escape' && open) {
			close();
		}
	}

	function handleBackdropClick(e: MouseEvent) {
		if (e.target === e.currentTarget) {
			close();
		}
	}

	onMount(() => {
		// Trap focus in modal when open
		const handleTabKey = (e: KeyboardEvent) => {
			if (!open || e.key !== 'Tab') return;

			const focusableElements = document.querySelectorAll(
				'.modal__content button, .modal__content [href], .modal__content input, .modal__content select, .modal__content textarea, .modal__content [tabindex]:not([tabindex="-1"])'
			);

			const firstElement = focusableElements[0] as HTMLElement;
			const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;

			if (e.shiftKey) {
				if (document.activeElement === firstElement) {
					lastElement.focus();
					e.preventDefault();
				}
			} else {
				if (document.activeElement === lastElement) {
					firstElement.focus();
					e.preventDefault();
				}
			}
		};

		document.addEventListener('keydown', handleTabKey);
		return () => {
			document.removeEventListener('keydown', handleTabKey);
		};
	});
</script>

<svelte:window on:keydown={handleKeydown} />

{#if open}
	<div class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title">
		<div class="modal__backdrop" on:click={handleBackdropClick}></div>

		<div class="modal__content {sizeClasses[size]}">
			{#if title || showCloseButton}
				<div class="modal__header">
					{#if title}
						<h2 id="modal-title" class="modal__title">{title}</h2>
					{/if}

					{#if showCloseButton}
						<button type="button" class="modal__close" on:click={close} aria-label="Close modal">
							<svg
								xmlns="http://www.w3.org/2000/svg"
								width="24"
								height="24"
								viewBox="0 0 24 24"
								fill="none"
								stroke="currentColor"
								stroke-width="2"
								stroke-linecap="round"
								stroke-linejoin="round"
							>
								<line x1="18" y1="6" x2="6" y2="18"></line>
								<line x1="6" y1="6" x2="18" y2="18"></line>
							</svg>
						</button>
					{/if}
				</div>
			{/if}

			<div class="modal__body">
				<slot />
			</div>

			{#if $$slots.footer}
				<div class="modal__footer">
					<slot name="footer" />
				</div>
			{/if}
		</div>
	</div>
{/if}

<style>
	.modal {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		display: flex;
		align-items: center;
		justify-content: center;
		z-index: 1000;
		padding: var(--spacing-4);
	}

	.modal__backdrop {
		position: absolute;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		background-color: rgba(0, 0, 0, 0.5);
		animation: fadeIn 0.2s ease-out;
	}

	.modal__content {
		position: relative;
		background: white;
		border-radius: 12px;
		box-shadow: 0 20px 25px -5px rgb(0 0 0 / 0.1);
		max-height: calc(100vh - 2 * var(--spacing-4));
		overflow: hidden;
		display: flex;
		flex-direction: column;
		animation: slideUp 0.2s ease-out;
	}

	.modal__content--sm {
		width: 100%;
		max-width: 400px;
	}

	.modal__content--md {
		width: 100%;
		max-width: 600px;
	}

	.modal__content--lg {
		width: 100%;
		max-width: 800px;
	}

	.modal__content--xl {
		width: 100%;
		max-width: 1000px;
	}

	.modal__header {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: var(--spacing-6);
		border-bottom: 1px solid var(--color-gray-200);
	}

	.modal__title {
		font-size: var(--font-xl);
		font-weight: 700;
		color: var(--color-gray-900);
		margin: 0;
	}

	.modal__close {
		display: flex;
		align-items: center;
		justify-content: center;
		width: 36px;
		height: 36px;
		padding: 0;
		border: none;
		background: transparent;
		color: var(--color-gray-500);
		cursor: pointer;
		border-radius: 6px;
		transition: background-color 0.2s;
	}

	.modal__close:hover {
		background-color: var(--color-gray-100);
		color: var(--color-gray-700);
	}

	.modal__body {
		padding: var(--spacing-6);
		overflow-y: auto;
		flex: 1;
	}

	.modal__footer {
		padding: var(--spacing-6);
		border-top: 1px solid var(--color-gray-200);
		display: flex;
		align-items: center;
		justify-content: flex-end;
		gap: var(--spacing-3);
	}

	@keyframes fadeIn {
		from {
			opacity: 0;
		}
		to {
			opacity: 1;
		}
	}

	@keyframes slideUp {
		from {
			opacity: 0;
			transform: translateY(20px);
		}
		to {
			opacity: 1;
			transform: translateY(0);
		}
	}
</style>
