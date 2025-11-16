<script lang="ts">
	/**
	 * Dashboard Page
	 * Shows upcoming reminders from all modules
	 */

	import { onMount } from 'svelte';
	import { goto } from '$app/navigation';
	import type { ReminderInstance } from '$lib/types';
	import { ReminderTimeframe, ReminderSourceType } from '$lib/types';
	import {
		documents,
		documentStatusCounts,
		loadDocuments,
		documentsLoading
	} from '$lib/stores/documents';
	import {
		healthRoutines,
		activeRoutines,
		loadHealthRoutines,
		healthRoutinesLoading
	} from '$lib/stores/health';
	import { homeItems, homeItemStats, loadHomeItems, homeItemsLoading } from '$lib/stores/home';
	import { petTasks, petTaskStats, loadPetTasks, petTasksLoading } from '$lib/stores/pets';
	import {
		getUpcomingDocumentReminders,
		groupRemindersByTimeframe
	} from '$lib/reminders/calculator';
	import { getUpcomingHealthReminders } from '$lib/reminders/health-calculator';
	import { getUpcomingHomeReminders } from '$lib/reminders/home-calculator';
	import { getUpcomingPetReminders } from '$lib/reminders/pets-calculator';
	import { ReminderCard } from '$lib/components/reminders';
	import Button from '$lib/components/ui/Button.svelte';
	import EmptyState from '$lib/components/ui/EmptyState.svelte';
	import Toast from '$lib/components/ui/Toast.svelte';
	import { loadDemoData } from '$lib/demo/loader';

	let reminders: ReminderInstance[] = [];
	let groupedReminders: Record<ReminderTimeframe, ReminderInstance[]> = {
		[ReminderTimeframe.Overdue]: [],
		[ReminderTimeframe.Today]: [],
		[ReminderTimeframe.Tomorrow]: [],
		[ReminderTimeframe.ThisWeek]: [],
		[ReminderTimeframe.NextWeek]: [],
		[ReminderTimeframe.Later]: []
	};

	// Timeframe display configuration
	const timeframeConfig = {
		[ReminderTimeframe.Overdue]: { title: 'Overdue', icon: '🚨', color: 'var(--color-error)' },
		[ReminderTimeframe.Today]: { title: 'Today', icon: '📅', color: 'var(--color-warning)' },
		[ReminderTimeframe.Tomorrow]: { title: 'Tomorrow', icon: '⏰', color: 'var(--color-info)' },
		[ReminderTimeframe.ThisWeek]: {
			title: 'This Week',
			icon: '📆',
			color: 'var(--color-primary)'
		},
		[ReminderTimeframe.NextWeek]: {
			title: 'Next Week',
			icon: '📋',
			color: 'var(--color-gray-600)'
		},
		[ReminderTimeframe.Later]: {
			title: 'Later',
			icon: '📌',
			color: 'var(--color-gray-500)'
		}
	};

	onMount(async () => {
		await Promise.all([loadDocuments(), loadHealthRoutines(), loadHomeItems(), loadPetTasks()]);
	});

	// Recalculate reminders when any module data changes
	$: {
		const allReminders: ReminderInstance[] = [];

		if ($documents.length > 0) {
			allReminders.push(...getUpcomingDocumentReminders($documents));
		}

		if ($healthRoutines.length > 0) {
			allReminders.push(...getUpcomingHealthReminders($healthRoutines));
		}

		if ($homeItems.length > 0) {
			allReminders.push(...getUpcomingHomeReminders($homeItems));
		}

		if ($petTasks.length > 0) {
			allReminders.push(...getUpcomingPetReminders($petTasks));
		}

		// Sort by due date
		allReminders.sort((a, b) => a.dueDate.getTime() - b.dueDate.getTime());

		reminders = allReminders;
		groupedReminders = groupRemindersByTimeframe(reminders);
	}

	function handleReminderClick(reminder: ReminderInstance) {
		// Navigate based on source type
		if (reminder.sourceType === ReminderSourceType.Document) {
			goto('/documents');
		} else if (reminder.sourceType === ReminderSourceType.Health) {
			goto('/health');
		} else if (reminder.sourceType === ReminderSourceType.Home) {
			goto('/home');
		} else if (reminder.sourceType === ReminderSourceType.Pet) {
			goto('/pets');
		}
	}

	function navigateToDocuments() {
		goto('/documents');
	}

	// Demo data loading
	let loadingDemoData = false;
	let showToast = false;
	let toastMessage = '';
	let toastType: 'success' | 'error' = 'success';

	async function handleLoadDemoData() {
		loadingDemoData = true;
		try {
			const result = await loadDemoData();

			if (result.success) {
				showToast = true;
				toastType = 'success';
				toastMessage = `Demo data loaded! ${result.documentsLoaded} documents, ${result.healthRoutinesLoaded} health routines, ${result.homeItemsLoaded} home items, ${result.petTasksLoaded} pet tasks`;

				// Reload all data
				await Promise.all([loadDocuments(), loadHealthRoutines(), loadHomeItems(), loadPetTasks()]);
			} else {
				showToast = true;
				toastType = 'error';
				toastMessage = `Failed to load some demo data: ${result.errors.join(', ')}`;
			}
		} catch (error) {
			showToast = true;
			toastType = 'error';
			toastMessage = `Error loading demo data: ${error}`;
		} finally {
			loadingDemoData = false;
		}
	}

	// Get total count for a timeframe
	function getTimeframeCount(timeframe: ReminderTimeframe): number {
		return groupedReminders[timeframe]?.length || 0;
	}

	// Check if there are any reminders
	$: hasReminders = reminders.length > 0;
	$: hasDocuments = $documents.length > 0;
	$: hasHealthRoutines = $healthRoutines.length > 0;
	$: hasHomeItems = $homeItems.length > 0;
	$: hasPetTasks = $petTasks.length > 0;
	$: hasAnyData = hasDocuments || hasHealthRoutines || hasHomeItems || hasPetTasks;
	$: isLoading =
		($documentsLoading || $healthRoutinesLoading || $homeItemsLoading || $petTasksLoading) &&
		!hasAnyData;
