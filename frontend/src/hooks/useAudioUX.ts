'use client';

import { useCallback } from 'react';
import { playTransitionSound, playCompletionSound } from '@/utils/audio';

// Helper to play a short click/tick sound
const playTickSound = () => {
    if (typeof window === 'undefined') return;
    try {
        const AudioContext = window.AudioContext || (window as any).webkitAudioContext;
        const ctx = new AudioContext();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(1200, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(600, ctx.currentTime + 0.05);
        gain.gain.setValueAtTime(0.05, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
        osc.start(ctx.currentTime);
        osc.stop(ctx.currentTime + 0.05);
    } catch (e) { }
};

export function useAudioUX() {
    const playHover = useCallback(() => playTickSound(), []);
    const playClick = useCallback(() => playTickSound(), []);
    const playSuccess = useCallback(() => playCompletionSound(), []);
    const playReveal = useCallback(() => playCompletionSound(), []);

    return { playHover, playSuccess, playReveal, playClick };
}
