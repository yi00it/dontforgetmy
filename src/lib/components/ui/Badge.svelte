<script lang="ts">
	/**
	 * Badge Component
	 * Status indicator badge with color variants
	 */

	type BadgeVariant = 'default' | 'success' | 'warning' | 'error' | 'info';
	type BadgeSize = 'sm' | 'md' | 'lg';

	export let variant: BadgeVariant = 'default';
	export let size: BadgeSize = 'md';

	const variantClasses = {
		default: 'badge--default',
		success: 'badge--success',
		warning: 'badge--warning',
		error: 'badge--error',
		info: 'badge--info'
	};

	const sizeClasses = {
		sm: 'badge--sm',
		md: 'badge--md',
		lg: 'badge--lg'
	};
</script>

<span class="badge {variantClasses[variant]} {sizeClasses[size]}">
	<slot />
</span>

<style>
	.badge {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		border-radius: 9999px;
		font-weight: 600;
		white-space: nowrap;
	}

	/* Sizes */
	.badge--sm {
		padding: 2px var(--spacing-2);
		font-size: var(--font-xs);
	}

	.badge--md {
		padding: 4px var(--spacing-3);
		font-size: var(--font-sm);
	}

	.badge--lg {
		padding: var(--spacing-2) var(--spacing-4);
		font-size: var(--font-base);
	}

	/* Variants */
	.badge--default {
		background-color: var(--color-gray-200);
		color: var(--color-gray-700);
	}

	.badge--success {
		background-color: #d1fae5;
		color: #065f46;
	}

	.badge--warning {
		background-color: #fed7aa;
		color: #92400e;
	}

	.badge--error {
		background-color: #fee2e2;
		color: #991b1b;
	}

	.badge--info {
		background-color: #dbeafe;
		color: #1e40af;
	}
</style>