</script>

<svelte:head>
	<title>Dashboard - Don'tForgetMy</title>
</svelte:head>

<div class="dashboard">
	<header class="dashboard__header">
		<div class="dashboard__title-section">
			<h1>Dashboard</h1>
			<p class="dashboard__subtitle">Your upcoming reminders at a glance</p>
		</div>
	</header>

	{#if isLoading}
		<div class="dashboard__loading">
			<p>Loading reminders...</p>
		</div>
	{:else if !hasAnyData}
		<div class="dashboard__empty">
			<EmptyState
				title="Welcome to Don'tForgetMy"
				description="Start by adding documents, health routines, home inventory, or pet care tasks to track important dates and receive timely reminders."
				icon="📝"
			>
				<svelte:fragment slot="action">
					<div class="dashboard__empty-actions">
						<Button
							variant="primary"
							on:click={handleLoadDemoData}
							disabled={loadingDemoData}
						>
							{loadingDemoData ? 'Loading...' : '🎭 Load Demo Data'}
						</Button>
					</div>
					<div class="dashboard__empty-divider">
						<span>or start fresh</span>
					</div>
					<div class="dashboard__empty-actions">
						<Button variant="secondary" on:click={navigateToDocuments}>Add Document</Button>
						<Button variant="secondary" on:click={() => goto('/health')}>Add Health Routine</Button>
						<Button variant="secondary" on:click={() => goto('/home')}>Add Home Item</Button>
						<Button variant="secondary" on:click={() => goto('/pets')}>Add Pet Task</Button>
					</div>
				</svelte:fragment>
			</EmptyState>
		</div>
	{:else}
		<!-- Summary Cards -->
		<div class="dashboard__summary">
			<div class="summary-card">
				<div class="summary-card__icon">📄</div>
				<div class="summary-card__content">
					<div class="summary-card__value">{$documents.length}</div>
					<div class="summary-card__label">Documents</div>
				</div>
			</div>

			<div class="summary-card">
				<div class="summary-card__icon">💊</div>
				<div class="summary-card__content">
					<div class="summary-card__value">{$activeRoutines.length}</div>
					<div class="summary-card__label">Health Routines</div>
				</div>
			</div>

			<div class="summary-card">
				<div class="summary-card__icon">🏠</div>
				<div class="summary-card__content">
					<div class="summary-card__value">{$homeItems.length}</div>
					<div class="summary-card__label">Home Items</div>
				</div>
			</div>

			<div class="summary-card">
				<div class="summary-card__icon">🐾</div>
				<div class="summary-card__content">
					<div class="summary-card__value">{$petTaskStats.active}</div>
					<div class="summary-card__label">Pet Tasks</div>
				</div>
			</div>

			<div class="summary-card summary-card--warning">
				<div class="summary-card__icon">⚠️</div>
				<div class="summary-card__content">
					<div class="summary-card__value">{$homeItemStats.needsAttention}</div>
					<div class="summary-card__label">Needs Attention</div>
				</div>
			</div>

			<div class="summary-card summary-card--info">
				<div class="summary-card__icon">🔔</div>
				<div class="summary-card__content">
					<div class="summary-card__value">{reminders.length}</div>
					<div class="summary-card__label">Total Reminders</div>
				</div>
			</div>
		</div>

		<!-- Reminders by Timeframe -->
		{#if hasReminders}
			<div class="dashboard__reminders">
				{#each Object.values(ReminderTimeframe) as timeframe}
					{@const count = getTimeframeCount(timeframe)}
					{@const config = timeframeConfig[timeframe]}
					{#if count > 0}
						<section class="timeframe-section">
							<div class="timeframe-section__header">
								<div class="timeframe-section__title">
									<span class="timeframe-section__icon">{config.icon}</span>
									<h2 style="color: {config.color}">{config.title}</h2>
									<span class="timeframe-section__count">{count}</span>
								</div>
							</div>
							<div class="timeframe-section__content">
								{#each groupedReminders[timeframe] as reminder (reminder.id)}
									<ReminderCard {reminder} onClick={() => handleReminderClick(reminder)} />
								{/each}
							</div>
						</section>
					{/if}
				{/each}
			</div>
		{:else}
			<div class="dashboard__no-reminders">
				<EmptyState
					title="No upcoming reminders"
					description="All your documents are valid with no immediate reminders. We'll notify you when expiry dates approach."
					icon="✅"
				>
					<svelte:fragment slot="action">
						<Button variant="secondary" on:click={navigateToDocuments}>View All Documents</Button>
					</svelte:fragment>
				</EmptyState>
			</div>
		{/if}
	{/if}
</div>

<!-- Toast Notifications -->
<Toast bind:show={showToast} type={toastType} message={toastMessage} duration={5000} />

<style>
	.dashboard {
		min-height: 100vh;
		background: linear-gradient(135deg, #fafafa 0%, #f5f5f5 100%);
		padding: var(--spacing-8) var(--spacing-10);
	}

	.dashboard__header {
		margin-bottom: var(--spacing-8);
		animation: fadeIn var(--transition-base) ease-out;
	}

	.dashboard__title-section h1 {
		font-size: var(--font-3xl);
		font-weight: var(--font-weight-bold);
		color: var(--color-gray-900);
		margin: 0 0 var(--spacing-2) 0;
		letter-spacing: -0.028em;
		background: linear-gradient(135deg, var(--color-gray-900) 0%, var(--color-gray-700) 100%);
		-webkit-background-clip: text;
		-webkit-text-fill-color: transparent;
		background-clip: text;
	}

	.dashboard__subtitle {
		font-size: var(--font-lg);
		color: var(--color-gray-600);
		margin: 0;
		font-weight: var(--font-weight-normal);
	}

	.dashboard__loading,
	.dashboard__empty,
	.dashboard__no-reminders {
		display: flex;
		align-items: center;
		justify-content: center;
		min-height: 400px;
		font-size: var(--font-lg);
		color: var(--color-gray-600);
	}

	.dashboard__empty-actions {
		display: flex;
		gap: var(--spacing-3);
		justify-content: center;
		flex-wrap: wrap;
	}

	.dashboard__empty-divider {
		display: flex;
		align-items: center;
		gap: var(--spacing-4);
		margin: var(--spacing-4) 0;
		color: var(--color-gray-500);
		font-size: var(--font-sm);
		text-transform: uppercase;
		letter-spacing: 0.5px;
	}

	.dashboard__empty-divider::before,
	.dashboard__empty-divider::after {
		content: '';
		flex: 1;
		height: 1px;
		background-color: var(--color-gray-300);
	}

	/* Summary Cards */
	.dashboard__summary {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
		gap: var(--spacing-6);
		margin-bottom: var(--spacing-10);
	}

	.summary-card {
		display: flex;
		align-items: center;
		gap: var(--spacing-5);
		padding: var(--spacing-6);
		background: linear-gradient(135deg, #ffffff 0%, #fafafa 100%);
		border-radius: var(--radius-xl);
		border: 1px solid var(--color-border-subtle);
		box-shadow:
			var(--shadow-sm),
			inset 0 1px 0 0 rgba(255, 255, 255, 0.8);
		transition: all var(--transition-base);
		cursor: pointer;
		position: relative;
		overflow: hidden;
	}

	.summary-card::before {
		content: '';
		position: absolute;
		top: 0;
		left: 0;
		right: 0;
		height: 3px;
		background: linear-gradient(90deg, var(--color-primary) 0%, var(--color-primary-dark) 100%);
		opacity: 0;
		transition: opacity var(--transition-base);
	}

	.summary-card:hover {
		box-shadow:
			var(--shadow-lg),
			inset 0 1px 0 0 rgba(255, 255, 255, 0.9);
		transform: translateY(-4px) scale(1.01);
		border-color: var(--color-border-default);
	}

	.summary-card:hover::before {
		opacity: 1;
	}

	.summary-card__icon {
		font-size: 2.5rem;
		line-height: 1;
		filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.08));
		flex-shrink: 0;
	}

	.summary-card__content {
		display: flex;
		flex-direction: column;
		gap: var(--spacing-2);
		flex: 1;
	}

	.summary-card__value {
		font-size: 2.25rem;
		font-weight: var(--font-weight-bold);
		color: var(--color-gray-900);
		line-height: 1;
		letter-spacing: -0.028em;
	}

	.summary-card__label {
		font-size: var(--font-sm);
		color: var(--color-gray-600);
		text-transform: uppercase;
		letter-spacing: 0.06em;
		font-weight: var(--font-weight-semibold);
	}

	.summary-card--warning {
		background: linear-gradient(135deg, #fffbeb 0%, #fef3c7 100%);
	}

	.summary-card--warning::before {
		background: linear-gradient(90deg, var(--color-warning) 0%, var(--color-warning-dark) 100%);
	}

	.summary-card--warning .summary-card__value {
		color: var(--color-warning-dark);
	}

	.summary-card--info {
		background: linear-gradient(135deg, #eff6ff 0%, #dbeafe 100%);
	}

	.summary-card--info::before {
		background: linear-gradient(90deg, var(--color-info) 0%, var(--color-info-dark) 100%);
	}

	.summary-card--info .summary-card__value {
		color: var(--color-info-dark);
	}

	.summary-card--error {
		background: linear-gradient(135deg, #fef2f2 0%, #fee2e2 100%);
	}

	.summary-card--error::before {
		background: linear-gradient(90deg, var(--color-error) 0%, var(--color-error-dark) 100%);
	}

	.summary-card--error .summary-card__value {
		color: var(--color-error-dark);
	}

	/* Reminders Section */
	.dashboard__reminders {
		display: flex;
		flex-direction: column;
		gap: var(--spacing-8);
	}

	.timeframe-section {
		background: linear-gradient(135deg, #ffffff 0%, #fafafa 100%);
		border-radius: var(--radius-xl);
		padding: var(--spacing-6);
		border: 1px solid var(--color-border-subtle);
		box-shadow:
			var(--shadow-sm),
			inset 0 1px 0 0 rgba(255, 255, 255, 0.8);
		animation: fadeIn var(--transition-base) ease-out;
		transition: all var(--transition-base);
	}

	.timeframe-section:hover {
		box-shadow:
			var(--shadow-md),
			inset 0 1px 0 0 rgba(255, 255, 255, 0.9);
		transform: translateY(-2px);
	}

	.timeframe-section__header {
		margin-bottom: var(--spacing-5);
		padding-bottom: var(--spacing-4);
		border-bottom: 2px solid var(--color-border-subtle);
	}

	.timeframe-section__title {
		display: flex;
		align-items: center;
		gap: var(--spacing-4);
	}

	.timeframe-section__icon {
		font-size: 1.75rem;
		line-height: 1;
		filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.08));
	}

	.timeframe-section__title h2 {
		font-size: var(--font-2xl);
		font-weight: var(--font-weight-semibold);
		margin: 0;
		flex: 1;
		letter-spacing: -0.022em;
	}

	.timeframe-section__count {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		min-width: 2.5rem;
		height: 2.5rem;
		padding: 0 var(--spacing-3);
		background: linear-gradient(135deg, var(--color-primary-light) 0%, rgba(238, 242, 255, 0.6) 100%);
		color: var(--color-primary-dark);
		font-size: var(--font-sm);
		font-weight: var(--font-weight-bold);
		border-radius: var(--radius-full);
		box-shadow: var(--shadow-xs);
		border: 1px solid rgba(99, 102, 241, 0.1);
	}

	.timeframe-section__content {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
		gap: var(--spacing-3);
	}

	@media (max-width: 768px) {
		.dashboard {
			padding: var(--spacing-4);
		}

		.dashboard__summary {
			grid-template-columns: 1fr;
		}

		.timeframe-section__content {
			grid-template-columns: 1fr;
		}
	}
</style>
