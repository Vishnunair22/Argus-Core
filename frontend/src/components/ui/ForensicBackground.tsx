'use client';

/**
 * Argus Core - Forensic Background
 * =================================
 * Pure CSS animated forensic grid/mesh background.
 * Replaces Three.js ForensicMeshBackground with zero JS overhead.
 * 
 * Usage: Place as the first child in layout or page for a persistent background.
 */

export function ForensicBackground() {
    return (
        <div
            className="fixed inset-0 z-[-1] overflow-hidden pointer-events-none"
            aria-hidden="true"
        >
            {/* Base gradient — deep navy to near-black */}
            <div className="absolute inset-0 bg-gradient-to-b from-[#02040A] via-[#0a0f1a] to-[#02040A]" />

            {/* Grid overlay */}
            <div
                className="absolute inset-0 animate-grid-pulse"
                style={{
                    backgroundImage: `
            linear-gradient(rgba(56, 189, 248, 0.04) 1px, transparent 1px),
            linear-gradient(90deg, rgba(56, 189, 248, 0.04) 1px, transparent 1px)
          `,
                    backgroundSize: '60px 60px',
                }}
            />

            {/* Radial glow — top center (cyan) */}
            <div
                className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[500px] animate-glow-drift"
                style={{
                    background: 'radial-gradient(ellipse, rgba(56, 189, 248, 0.08) 0%, transparent 70%)',
                }}
            />

            {/* Radial glow — bottom right (purple) */}
            <div
                className="absolute bottom-0 right-0 w-[600px] h-[400px]"
                style={{
                    background: 'radial-gradient(ellipse, rgba(139, 92, 246, 0.06) 0%, transparent 70%)',
                    animationDelay: '2s',
                }}
            />

            {/* Noise texture overlay for depth */}
            <div
                className="absolute inset-0 opacity-[0.015]"
                style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")`,
                }}
            />

            {/* Subtle scan line effect */}
            <div
                className="absolute inset-0 opacity-[0.02]"
                style={{
                    backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,255,255,0.03) 2px, rgba(255,255,255,0.03) 4px)',
                }}
            />
        </div>
    );
}

export default ForensicBackground;
