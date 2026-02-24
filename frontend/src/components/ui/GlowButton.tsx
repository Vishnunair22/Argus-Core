'use client';

/**
 * Argus Core - GlowButton
 * ========================
 * Neon gradient button with Framer Motion hover/tap effects.
 * Used for primary CTAs throughout the application.
 */

import React from 'react';
import { motion, type HTMLMotionProps } from 'framer-motion';

interface GlowButtonProps extends HTMLMotionProps<"button"> {
    children: React.ReactNode;
    className?: string;
}

export const GlowButton = ({ children, className = '', ...props }: GlowButtonProps) => {
    return (
        <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={`
        relative group flex items-center justify-center gap-2 md:gap-3
        px-6 py-3 md:px-8 md:py-4
        bg-gradient-to-r from-blue-600 to-indigo-600
        rounded-full text-white font-semibold
        text-base md:text-lg
        shadow-[0_0_15px_rgba(59,130,246,0.4)] md:shadow-[0_0_20px_rgba(59,130,246,0.5)]
        hover:shadow-[0_0_25px_rgba(59,130,246,0.6)]
        transition-all duration-300
        ${props.disabled ? 'cursor-not-allowed opacity-50 grayscale' : 'cursor-pointer'}
        ${className}
      `}
            {...props}
        >
            <div className="absolute inset-0 rounded-full bg-blue-500 blur-xl opacity-40 group-hover:opacity-70 transition-opacity duration-300 pointer-events-none" />

            <span className="relative z-10 flex items-center gap-2">
                {children}
            </span>
        </motion.button>
    );
};

export default GlowButton;
