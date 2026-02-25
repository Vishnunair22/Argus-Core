/**
 * Argus Core - Landing Page
 * =========================
 * Forensic dark-themed landing page with Framer Motion animations.
 * Content structure: Hero → How It Works → Core Features → Sample Report
 */

'use client';

import { useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Upload,
  CloudUpload,
  ScanLine,
  FileSearch,
  FileText,
  ImageIcon,
  Video,
  Mic,
  AlertTriangle,
  CheckCircle,
  Activity,
  Fingerprint,
} from 'lucide-react';
import { ForensicBackground } from '@/components/ui/ForensicBackground';
import { GlowButton } from '@/components/ui/GlowButton';
import { playTransitionSound } from '@/utils/audio';

// ============== ANIMATION VARIANTS ==============

const stagger = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.15 },
  },
};

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] as const } },
};

// ============== DATA ==============

const PROCESS_STEPS = [
  {
    icon: CloudUpload,
    title: 'Upload',
    description: 'Secure multi-modal upload via encrypted transfer.',
  },
  {
    icon: ScanLine,
    title: 'AI Analysis',
    description: 'Deepfake detection algorithms scan for manipulation artifacts.',
  },
  {
    icon: FileSearch,
    title: 'Review Report',
    description: 'Comprehensive forensic report with confidence scores and explanation.',
  },
];

const CORE_FEATURES = [
  {
    icon: FileText,
    title: 'Text Analysis',
    description: 'Detect AI-generated text by analyzing perplexity, burstiness, and repetitive linguistic patterns.',
    color: 'text-emerald-400',
    glowColor: 'rgba(52, 211, 153, 0.3)',
  },
  {
    icon: ImageIcon,
    title: 'Image Analysis',
    description: 'Identify GAN artifacts, manipulation traces, and pixel-level inconsistencies in images.',
    color: 'text-sky-400',
    glowColor: 'rgba(56, 189, 248, 0.3)',
  },
  {
    icon: Mic,
    title: 'Audio Analysis',
    description: 'Detect voice cloning signatures, spectral cutoffs, and synthetic speech patterns.',
    color: 'text-purple-400',
    glowColor: 'rgba(192, 132, 252, 0.3)',
  },
  {
    icon: Video,
    title: 'Video Analysis',
    description: 'Analyze frame-by-frame consistency, face-swap boundaries, and lip-sync mismatches.',
    color: 'text-orange-400',
    glowColor: 'rgba(251, 146, 60, 0.3)',
  },
];

