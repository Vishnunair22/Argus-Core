/** @type {import('tailwindcss').Config} */
module.exports = {
	darkMode: ['class'],
	content: [
		'./src/pages/**/*.{js,ts,jsx,tsx,mdx}',
		'./src/components/**/*.{js,ts,jsx,tsx,mdx}',
		'./src/app/**/*.{js,ts,jsx,tsx,mdx}',
	],
	theme: {
		extend: {
			fontFamily: {
				sans: ['var(--font-poppins)', 'Poppins', 'ui-sans-serif', 'system-ui', 'sans-serif'],
				mono: ['var(--font-mono)', 'ui-monospace', 'SFMono-Regular', 'Menlo', 'monospace'],
			},
			colors: {
				/* ═══ Forensic Accent Colors ═══ */
				argus: {
					'accent-cyan': 'rgb(56 189 248)',     /* Sky 400 */
					'accent-purple': 'rgb(139 92 246)',    /* Violet 500 */
					'primary': '#0EA5E9',                  /* Sky 500 */
					'secondary': '#0369A1',                /* Sky 800 */
					'surface': '#1E293B',                  /* Slate 800 */
					'surface-glass': 'rgba(15, 23, 42, 0.4)',
					'muted': '#94A3B8',                    /* Slate 400 */
					'bg': '#02040A',                       /* Deep Navy */
				},
				/* ═══ Verdict Colors ═══ */
				verdict: {
					authentic: '#22c55e',
					likely_authentic: '#84cc16',
					uncertain: '#eab308',
					likely_fake: '#f97316',
					fake: '#ef4444',
				},
				/* ═══ shadcn/ui Token System ═══ */
				background: 'hsl(var(--background))',
				foreground: 'hsl(var(--foreground))',
				card: {
					DEFAULT: 'hsl(var(--card))',
					foreground: 'hsl(var(--card-foreground))',
				},
				primary: {
					DEFAULT: 'hsl(var(--primary))',
					foreground: 'hsl(var(--primary-foreground))',
				},
				secondary: {
					DEFAULT: 'hsl(var(--secondary))',
					foreground: 'hsl(var(--secondary-foreground))',
				},
				muted: {
					DEFAULT: 'hsl(var(--muted))',
					foreground: 'hsl(var(--muted-foreground))',
				},
				accent: {
					DEFAULT: 'hsl(var(--accent))',
					foreground: 'hsl(var(--accent-foreground))',
				},
				destructive: {
					DEFAULT: 'hsl(var(--destructive))',
					foreground: 'hsl(var(--destructive-foreground))',
				},
				border: 'hsl(var(--border))',
				input: 'hsl(var(--input))',
				ring: 'hsl(var(--ring))',
				popover: {
					DEFAULT: 'hsl(var(--popover))',
					foreground: 'hsl(var(--popover-foreground))',
				},
				chart: {
					'1': 'hsl(var(--chart-1))',
					'2': 'hsl(var(--chart-2))',
					'3': 'hsl(var(--chart-3))',
					'4': 'hsl(var(--chart-4))',
					'5': 'hsl(var(--chart-5))',
				},
			},
			borderRadius: {
				lg: 'var(--radius)',
				md: 'calc(var(--radius) - 2px)',
				sm: 'calc(var(--radius) - 4px)',
			},
			boxShadow: {
				'argus-glow': '0 0 20px -5px rgb(56 189 248 / 0.5)',
				'argus-glow-lg': '0 0 40px -10px rgb(56 189 248 / 0.4)',
				'argus-glow-purple': '0 0 20px -5px rgb(139 92 246 / 0.4)',
			},
			keyframes: {
				'accordion-down': {
					from: { height: '0' },
					to: { height: 'var(--radix-accordion-content-height)' },
				},
				'accordion-up': {
					from: { height: 'var(--radix-accordion-content-height)' },
					to: { height: '0' },
				},
				'pulse-glow': {
					'0%, 100%': { opacity: '1' },
					'50%': { opacity: '0.5' },
				},
				'score-fill': {
					'0%': { strokeDashoffset: '283' },
					'100%': { strokeDashoffset: 'var(--score-offset)' },
				},
			},
			animation: {
				'accordion-down': 'accordion-down 0.2s ease-out',
				'accordion-up': 'accordion-up 0.2s ease-out',
				'pulse-glow': 'pulse-glow 2s ease-in-out infinite',
				'score-fill': 'score-fill 1.5s ease-out forwards',
			},
		},
	},
	plugins: [require('tailwindcss-animate')],
};
