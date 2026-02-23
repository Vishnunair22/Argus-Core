'use client';

import { motion } from 'framer-motion';

export default function Template({ children }: { children: React.ReactNode }) {
    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.99, filter: 'blur(5px)' }}
            animate={{ opacity: 1, scale: 1, filter: 'blur(0px)' }}
            exit={{ opacity: 0, scale: 0.99, filter: 'blur(2px)' }}
            transition={{
                type: 'spring',
                stiffness: 260,
                damping: 20,
                duration: 0.3
            }}
            className="flex flex-col min-h-screen relative w-full h-full"
        >
            {children}
        </motion.div>
    );
}
