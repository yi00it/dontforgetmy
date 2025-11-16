<script lang="ts">
	/**
	 * Navigation Component
	 * Responsive navigation - sidebar on desktop, bottom bar on mobile
	 */

	import { page } from '$app/stores';

	interface NavItem {
		path: string;
		label: string;
		icon: string;
	}

	const navItems: NavItem[] = [
		{ path: '/', label: 'Dashboard', icon: '📊' },
		{ path: '/documents', label: 'Documents', icon: '📄' },
		{ path: '/health', label: 'Health', icon: '💊' },
		{ path: '/home', label: 'Home', icon: '🏠' },
		{ path: '/pets', label: 'Pets', icon: '🐾' }
	];

	$: currentPath = $page.url.pathname;

	function isActive(path: string): boolean {
		if (path === '/') {
			return currentPath === '/';
		}
		return currentPath.startsWith(path);
	}
</script>

<!-- Desktop Sidebar -->
<nav class="nav-sidebar" aria-label="Main navigation">
	<div class="nav-sidebar__header">
		<a href="/" class="nav-sidebar__brand">
			<span class="nav-sidebar__logo">📝</span>
			<span class="nav-sidebar__title">Don'tForgetMy</span>
		</a>
	</div>

	<ul class="nav-sidebar__menu">
		{#each navItems as item}
			<li>
				<a
					href={item.path}
					class="nav-sidebar__link"
					class:nav-sidebar__link--active={isActive(item.path)}
					aria-current={isActive(item.path) ? 'page' : undefined}
				>
					<span class="nav-sidebar__icon">{item.icon}</span>
					<span class="nav-sidebar__label">{item.label}</span>
				</a>
			</li>
		{/each}
	</ul>

	<div class="nav-sidebar__footer">
		<p class="nav-sidebar__version">v0.1.0</p>
		<p class="nav-sidebar__privacy">🔒 Privacy-first, local storage only</p>
	</div>
</nav>

<!-- Mobile Bottom Bar -->
<nav class="nav-mobile" aria-label="Main navigation">
	<ul class="nav-mobile__menu">
		{#each navItems as item}
			<li>
				<a
					href={item.path}
					class="nav-mobile__link"
					class:nav-mobile__link--active={isActive(item.path)}
					aria-current={isActive(item.path) ? 'page' : undefined}
				>
					<span class="nav-mobile__icon">{item.icon}</span>
					<span class="nav-mobile__label">{item.label}</span>
				</a>
			</li>
		{/each}
	</ul>
</nav>

<style>
	/* Desktop Sidebar */
	.nav-sidebar {
		display: none;
		position: fixed;
		top: 0;
		left: 0;
		width: 280px;
		height: 100vh;
		background-color: var(--color-bg-elevated);
		border-right: 1px solid var(--color-border-subtle);
		flex-direction: column;
		z-index: 100;
		box-shadow: var(--shadow-sm);
	}

	.nav-sidebar__header {
		padding: var(--spacing-8) var(--spacing-6);
		border-bottom: 1px solid var(--color-border-subtle);
	}

	.nav-sidebar__brand {
		display: flex;
		align-items: center;
		gap: var(--spacing-3);
		text-decoration: none;
		color: var(--color-gray-900);
		transition: all var(--transition-base);
	}

	.nav-sidebar__brand:hover {
		transform: translateX(2px);
	}

	.nav-sidebar__logo {
		font-size: 1.75rem;
		line-height: 1;
		filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.1));
	}

	.nav-sidebar__title {
		font-size: var(--font-xl);
		font-weight: var(--font-weight-bold);
		color: var(--color-gray-900);
		letter-spacing: -0.022em;
	}

	.nav-sidebar__menu {
		flex: 1;
		list-style: none;
		margin: 0;
		padding: var(--spacing-4) 0;
		overflow-y: auto;
	}

	.nav-sidebar__menu li {
		margin-bottom: var(--spacing-1);
		padding: 0 var(--spacing-3);
	}

	.nav-sidebar__link {
		display: flex;
		align-items: center;
		gap: var(--spacing-3);
		padding: var(--spacing-3) var(--spacing-4);
		text-decoration: none;
		color: var(--color-gray-600);
		border-radius: var(--radius-lg);
		transition: all var(--transition-base);
		font-weight: var(--font-weight-medium);
		position: relative;
	}

	.nav-sidebar__link::before {
		content: '';
		position: absolute;
		left: 0;
		top: 50%;
		transform: translateY(-50%);
		width: 3px;
		height: 0;
		background: linear-gradient(180deg, var(--color-primary) 0%, var(--color-primary-dark) 100%);
		border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
		transition: height var(--transition-base);
	}

	.nav-sidebar__link:hover {
		background-color: var(--color-gray-50);
		color: var(--color-gray-900);
		transform: translateX(2px);
	}

	.nav-sidebar__link--active {
		background: linear-gradient(135deg, var(--color-primary-light) 0%, rgba(238, 242, 255, 0.4) 100%);
		color: var(--color-primary-dark);
		font-weight: var(--font-weight-semibold);
		box-shadow: var(--shadow-xs);
	}

	.nav-sidebar__link--active::before {
		height: 60%;
	}

	.nav-sidebar__icon {
		font-size: 1.25rem;
		line-height: 1;
	}

	.nav-sidebar__label {
		font-size: var(--font-base);
	}

	.nav-sidebar__footer {
		padding: var(--spacing-4);
		border-top: 1px solid var(--color-gray-200);
	}

	.nav-sidebar__version {
		font-size: var(--font-xs);
		color: var(--color-gray-500);
		margin: 0 0 var(--spacing-2) 0;
	}

	.nav-sidebar__privacy {
		font-size: var(--font-xs);
		color: var(--color-gray-600);
		margin: 0;
		line-height: 1.4;
	}

	/* Mobile Bottom Bar */
	.nav-mobile {
		display: flex;
		position: fixed;
		bottom: 0;
		left: 0;
		right: 0;
		height: 72px;
		background-color: var(--color-bg-elevated);
		border-top: 1px solid var(--color-border-subtle);
		z-index: 100;
		box-shadow: 0 -4px 12px rgba(0, 0, 0, 0.08);
		backdrop-filter: blur(12px);
		-webkit-backdrop-filter: blur(12px);
	}

	.nav-mobile__menu {
		display: flex;
		list-style: none;
		margin: 0;
		padding: 0;
		width: 100%;
	}

	.nav-mobile__menu li {
		flex: 1;
	}

	.nav-mobile__link {
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		gap: var(--spacing-1);
		height: 100%;
		text-decoration: none;
		color: var(--color-gray-600);
		transition: all var(--transition-base);
		font-weight: var(--font-weight-medium);
		position: relative;
	}

	.nav-mobile__link::after {
		content: '';
		position: absolute;
		bottom: 0;
		left: 50%;
		transform: translateX(-50%);
		width: 0;
		height: 3px;
		background: linear-gradient(90deg, var(--color-primary) 0%, var(--color-primary-dark) 100%);
		border-radius: var(--radius-sm) var(--radius-sm) 0 0;
		transition: width var(--transition-base);
	}

	.nav-mobile__link:hover {
		background-color: var(--color-gray-50);
		color: var(--color-gray-900);
	}

	.nav-mobile__link--active {
		color: var(--color-primary-dark);
		font-weight: var(--font-weight-semibold);
		background: linear-gradient(180deg, rgba(238, 242, 255, 0.3) 0%, transparent 100%);
	}

	.nav-mobile__link--active::after {
		width: 50%;
	}

	.nav-mobile__icon {
		font-size: 1.5rem;
		line-height: 1;
	}

	.nav-mobile__label {
		font-size: var(--font-xs);
	}

	/* Responsive Breakpoint */
	@media (min-width: 769px) {
		.nav-sidebar {
			display: flex;
		}

		.nav-mobile {
			display: none;
		}
	}
</style>
