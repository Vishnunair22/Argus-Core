/**
 * Argus Core - Audio Utilities
 * =============================
 * Sound effects for UI transitions using Web Audio API.
 * No external audio files needed — synthesized at runtime.
 * 
 * Usage:
 *   import { playTransitionSound, playCompletionSound } from '@/utils/audio';
 *   playTransitionSound(); // on page/state transitions
 *   playCompletionSound(); // on analysis completion
 */

let audioContext: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!audioContext) {
        try {
            audioContext = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
        } catch {
            console.warn('Web Audio API not available');
            return null;
        }
    }
    return audioContext;
}

/**
 * Play a short transition sound — subtle "whoosh" effect.
 * Use on page transitions or state changes.
 */
export function playTransitionSound(): void {
    const ctx = getAudioContext();
    if (!ctx) return;

    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(800, ctx.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(400, ctx.currentTime + 0.15);

    gainNode.gain.setValueAtTime(0.08, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.15);

    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + 0.15);
}

/**
 * Play a completion sound — ascending two-tone chime.
 * Use when analysis completes successfully.
 */
export function playCompletionSound(): void {
    const ctx = getAudioContext();
    if (!ctx) return;

    // First tone
    const osc1 = ctx.createOscillator();
    const gain1 = ctx.createGain();
    osc1.connect(gain1);
    gain1.connect(ctx.destination);
    osc1.type = 'sine';
    osc1.frequency.setValueAtTime(523.25, ctx.currentTime); // C5
    gain1.gain.setValueAtTime(0.1, ctx.currentTime);
    gain1.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.2);
    osc1.start(ctx.currentTime);
    osc1.stop(ctx.currentTime + 0.2);

    // Second tone (higher, delayed)
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.connect(gain2);
    gain2.connect(ctx.destination);
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(659.25, ctx.currentTime + 0.15); // E5
    gain2.gain.setValueAtTime(0.1, ctx.currentTime + 0.15);
    gain2.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.4);
    osc2.start(ctx.currentTime + 0.15);
    osc2.stop(ctx.currentTime + 0.4);
}

/**
 * Play a short click sound — brief percussive tap.
 * Use when Export/Share button is pressed.
 */
export function playExportClickSound(): void {
    const ctx = getAudioContext();
    if (!ctx) return;

    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();

    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);

    oscillator.type = 'square';
    oscillator.frequency.setValueAtTime(600, ctx.currentTime);
    oscillator.frequency.exponentialRampToValueAtTime(200, ctx.currentTime + 0.08);

    gainNode.gain.setValueAtTime(0.06, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.08);

    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + 0.08);
}

/**
 * Play a triumphant download-complete sound — ascending 3-note arpeggio.
 * Use when file export/download completes.
 */
export function playDownloadCompleteSound(): void {
    const ctx = getAudioContext();
    if (!ctx) return;

    const notes = [
        { freq: 523.25, time: 0 },       // C5
        { freq: 659.25, time: 0.12 },     // E5
        { freq: 783.99, time: 0.24 },     // G5
    ];

    notes.forEach(({ freq, time }) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime + time);
        gain.gain.setValueAtTime(0.1, ctx.currentTime + time);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + time + 0.2);
        osc.start(ctx.currentTime + time);
        osc.stop(ctx.currentTime + time + 0.2);
    });
}
