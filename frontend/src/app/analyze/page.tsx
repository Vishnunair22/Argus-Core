/**
 * Argus Core - Analyze Page
 * =========================
 * Upload page with glassmorphism modal, Framer Motion transitions, and sound effects.
 *
 * Flow: Modal auto-opens → Upload file → Shows file info + Change/Begin buttons → Submit → Navigate
 */

'use client';

import { useState, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Upload, X, FileVideo, FileAudio, ImageIcon, CheckCircle, ArrowRight, RefreshCw, File as FileIcon } from 'lucide-react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { ForensicBackground } from '@/components/ui/ForensicBackground';
import { GlowButton } from '@/components/ui/GlowButton';
import { UploadZone } from '@/components/upload/UploadZone';
import { useUploadStore } from '@/store/uploadStore';
import { useAnalysis, DEFAULT_ANALYSIS_OPTIONS } from '@/hooks/useAnalysis';
import { playTransitionSound, playCompletionSound } from '@/utils/audio';
import { useAudioUX } from '@/hooks/useAudioUX';

// ============== ANIMATION VARIANTS ==============

const backdropVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1 },
  exit: { opacity: 0, transition: { delay: 0.1 } },
};

const modalVariants = {
  hidden: { opacity: 0, scale: 0.9, y: 40 },
  visible: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: { type: 'spring' as const, stiffness: 300, damping: 30 },
  },
  exit: {
    opacity: 0,
    scale: 0.95,
    y: 20,
    transition: { duration: 0.2, ease: 'easeIn' as const },
  },
};

// ============== HELPERS ==============

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getFileCategory(type: string): { label: string; color: string } {
  if (type.startsWith('video/')) return { label: 'Video', color: 'text-orange-400' };
  if (type.startsWith('audio/')) return { label: 'Audio', color: 'text-purple-400' };
  if (type.startsWith('image/')) return { label: 'Image', color: 'text-sky-400' };
  return { label: 'File', color: 'text-slate-400' };
}

function getFileIcon(type: string) {
  if (type.startsWith('video/')) return FileVideo;
  if (type.startsWith('audio/')) return FileAudio;
  if (type.startsWith('image/')) return ImageIcon;
  return FileIcon;
}

// ============== COMPONENT ==============

