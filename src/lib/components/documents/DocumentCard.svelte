<script lang="ts">
	/**
	 * DocumentCard Component
	 * Displays a single document reminder with status and actions
	 */

	import type { DocumentReminder } from '$lib/types';
	import { calculateDocumentStatus } from '$lib/reminders/calculator';
	import { formatDate, formatRelativeTime } from '$lib/reminders/calculator';
	import Badge from '$lib/components/ui/Badge.svelte';
	import Card from '$lib/components/ui/Card.svelte';
	import Button from '$lib/components/ui/Button.svelte';

	export let document: DocumentReminder;
	export let onEdit: (() => void) | undefined = undefined;
	export let onDelete: (() => void) | undefined = undefined;

	$: status = calculateDocumentStatus(document.expiryDate);
	$: relativeTime = formatRelativeTime(document.expiryDate);

	const statusVariants = {
		ok: 'success' as const,
		soon: 'warning' as const,
		urgent: 'error' as const,
		expired: 'error' as const
	};

	const statusLabels = {
		ok: 'Valid',
		soon: 'Expires Soon',
		urgent: 'Urgent',
		expired: 'Expired'
	};
</script>

<Card padding="md" hoverable>
	<div class="document-card">
		<div class="document-card__header">
			<div class="document-card__title-section">
				<h3 class="document-card__title">{document.name}</h3>
				<span class="document-card__type">{document.type}</span>
			</div>
			<Badge variant={statusVariants[status]}>{statusLabels[status]}</Badge>
		</div>

		<div class="document-card__body">
			<div class="document-card__info">
				<div class="document-card__info-item">
					<span class="document-card__label">Expires:</span>
					<span class="document-card__value">{formatDate(document.expiryDate)}</span>
				</div>
				<div class="document-card__info-item">
					<span class="document-card__label">Due:</span>
					<span class="document-card__value document-card__value--{status}">{relativeTime}</span>
				</div>
				{#if document.issuedDate}
					<div class="document-card__info-item">
						<span class="document-card__label">Issued:</span>
						<span class="document-card__value">{formatDate(document.issuedDate)}</span>
					</div>
				{/if}
			</div>

			{#if document.notes}
				<p class="document-card__notes">{document.notes}</p>
			{/if}
		</div>

		{#if onEdit || onDelete}
			<div class="document-card__actions">
				{#if onEdit}
					<Button variant="secondary" size="sm" on:click={onEdit}>Edit</Button>
				{/if}
				{#if onDelete}
					<Button variant="danger" size="sm" on:click={onDelete}>Delete</Button>
				{/if}
			</div>
		{/if}
	</div>
</Card>

<style>
	.document-card {
		display: flex;
		flex-direction: column;
		gap: var(--spacing-4);
	}

	.document-card__header {
		display: flex;
		align-items: flex-start;
		justify-content: space-between;
		gap: var(--spacing-3);
	}

	.document-card__title-section {
		flex: 1;
		min-width: 0;
	}

	.document-card__title {
		font-size: var(--font-lg);
		font-weight: 600;
		color: var(--color-gray-900);
		margin: 0 0 var(--spacing-1);
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.document-card__type {
		font-size: var(--font-sm);
		color: var(--color-gray-600);
		text-transform: capitalize;
	}

	.document-card__body {
		display: flex;
		flex-direction: column;
		gap: var(--spacing-3);
	}

	.document-card__info {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
		gap: var(--spacing-3);
	}

	.document-card__info-item {
		display: flex;
		flex-direction: column;
		gap: 2px;
	}

	.document-card__label {
		font-size: var(--font-xs);
		font-weight: 600;
		color: var(--color-gray-500);
		text-transform: uppercase;
		letter-spacing: 0.5px;
	}

	.document-card__value {
		font-size: var(--font-sm);
		color: var(--color-gray-900);
	}

	.document-card__value--ok {
		color: var(--color-success);
	}

	.document-card__value--soon {
		color: var(--color-warning);
	}

	.document-card__value--urgent,
	.document-card__value--expired {
		color: var(--color-error);
		font-weight: 600;
	}

	.document-card__notes {
		font-size: var(--font-sm);
		color: var(--color-gray-700);
		line-height: 1.5;
		margin: 0;
		padding: var(--spacing-3);
		background-color: var(--color-gray-50);
		border-radius: 6px;
	}

	.document-card__actions {
		display: flex;
		gap: var(--spacing-2);
		padding-top: var(--spacing-2);
		border-top: 1px solid var(--color-gray-200);
	}

	@media (max-width: 640px) {
		.document-card__info {
			grid-template-columns: 1fr;
		}

		.document-card__actions {
			flex-direction: column;
		}
	}
</style>