const SAMPLE_REPORTS = {
  text: {
    type: 'LLM Pattern Analysis',
    status: 'AI GENERATED',
    confidence: 99.8,
    artifacts: [
      { label: 'Perplexity Score', value: 'Low (Uniformity)', color: 'text-red-500' },
      { label: 'Burstiness Metric', value: 'Absent', color: 'text-orange-500' },
      { label: 'Repetitive Structure', value: 'Detected', color: 'text-yellow-500' },
    ],
    visual: (
      <div className="relative w-full h-full bg-black/60 flex flex-col items-center justify-center p-8">
        <div className="w-full max-w-sm space-y-2 opacity-80 font-mono text-[10px] text-gray-400">
          <div className="flex gap-2">
            <span className="text-slate-600">01</span>
            <span className="bg-red-500/20 text-red-200 px-1 rounded">The quick brown fox jumps</span>
          </div>
          <div className="flex gap-2">
            <span className="text-slate-600">02</span>
            <span className="bg-red-500/20 text-red-200 px-1 rounded">over the lazy dog infinitely.</span>
          </div>
          <div className="flex gap-2">
            <span className="text-slate-600">03</span>
            <span className="animate-pulse">_</span>
          </div>
        </div>
        <div className="absolute bottom-4 left-4 flex items-center gap-2">
          <FileText size={16} className="text-argus-accent-cyan" />
          <span className="text-xs font-mono text-argus-accent-cyan">ANALYZING SYNTAX...</span>
        </div>
      </div>
    ),
  },
  image: {
    type: 'Image Analysis',
    status: 'DETECTED',
    confidence: 99.2,
    artifacts: [
      { label: 'GAN Generation Artifacts', value: 'High', color: 'text-red-500' },
      { label: 'Inconsistent Lighting', value: 'Med', color: 'text-orange-500' },
      { label: 'Pixel Grid Irregularities', value: 'Detected', color: 'text-red-500' },
    ],
    visual: (
      <div className="relative w-full h-full bg-black/60 flex items-center justify-center">
        <div className="w-48 h-48 border-2 border-dashed border-white/20 rounded-lg flex items-center justify-center relative">
          <div className="absolute inset-0 border-2 border-red-500/60 rounded-lg animate-pulse" />
          <div className="text-xs text-red-500 font-mono absolute -top-3 left-2 bg-black px-1">FAKE: 99.2%</div>
          <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-red-500/10 to-transparent opacity-50" />
          <ImageIcon size={48} className="text-white/20" />
        </div>
      </div>
    ),
  },
  video: {
    type: 'Video Forensics',
    status: 'DETECTED',
    confidence: 94.8,
    artifacts: [
      { label: 'Temporal Consistency (Frame-to-Frame)', value: 'Failed', color: 'text-red-500' },
      { label: 'Lip-Sync Mismatch', value: 'Detected (offset > 40ms)', color: 'text-orange-500' },
      { label: 'Face Blending Boundaries', value: 'Visible', color: 'text-red-500' },
    ],
    visual: (
      <div className="relative w-full h-full bg-black/60 flex flex-col items-center justify-center p-4">
        <div className="w-full h-24 flex items-end gap-1 mb-4 opacity-80">
          {[40, 60, 45, 80, 95, 98, 92, 96, 85, 40, 30, 20].map((h, i) => (
            <div
              key={i}
              style={{ height: `${h}%` }}
              className={`flex-1 rounded-t-sm transition-all duration-500 ${h > 80 ? 'bg-red-500' : 'bg-green-500/50'}`}
            />
          ))}
        </div>
        <div className="w-full h-1 bg-white/10 rounded-full relative">
          <div className="absolute left-[60%] -top-1 w-2 h-3 bg-argus-accent-cyan" />
        </div>
        <div className="mt-2 text-xs font-mono text-gray-500 w-full flex justify-between">
          <span>00:00</span>
          <span className="text-red-500">Anomaly Detected at 00:04</span>
          <span>00:12</span>
        </div>
      </div>
    ),
  },
  audio: {
    type: 'Audio Spectrum',
    status: 'SYNTHETIC',
    confidence: 91.5,
    artifacts: [
      { label: 'Voice Cloning Signature', value: 'Match (ElevenLabs)', color: 'text-red-500' },
      { label: 'High-Freq Spectral Cutoff', value: 'Present', color: 'text-orange-500' },
      { label: 'Background Noise Floor', value: 'Unnaturally Silent', color: 'text-yellow-500' },
    ],
    visual: (
      <div className="relative w-full h-full bg-black/60 flex items-center justify-center">
        <div className="flex items-center gap-1">
          {[...Array(20)].map((_, i) => (
            <div
              key={i}
              className="w-2 bg-argus-accent-cyan rounded-full opacity-60 animate-pulse"
              style={{
                height: `${15 + Math.random() * 50}px`,
                animationDelay: `${i * 0.1}s`,
                animationDuration: `${0.5 + Math.random() * 0.5}s`,
              }}
            />
          ))}
        </div>
        <div className="absolute bottom-4 left-4 flex items-center gap-2">
          <Mic size={16} className="text-argus-accent-cyan" />
          <span className="text-xs font-mono text-argus-accent-cyan">ANALYZING SPECTRUM...</span>
        </div>
      </div>
    ),
  },
};

// ============== COMPONENT ==============

