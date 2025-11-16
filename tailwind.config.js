/** @type {import('tailwindcss').Config} */
export default {
	content: ['./src/**/*.{html,js,svelte,ts}'],
	theme: {
		extend: {
			colors: {
				primary: '#3b82f6',
				success: '#10b981',
				warning: '#f59e0b',
				error: '#ef4444'
			},
			spacing: {
				1: '0.25rem',  // 4px
				2: '0.5rem',   // 8px
				3: '0.75rem',  // 12px
				4: '1rem',     // 16px
				6: '1.5rem',   // 24px
				8: '2rem',     // 32px
				12: '3rem',    // 48px
				16: '4rem'     // 64px
			},
			fontSize: {
				xs: '0.75rem',   // 12px
				sm: '0.875rem',  // 14px
				base: '1rem',    // 16px
				lg: '1.125rem',  // 18px
				xl: '1.5rem',    // 24px
				'2xl': '2rem'    // 32px
			},
			fontWeight: {
				regular: '400',
				semibold: '600',
				bold: '700'
			}
		}
	},
	plugins: []
};