export default function AnalyzePage() {
  const router = useRouter();
  const { file, reset } = useUploadStore();
  const { submitAnalysis } = useAnalysis();
  const [isModalOpen, setIsModalOpen] = useState(true);
  const [showSuccess, setShowSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  // Audio Feedback
  const { playClick, playSuccess } = useAudioUX();

  // Play success sound when file is selected
  useEffect(() => {
    if (file && isModalOpen) {
      playCompletionSound();
      setShowSuccess(true);
      setSubmitError(null);
      const timeout = setTimeout(() => setShowSuccess(false), 1200);
      return () => clearTimeout(timeout);
    }
  }, [file, isModalOpen]);

  const closeModal = useCallback(() => {
    playTransitionSound();
    setIsModalOpen(false);
    reset();
    router.push('/');
  }, [reset, router]);

  const handleBackdropClick = useCallback((e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      closeModal();
    }
  }, [closeModal]);

  // Escape key closes modal
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isModalOpen) closeModal();
    };
    document.addEventListener('keydown', handleEsc);
    return () => document.removeEventListener('keydown', handleEsc);
  }, [isModalOpen, closeModal]);

  const handleFileSelect = useCallback(() => {
    // File is set in store by UploadZone
  }, []);

  const handleChangeUpload = useCallback(() => {
    playTransitionSound();
    reset();
    setSubmitError(null);
  }, [reset]);

  const handleBeginAnalysis = useCallback(async () => {
    if (!file || isSubmitting) return;

    setIsSubmitting(true);
    setSubmitError(null);

    try {
      playClick(); // Button click feedback
      playTransitionSound();
      const result = await submitAnalysis.mutateAsync({
        file,
        options: DEFAULT_ANALYSIS_OPTIONS,
      });
      playCompletionSound();
      playSuccess(); // Upload success sound

      // Trigger cinematic exit transition
      setIsTransitioning(true);

      // Wait for animation to finish before routing
      setTimeout(() => {
        router.push(`/analysis/${result.analysis_id}`);
      }, 400);

    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Analysis failed. Please try again.');
      setIsSubmitting(false);
    }
  }, [file, isSubmitting, submitAnalysis, router, playClick, playSuccess]);

  // File info for display
  const fileCategory = file ? getFileCategory(file.type) : null;
  const FileTypeIcon = file ? getFileIcon(file.type) : null;

  return (
    <div
      className="min-h-screen text-white relative overflow-hidden"
      data-testid="analyze-page"
    >
      <ForensicBackground />

      <div className={`relative z-10 transition-all duration-300 ${isModalOpen ? 'blur-sm scale-[0.99] pointer-events-none' : ''}`}>
        {/* Header */}
        <header className="sticky top-0 z-50 border-b border-white/10 bg-background/80 backdrop-blur-xl">
          <div className="container flex h-16 items-center justify-between">
            <Link href="/">
              <motion.button
                whileHover={{ x: -3 }}
                whileTap={{ scale: 0.95 }}
                className="flex items-center gap-2 text-sm text-muted-foreground hover:text-white transition-colors cursor-pointer"
              >
                <ArrowLeft className="h-4 w-4" />
                Back
              </motion.button>
            </Link>

            <Link href="/">
              <div className="flex items-center gap-2 font-bold text-lg">
                <div className="relative w-6 h-6 flex items-center justify-center">
                  <div className="absolute inset-0 border border-argus-accent-cyan/30 rounded-full animate-[spin_10s_linear_infinite]" />
                  <div className="w-2 h-2 bg-argus-accent-cyan rounded-full shadow-[0_0_8px_rgba(56,189,248,0.8)]" />
                </div>
                <span className="font-mono tracking-tight">
                  ARGUS <span className="text-argus-accent-cyan">CORE</span>
                </span>
              </div>
            </Link>
          </div>
        </header>

        <main className="container py-20 text-center">
          <h2 className="text-3xl font-bold mb-4">Deepfake Detection Analysis</h2>
          <p className="text-muted-foreground mb-8">Upload a file to begin forensic analysis</p>
          <GlowButton onClick={() => { playTransitionSound(); setIsModalOpen(true); }}>
            <Upload size={20} />
            <span>Open Upload</span>
          </GlowButton>
        </main>
      </div>

      {/* ═══════════════════════
          UPLOAD MODAL
      ═══════════════════════ */}
      <AnimatePresence>
        {isModalOpen && (
          <motion.div
            key="upload-modal-backdrop"
            variants={backdropVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onMouseDown={handleBackdropClick}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 backdrop-blur-md"
          >
            <motion.div
              key="upload-modal-content"
              variants={modalVariants}
              initial="hidden"
              animate={isTransitioning ? { scale: 0.95, y: -50, opacity: 0, filter: 'blur(10px)', transition: { duration: 0.4, ease: 'easeIn' } } : "visible"}
              exit="exit"
              className="w-full max-w-2xl max-h-[85vh] overflow-y-auto rounded-3xl bg-white/[0.03] backdrop-blur-3xl border border-white/10 shadow-[0_0_80px_-20px_rgba(56,189,248,0.25),inset_0_1px_0_rgba(255,255,255,0.05)] relative"
              onMouseDown={(e) => e.stopPropagation()}
            >
              {/* Close button */}
              <motion.button
                whileHover={{ scale: 1.1, rotate: 90 }}
                whileTap={{ scale: 0.9 }}
                onClick={closeModal}
                className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-white/5 backdrop-blur-sm border border-white/10 flex items-center justify-center text-slate-400 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                aria-label="Close upload modal"
              >
                <X size={16} />
              </motion.button>

              {/* Modal Body */}
              <div className="p-6 pt-8 relative min-h-[320px]">
                <AnimatePresence mode="wait">
                  {!file ? (
                    /* ── UPLOAD STATE ── */
                    <motion.div
                      key="upload-state"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.25 }}
                    >
                      <UploadZone onFileSelect={handleFileSelect} />

                      <p className="text-center text-[11px] text-slate-500 mt-4">
                        Max file size: 500MB · Max video duration: 5 min
                      </p>
                    </motion.div>
                  ) : (
                    /* ── FILE SELECTED STATE ── */
                    <motion.div
                      key="file-selected-state"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.3 }}
                      className="flex flex-col items-center pt-4"
                    >
                      {/* Success icon */}
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: 'spring' as const, stiffness: 400, damping: 15 }}
                        className="w-16 h-16 rounded-full bg-green-500/10 border border-green-500/20 flex items-center justify-center mb-6"
                      >
                        <CheckCircle size={32} className="text-green-400" />
                      </motion.div>

                      <h3 className="text-lg font-semibold text-white mb-1">File Ready</h3>
                      <p className="text-xs text-slate-400 mb-6">Your file has been validated and is ready for analysis</p>

                      {/* File Info Card */}
                      <div className="w-full rounded-2xl bg-white/[0.04] border border-white/10 p-5 mb-8">
                        <div className="flex items-center gap-4">
                          {/* File type icon */}
                          <div className={`w-12 h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0`}>
                            {FileTypeIcon && <FileTypeIcon size={24} className={fileCategory?.color || 'text-slate-400'} />}
                          </div>

                          {/* File details */}
                          <div className="flex-1 min-w-0">
                            <p className="text-white font-medium truncate text-sm mb-1.5">
                              {file.name}
                            </p>
                            <div className="flex items-center gap-3 text-xs text-slate-400">
                              <span className={`px-2 py-0.5 rounded-full bg-white/5 border border-white/10 font-medium ${fileCategory?.color}`}>
                                {fileCategory?.label}
                              </span>
                              <span>{formatFileSize(file.size)}</span>
                              <span className="text-slate-600">·</span>
                              <span>{file.type.split('/')[1]?.toUpperCase() || 'FILE'}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Error message */}
                      {submitError && (
                        <motion.p
                          initial={{ opacity: 0, y: -5 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="text-red-400 text-sm mb-4 px-4 py-2.5 rounded-xl bg-red-500/10 border border-red-500/20 w-full text-center"
                        >
                          {submitError}
                        </motion.p>
                      )}

                      {/* Action Buttons */}
                      <div className="flex items-center gap-3 w-full mt-2">
                        {/* Change Upload */}
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={handleChangeUpload}
                          disabled={isSubmitting}
                          className="flex-[1] flex items-center justify-center gap-2 h-12 px-5 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 backdrop-blur-md border border-white/10 text-slate-200 hover:text-white transition-all duration-300 text-sm font-medium shadow-lg cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <RefreshCw size={16} />
                          <span>Change Upload</span>
                        </motion.button>

                        {/* Begin Analysis */}
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={handleBeginAnalysis}
                          disabled={isSubmitting}
                          className="flex-[1.5] flex items-center justify-center gap-2 h-12 px-6 rounded-xl bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-400 hover:to-blue-500 text-white font-semibold text-base shadow-[0_0_20px_-5px_rgba(56,189,248,0.5)] hover:shadow-[0_0_30px_-5px_rgba(56,189,248,0.6)] transition-all duration-300 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                          {isSubmitting ? (
                            <>
                              <motion.div
                                animate={{ rotate: 360 }}
                                transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                                className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                              />
                              <span>Analyzing...</span>
                            </>
                          ) : (
                            <>
                              <span>Begin Analysis</span>
                              <ArrowRight size={18} />
                            </>
                          )}
                        </motion.button>
                      </div>

                      <p className="text-[11px] text-slate-500 mt-5">
                        Analysis typically takes 15–60 seconds
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