export default function LandingPage() {
  const [activeTab, setActiveTab] = useState<'text' | 'image' | 'video' | 'audio'>('text');
  const activeReport = SAMPLE_REPORTS[activeTab];

  return (
    <div className="min-h-screen text-white relative overflow-hidden" data-testid="landing-page">
      <ForensicBackground />

      <div className="relative z-10 container mx-auto px-4 py-8">

        {/* ═══════════════════════
            HERO SECTION
        ═══════════════════════ */}
        <section
          className="relative flex flex-col items-center text-center mt-8 md:mt-20 mb-12 md:mb-16 px-4"
          data-testid="hero-section"
        >
          {/* Argus Cyber Eye Logo */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.7 }}
            className="mb-8 relative z-10"
          >
            <div className="flex flex-col md:flex-row items-center justify-center gap-4 md:gap-6 mb-6">
              <div className="relative w-12 h-12 md:w-16 md:h-16 flex items-center justify-center shrink-0">
                <div className="absolute inset-0 border-2 border-argus-accent-cyan/30 rounded-full animate-[spin_10s_linear_infinite]" />
                <div className="absolute inset-1 border border-argus-accent-purple/50 rounded-full border-dashed animate-[spin_15s_linear_infinite_reverse]" />
                <div className="w-4 h-4 bg-argus-accent-cyan rounded-full shadow-[0_0_15px_rgba(56,189,248,0.8)] animate-pulse" />
              </div>
              <div className="text-2xl md:text-4xl font-bold font-mono tracking-tighter">
                ARGUS <span className="text-argus-accent-cyan">CORE</span>
              </div>
            </div>
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.8 }}
            className="text-2xl md:text-6xl lg:text-7xl font-bold tracking-tight mb-4 md:mb-8 max-w-5xl leading-snug md:leading-tight relative z-10"
          >
            Deepfake Detection <br />
            <span className="text-white text-xl md:text-5xl lg:text-6xl">
              Using Multi-Model AI Analysis
            </span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4, duration: 0.8 }}
            className="text-sm md:text-xl text-gray-400 max-w-2xl mb-8 md:mb-12 px-4 relative z-10"
          >
            Advanced forensic analysis powered by multi-modal AI to verify authenticity
            and detect manipulation in video, audio, and imagery.
          </motion.p>

          {/* CTA Button */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6, duration: 0.8 }}
            className="relative z-10"
          >
            <Link href="/analyze">
              <GlowButton data-testid="cta-button" onClick={() => playTransitionSound()}>
                <Upload size={20} className="text-white" />
                <span>Upload Media for Analysis</span>
              </GlowButton>
            </Link>
          </motion.div>
        </section>

        {/* ═══════════════════════
            HOW ARGUS WORKS
        ═══════════════════════ */}
        <section className="py-12 md:py-20 px-4">
          <div className="max-w-6xl mx-auto glass-panel p-6 md:p-12">
            <motion.h2
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-2xl md:text-3xl font-bold text-center mb-16"
            >
              How Argus Works
            </motion.h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative px-4">
              {/* Connecting Line (Desktop) */}
              <div className="hidden md:block absolute top-[3.5rem] left-[16%] right-[16%] h-px bg-gradient-to-r from-transparent via-argus-accent-cyan/30 to-transparent" />

              {PROCESS_STEPS.map((step, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.2 }}
                  className="flex flex-col items-center text-center relative z-10 group"
                >
                  <div className="relative mb-6">
                    {/* Outer rotating ring */}
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ repeat: Infinity, duration: 8, ease: 'linear' }}
                      className="absolute inset-0 w-28 h-28 rounded-full border border-dashed border-argus-accent-cyan/20"
                    />
                    
                    <motion.div
                      initial={{ opacity: 0 }}
                      whileInView={{ opacity: 1 }}
                      viewport={{ once: true }}
                      transition={{ delay: index * 0.15 + 0.3, duration: 0.5 }}
                      className="w-28 h-28 rounded-full bg-gradient-to-b from-argus-surface to-transparent border border-argus-surface flex items-center justify-center backdrop-blur-sm shadow-[inset_0_0_20px_rgba(56,189,248,0.05)] group-hover:shadow-[0_0_25px_rgba(56,189,248,0.3)] transition-shadow duration-500 relative overflow-hidden"
                    >
                      {/* Inner pulsing glow */}
                      <motion.div
                        animate={{ 
                          opacity: [0.3, 0.6, 0.3],
                          scale: [0.8, 1.2, 0.8]
                        }}
                        transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
                        className="absolute inset-0 bg-gradient-radial from-argus-accent-cyan/20 to-transparent"
                      />
                      
                      {/* Animated icon per step */}
                      {index === 0 && (
                        <motion.div 
                          animate={{ 
                            y: [0, -8, 0],
                            scale: [1, 1.1, 1]
                          }} 
                          transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
                          className="relative"
                        >
                          <motion.div
                            animate={{ opacity: [0, 1, 0] }}
                            transition={{ repeat: Infinity, duration: 1.5, delay: 0.5 }}
                            className="absolute -top-2 left-1/2 -translate-x-1/2 w-1 h-3 bg-argus-accent-cyan/50 rounded-full"
                          />
                          <step.icon size={36} className="text-argus-accent-cyan opacity-80" />
                        </motion.div>
                      )}
                      {index === 1 && (
                        <motion.div 
                          className="relative"
                          animate={{ rotate: [0, 5, -5, 0] }}
                          transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
                        >
                          <motion.div
                            animate={{ scale: [1, 1.5, 1], opacity: [0.5, 0, 0.5] }}
                            transition={{ repeat: Infinity, duration: 1.5 }}
                            className="absolute inset-0 bg-argus-accent-cyan/20 rounded-full"
                          />
                          <step.icon size={36} className="text-argus-accent-cyan opacity-80" />
                          {/* Scanning lines */}
                          <motion.div
                            animate={{ y: [-15, 15, -15], opacity: [0, 1, 0] }}
                            transition={{ repeat: Infinity, duration: 2 }}
                            className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-argus-accent-cyan to-transparent"
                          />
                        </motion.div>
                      )}
                      {index === 2 && (
                        <motion.div 
                          className="relative"
                          animate={{ scale: [1, 1.15, 1] }} 
                          transition={{ repeat: Infinity, duration: 2.5, ease: 'easeInOut' }}
                        >
                          <step.icon size={36} className="text-argus-accent-cyan opacity-80" />
                          {/* Checkmark pulse */}
                          <motion.div
                            animate={{ scale: [0.5, 1.5, 0.5], opacity: [1, 0, 1] }}
                            transition={{ repeat: Infinity, duration: 2 }}
                            className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 rounded-full"
                          />
                        </motion.div>
                      )}
                    </motion.div>
                    {/* Number Badge */}
                    <motion.div
                      initial={{ scale: 0 }}
                      whileInView={{ scale: 1 }}
                      viewport={{ once: true }}
                      transition={{ delay: index * 0.15 + 0.5, type: 'spring', stiffness: 300 }}
                      className="absolute -bottom-2 -right-2 bg-argus-bg border border-argus-accent-cyan/30 w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm text-argus-accent-cyan shadow-lg"
                    >
                      {index + 1}
                    </motion.div>
                  </div>

                  {/* Loading Bar for Step 2 */}
                  {index === 1 && (
                    <div className="w-24 h-1.5 bg-argus-surface rounded-full overflow-hidden mb-4 border border-white/5">
                      <motion.div
                        animate={{ x: ['-100%', '100%'] }}
                        transition={{ repeat: Infinity, duration: 1.5, ease: 'linear' }}
                        className="h-full w-1/2 bg-argus-accent-cyan shadow-[0_0_10px_rgb(56,189,248)]"
                      />
                    </div>
                  )}

                  <h3 className="text-lg font-bold mb-2 group-hover:text-argus-accent-cyan transition-colors">{step.title}</h3>
                  <p className="text-sm text-argus-muted max-w-xs leading-relaxed">{step.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* ═══════════════════════
            CORE FEATURES
        ═══════════════════════ */}
        <section className="py-12 md:py-20 px-4">
          <div className="max-w-6xl mx-auto glass-panel p-6 md:p-12">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-12"
            >
              <h2 className="text-2xl md:text-3xl font-bold mb-4">
                Multi-Modal Detection
              </h2>
              <p className="text-argus-muted max-w-xl mx-auto text-sm">
                Argus Core analyzes content across four modalities for comprehensive deepfake detection.
              </p>
            </motion.div>

            <motion.div
              variants={stagger}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true }}
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
            >
              {CORE_FEATURES.map((feature, index) => (
                <motion.div
                  key={feature.title}
                  variants={fadeUp}
                  className="glass-card p-6 flex flex-col items-center text-center group hover:border-white/20 hover:bg-white/[0.02] cursor-pointer transition-all duration-300"
                >
                  <motion.div
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 + 0.2, duration: 0.4 }}
                    whileHover={{ scale: 1.15 }}
                    className="w-16 h-16 rounded-2xl flex items-center justify-center mb-5 bg-white/5 border border-white/10 relative overflow-hidden"
                    style={{
                      boxShadow: `0 0 25px ${feature.glowColor}`,
                    }}
                  >
                    {/* Animated background glow */}
                    <motion.div
                      animate={{ 
                        opacity: [0.2, 0.5, 0.2],
                        scale: [0.8, 1.2, 0.8]
                      }}
                      transition={{ repeat: Infinity, duration: 2 + index * 0.5, ease: 'easeInOut' }}
                      className="absolute inset-0 rounded-2xl"
                      style={{
                        background: `radial-gradient(circle, ${feature.glowColor} 0%, transparent 70%)`
                      }}
                    />
                    
                    {/* Unique animation per feature */}
                    {feature.title === 'Text Analysis' && (
                      <motion.div 
                        className="relative" 
                        animate={{ opacity: [1, 0.6, 1] }} 
                        transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}
                      >
                        <feature.icon size={30} className={feature.color} />
                        {/* Typing cursor effect */}
                        <motion.div
                          animate={{ opacity: [0, 1, 0], height: ['4px', '12px', '4px'] }}
                          transition={{ repeat: Infinity, duration: 0.8 }}
                          className="absolute -right-1 bottom-0 w-0.5 bg-emerald-400 rounded-full"
                        />
                        {/* Floating letters effect */}
                        <motion.div
                          animate={{ y: [-5, -15, -5], opacity: [0, 1, 0] }}
                          transition={{ repeat: Infinity, duration: 2, delay: 0.3 }}
                          className="absolute -top-2 left-0 text-[8px] text-emerald-400 font-mono"
                        >
                          Aa
                        </motion.div>
                      </motion.div>
                    )}
                    {feature.title === 'Image Analysis' && (
                      <motion.div 
                        className="relative"
                        animate={{ scale: [1, 1.1, 1], opacity: [0.8, 1, 0.8] }} 
                        transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
                      >
                        <feature.icon size={30} className={feature.color} />
                        {/* Scan line effect */}
                        <motion.div
                          animate={{ y: [-12, 12, -12] }}
                          transition={{ repeat: Infinity, duration: 2, ease: 'linear' }}
                          className="absolute left-0 right-0 h-0.5 bg-gradient-to-r from-transparent via-sky-400/50 to-transparent"
                        />
                        {/* Corner markers */}
                        <motion.div
                          animate={{ opacity: [0.3, 1, 0.3] }}
                          transition={{ repeat: Infinity, duration: 1.5 }}
                          className="absolute -top-1 -left-1 w-2 h-2 border-l-2 border-t-2 border-sky-400"
                        />
                        <motion.div
                          animate={{ opacity: [0.3, 1, 0.3] }}
                          transition={{ repeat: Infinity, duration: 1.5, delay: 0.5 }}
                          className="absolute -bottom-1 -right-1 w-2 h-2 border-r-2 border-b-2 border-sky-400"
                        />
                      </motion.div>
                    )}
                    {feature.title === 'Audio Analysis' && (
                      <motion.div 
                        className="relative flex items-center gap-0.5"
                      >
                        {/* Sound wave bars */}
                        {[0, 1, 2, 3, 4].map((i) => (
                          <motion.div
                            key={i}
                            animate={{ 
                              height: [4, 16 - i * 2, 4],
                              opacity: [0.5, 1, 0.5]
                            }}
                            transition={{ 
                              repeat: Infinity, 
                              duration: 0.8 + i * 0.1,
                              delay: i * 0.1
                            }}
                            className="w-1 bg-purple-400 rounded-full"
                            style={{ height: 4 }}
                          />
                        ))}
                        <feature.icon size={24} className={`${feature.color} ml-1`} />
                      </motion.div>
                    )}
                    {feature.title === 'Video Analysis' && (
                      <motion.div className="relative">
                        <motion.div
                          animate={{ scale: [1, 1.05, 1] }}
                          transition={{ repeat: Infinity, duration: 1.5 }}
                        >
                          <feature.icon size={30} className={feature.color} />
                        </motion.div>
                        {/* Recording indicator */}
                        <motion.div
                          animate={{ opacity: [1, 0.3, 1], scale: [1, 1.2, 1] }}
                          transition={{ repeat: Infinity, duration: 1.2 }}
                          className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-red-500 rounded-full shadow-[0_0_6px_rgba(239,68,68,0.8)]"
                        />
                        {/* Play button pulse */}
                        <motion.div
                          animate={{ scale: [0.8, 1.2, 0.8], opacity: [0.5, 0, 0.5] }}
                          transition={{ repeat: Infinity, duration: 2 }}
                          className="absolute inset-0 flex items-center justify-center"
                        >
                          <div className="w-0 h-0 border-l-[6px] border-l-orange-400/50 border-t-[4px] border-t-transparent border-b-[4px] border-b-transparent ml-1" />
                        </motion.div>
                      </motion.div>
                    )}
                  </motion.div>
                  <h3 className="text-lg font-semibold mb-2 group-hover:text-argus-accent-cyan transition-colors">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-argus-muted leading-relaxed max-w-xs">
                    {feature.description}
                  </p>
                </motion.div>
              ))}
            </motion.div>
          </div>
        </section>

        {/* ═══════════════════════
            SAMPLE REPORT PREVIEW
        ═══════════════════════ */}
        <section className="py-12 md:py-24 px-4 relative">
          <div className="max-w-6xl mx-auto glass-panel p-6 md:p-12">
            <div className="mb-12 text-center">
              <h2 className="text-2xl md:text-3xl font-bold mb-4">
                Deep Forensic Analysis
              </h2>
              <p className="text-argus-muted max-w-xl mx-auto text-sm">
                Interactive preview of Argus Core&apos;s multi-modal forensic breakdown.
              </p>
            </div>

            {/* Tabs */}
            <div className="flex justify-start md:justify-center gap-4 mb-8 overflow-x-auto pb-4 md:pb-0 px-2 scrollbar-hide">
              {(['text', 'image', 'video', 'audio'] as const).map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`
                    relative px-6 py-2 rounded-full flex items-center gap-2 text-sm font-medium transition-all duration-300 cursor-pointer whitespace-nowrap
                    ${activeTab === tab ? 'bg-slate-700 text-white shadow-lg' : 'bg-transparent text-gray-400 hover:text-white'}
                  `}
                >
                  {tab === 'image' && <ImageIcon size={18} />}
                  {tab === 'video' && <Video size={18} />}
                  {tab === 'audio' && <Mic size={18} />}
                  {tab === 'text' && <FileText size={18} />}
                  <span className="capitalize">{tab}</span>

                  {activeTab === tab && (
                    <motion.div
                      layoutId="activeTabGlow"
                      className="absolute inset-0 rounded-full shadow-[0_0_20px_rgba(255,255,255,0.15)]"
                      transition={{ duration: 0.3 }}
                    />
                  )}
                </button>
              ))}
            </div>

            {/* Report Card */}
            <div className="bg-argus-surface/80 backdrop-blur-xl border border-white/10 rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-2 min-h-[350px] sm:min-h-[500px]">
              {/* Visual Side */}
              <div className="bg-black/20 p-4 sm:p-6 lg:p-8 border-b lg:border-b-0 lg:border-r border-white/10 relative">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 1.05 }}
                    transition={{ duration: 0.4 }}
                    className="w-full h-full rounded-xl overflow-hidden border border-white/5 relative min-h-[250px]"
                  >
                    {activeReport.visual}

                    {/* Overlay Stats */}
                    <div className="absolute top-4 right-4 bg-black/80 backdrop-blur border border-white/10 rounded px-3 py-1.5 flex items-center gap-2">
                      <Activity size={14} className="text-argus-accent-cyan" />
                      <span className="text-xs font-mono text-gray-300">CONFIDENCE: {activeReport.confidence}%</span>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Data Side */}
              <div className="p-4 sm:p-6 lg:p-8 flex flex-col justify-center">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    transition={{ duration: 0.3 }}
                  >
                    <div className="flex items-center justify-between mb-8">
                      <div>
                        <h3 className="text-2xl font-bold mb-1">{activeReport.type}</h3>
                        <div className="flex items-center gap-2 text-sm text-gray-400">
                          <Fingerprint size={16} />
                          <span>Analyzed by Argus Core v1.0</span>
                        </div>
                      </div>
                      <div className="px-4 py-2 rounded-lg bg-red-500/10 border border-red-500/30 text-red-500 font-mono font-bold text-sm">
                        {activeReport.status}
                      </div>
                    </div>

                    <div className="space-y-6">
                      <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Detected Anomalies</h4>
                      <div className="space-y-4">
                        {activeReport.artifacts.map((item, idx) => (
                          <div key={idx} className="bg-white/5 rounded-lg p-4 flex items-center justify-between border border-white/5 hover:border-white/15 hover:bg-white/10 cursor-pointer transition-colors duration-300">
                            <div className="flex items-center gap-3">
                              <AlertTriangle size={18} className="text-gray-500" />
                              <span className="text-gray-200 text-sm">{item.label}</span>
                            </div>
                            <span className={`text-sm font-mono font-bold ${item.color}`}>
                              {item.value}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="mt-8 pt-6 border-t border-white/10 flex items-center justify-between text-sm text-gray-500">
                      <span>Processing Time: &lt;1.2s</span>
                      <div className="flex items-center gap-2 text-green-500">
                        <CheckCircle size={16} />
                        <span>Verified</span>
                      </div>
                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </section>

      </div>
    </div>
  );
}
