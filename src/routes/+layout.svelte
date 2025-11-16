<script lang="ts">
	/**
	 * Root Layout
	 * Main application layout with navigation
	 */

	import '../app.css';
	import { Navigation } from '$lib/components/layout';
</script>

<div class="app">
	<Navigation />

	<main class="app__content">
		<slot />
	</main>
</div>

<style>
	.app {
		min-height: 100vh;
		display: flex;
		flex-direction: column;
	}

	.app__content {
		flex: 1;
		/* Mobile: add bottom padding for mobile nav */
		padding-bottom: 64px;
	}

	/* Desktop: add left margin for sidebar */
	@media (min-width: 769px) {
		.app__content {
			margin-left: 260px;
			padding-bottom: 0;
		}
	}
</style>
