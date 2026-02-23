/**
 * Argus Core - Root Layout
 * ========================
 * Root layout wrapping all pages with providers, fonts, and metadata.
 * 
 * Implements: PRIME_FRONTEND_DOCUMENT.md - Section 2.2 - app/layout.tsx
 * 
 * Role: Initialize providers, fonts, metadata. Wrap all pages with
 * QueryProvider for data fetching and ThemeProvider for dark mode.
 * 
 * Integration:
 * - Imports: providers/QueryProvider, providers/ThemeProvider
 * - Inputs: children: React.ReactNode
 * - Outputs: Complete HTML document structure
 */

import './globals.css';
import type { Metadata, Viewport } from 'next';
import { Poppins, JetBrains_Mono } from 'next/font/google';
import { QueryProvider } from '@/providers/QueryProvider';
import { ThemeProvider } from '@/providers/ThemeProvider';
import { ErrorBoundary } from '@/components/errors/ErrorBoundary';

// Primary font for UI text
const poppins = Poppins({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-poppins',
  display: 'swap',
});

// Monospace font for code/technical content
const jetbrainsMono = JetBrains_Mono({
  subsets: ['latin'],
  variable: '--font-mono',
  display: 'swap',
});

// Metadata for SEO and social sharing
export const metadata: Metadata = {
  title: {
    default: 'Argus Core',
    template: '%s | Argus Core',
  },
  description: 'Multi-Modal Deepfake Detection Platform - Analyze videos, audio, and images for synthetic media manipulation using advanced AI.',
  keywords: ['deepfake detection', 'media verification', 'AI analysis', 'synthetic media', 'authenticity'],
  authors: [{ name: 'Argus Core Team' }],
  creator: 'Argus Core',
  metadataBase: new URL(process.env.NEXT_PUBLIC_APP_URL ?? 'http://localhost:3000'),
  openGraph: {
    type: 'website',
    locale: 'en_US',
    siteName: 'Argus Core',
    title: 'Argus Core - Deepfake Detection Platform',
    description: 'Analyze videos, audio, and images for synthetic media manipulation using advanced AI.',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Argus Core - Deepfake Detection Platform',
    description: 'Analyze videos, audio, and images for synthetic media manipulation using advanced AI.',
  },
  robots: {
    index: true,
    follow: true,
  },
};

// Viewport configuration
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#ffffff' },
    { media: '(prefers-color-scheme: dark)', color: '#0a0a0a' },
  ],
};

/**
 * RootLayout component
 * Wraps all pages with necessary providers and configuration
 */
export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}): JSX.Element {
  return (
    <html
      lang="en"
      className={`${poppins.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <body className="min-h-screen bg-background font-sans antialiased">
        <ErrorBoundary>
          <ThemeProvider defaultTheme="dark">
            <QueryProvider>
              {/* Main application content */}
              <div className="relative flex min-h-screen flex-col pb-12">
                {children}
              </div>

              {/* Global Fixed Footer */}
              <footer className="fixed bottom-0 left-0 right-0 z-50 border-t border-white/10 bg-background/80 backdrop-blur-md">
                <div className="container py-3 text-center text-xs text-muted-foreground">
                  Argus Core is an Academic Project and can occasionally make mistakes.
                </div>
              </footer>
            </QueryProvider>
          </ThemeProvider>
        </ErrorBoundary>
      </body>
    </html>
  );
}
