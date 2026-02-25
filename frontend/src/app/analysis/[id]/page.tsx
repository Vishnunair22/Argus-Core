/**
 * Argus Core - Analysis Results Page
 * ===================================
 * Redesigned with scanner animation, shimmer text, forensic glass theme.
 * 
 * States: Loading → Progress (scanner + shimmer) → Completed / Failed
 */

'use client';

import { useEffect, useMemo, useCallback, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  RefreshCw,
  Download,
  Share2,
  AlertCircle,
  CheckCircle2,
  XCircle,
  FileVideo,
  FileAudio,
  FileImage,
  FileText,
  Info,
  Wifi,
  WifiOff,
  ArrowRight,
  ScanLine,
  Activity,
  Database,
  BarChart2,
  Zap,
  History
} from 'lucide-react';
import { useAudioUX } from '@/hooks/useAudioUX';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { ForensicBackground } from '@/components/ui/ForensicBackground';

// Hooks
import { useWebSocket } from '@/hooks/useWebSocket';
import { useAnalysisDetail } from '@/hooks/useAnalysisDetail';
import { useProgressStore, selectProgress, STAGE_LABELS } from '@/store/progressStore';
import { useUploadStore } from '@/store/uploadStore';

// Components
import { AnalysisTimeline } from '@/components/analysis/AnalysisTimeline';
import { XAIExplanationPanel } from '@/components/xai';
import { ExportModal } from '@/components/results/ExportModal';
import { HistoryPanel } from '@/components/results/HistoryPanel';

// Types
import type { AnalysisStatus, Verdict, TrustScore } from '@/types/analysis';

// ============== TYPES ==============

interface AnalysisPageProps {
  params: {
    id: string;
  };
}

// ============== VERDICT CONFIG ==============

interface VerdictConfig {
  label: string;
  description: string;
  color: string;
  bgColor: string;
  borderColor: string;
  icon: React.ComponentType<{ className?: string }>;
}

const VERDICT_CONFIGS: Record<Verdict, VerdictConfig> = {
  authentic: {
    label: 'Authentic',
    description: 'High confidence that this content is authentic',
    color: 'text-green-400',
    bgColor: 'bg-green-500/10',
    borderColor: 'border-green-500/30',
    icon: CheckCircle2,
  },
  likely_authentic: {
    label: 'Likely Authentic',
    description: 'Content appears authentic with minor concerns',
    color: 'text-lime-400',
    bgColor: 'bg-lime-500/10',
    borderColor: 'border-lime-500/30',
    icon: CheckCircle2,
  },
  uncertain: {
    label: 'Uncertain',
    description: 'Analysis inconclusive - manual review recommended',
    color: 'text-yellow-400',
    bgColor: 'bg-yellow-500/10',
    borderColor: 'border-yellow-500/30',
    icon: AlertCircle,
  },
  likely_fake: {
    label: 'Likely Fake',
    description: 'Content shows signs of manipulation',
    color: 'text-orange-400',
    bgColor: 'bg-orange-500/10',
    borderColor: 'border-orange-500/30',
    icon: AlertCircle,
  },
  fake: {
    label: 'Fake',
    description: 'High confidence that this content is manipulated',
    color: 'text-red-400',
    bgColor: 'bg-red-500/10',
    borderColor: 'border-red-500/30',
    icon: XCircle,
  },
};

// ============== HELPERS ==============

function getScoreColor(score: number): string {
  if (score >= 80) return 'text-green-400';
  if (score >= 60) return 'text-lime-400';
  if (score >= 40) return 'text-yellow-400';
  if (score >= 20) return 'text-orange-400';
  return 'text-red-400';
}

function getScoreBarColor(score: number): string {
  if (score >= 80) return 'from-green-500 to-emerald-400';
  if (score >= 60) return 'from-lime-500 to-green-400';
  if (score >= 40) return 'from-yellow-500 to-amber-400';
  if (score >= 20) return 'from-orange-500 to-amber-400';
  return 'from-red-500 to-rose-400';
}

function formatDate(dateString: string | undefined): string {
  if (!dateString) return 'N/A';
  try { return new Date(dateString).toLocaleString(); } catch { return dateString; }
}

function formatDuration(seconds: number | undefined): string {
  if (seconds === undefined) return 'N/A';
  if (seconds < 60) return `${seconds.toFixed(1)}s`;
  const mins = Math.floor(seconds / 60);
  const secs = (seconds % 60).toFixed(0);
  return `${mins}m ${secs}s`;
}

// ============== SHIMMER TEXT COMPONENT ==============

function ShimmerText({ text, className = '' }: { text: string; className?: string }) {
  return (
    <span className={`relative inline-block ${className}`}>
      <motion.span
        animate={{ opacity: [0.4, 1, 0.4] }}
        transition={{ repeat: Infinity, duration: 1.5, ease: 'easeInOut' }}
        className="text-argus-accent-cyan drop-shadow-[0_0_8px_rgba(56,189,248,0.6)]"
      >
        {text}
      </motion.span>
    </span>
  );
}

// ============== SCANNER PREVIEW COMPONENT ==============

function ScannerPreview({ preview, fileType }: { preview: string | null; fileType?: string | null }) {
  const isVideo = fileType?.startsWith('video/');

  return (
    <div className="relative w-full max-w-md mx-auto aspect-video rounded-2xl overflow-hidden border border-white/10 bg-slate-900/50 shadow-[0_0_40px_-10px_rgba(56,189,248,0.15)]">
      {/* File Preview */}
      {preview ? (
        isVideo ? (
          <video
            src={preview}
            className="w-full h-full object-cover opacity-70"
            autoPlay
            loop
            muted
            playsInline
          />
        ) : (
          <img
            src={preview}
            alt="File preview"
            className="w-full h-full object-cover opacity-70"
          />
        )
      ) : (
        <div className="w-full h-full flex items-center justify-center bg-slate-900/80">
          <ScanLine size={48} className="text-slate-700" />
        </div>
      )}

      {/* Scanner Line - sweeps top to bottom */}
      <motion.div
        animate={{ top: ['0%', '95%', '0%'] }}
        transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
        className="absolute left-0 right-0 h-0.5 z-10"
      >
        <div className="w-full h-px bg-argus-accent-cyan shadow-[0_0_15px_4px_rgba(56,189,248,0.8),0_0_40px_8px_rgba(56,189,248,0.3)]" />
        {/* Glow area below line */}
        <div className="w-full h-8 bg-gradient-to-b from-argus-accent-cyan/20 to-transparent" />
      </motion.div>

      {/* Corner brackets */}
      <div className="absolute top-2 left-2 w-4 h-4 border-l-2 border-t-2 border-argus-accent-cyan/50" />
      <div className="absolute top-2 right-2 w-4 h-4 border-r-2 border-t-2 border-argus-accent-cyan/50" />
      <div className="absolute bottom-2 left-2 w-4 h-4 border-l-2 border-b-2 border-argus-accent-cyan/50" />
      <div className="absolute bottom-2 right-2 w-4 h-4 border-r-2 border-b-2 border-argus-accent-cyan/50" />

      {/* Scanline overlay */}
      <div className="absolute inset-0 pointer-events-none opacity-10 bg-[repeating-linear-gradient(0deg,transparent,transparent_2px,rgba(255,255,255,0.03)_2px,rgba(255,255,255,0.03)_4px)]" />

      {/* SCANNING label */}
      <motion.div
        animate={{ opacity: [0.5, 1, 0.5] }}
        transition={{ repeat: Infinity, duration: 1.5 }}
        className="absolute top-3 right-3 px-2 py-0.5 bg-red-500/20 border border-red-500/40 rounded text-[10px] font-mono text-red-400 tracking-wider"
      >
        ● SCANNING
      </motion.div>
    </div>
  );
}

// ============== NEON PROGRESS BAR ==============

function NeonProgressBar({ progress, status }: { progress: number; status: string }) {
  return (
    <div className="w-full space-y-3">
      <div className="flex items-center justify-between text-xs font-medium">
        <ShimmerText text={status} />
        <span className="text-white font-mono tabular-nums">{Math.round(progress)}%</span>
      </div>
      <div className="h-2 w-full bg-slate-800/80 border border-white/5 rounded-full overflow-hidden">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${progress}%` }}
          transition={{ duration: 0.6, ease: 'easeOut' }}
          className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-blue-500 to-argus-accent-cyan shadow-[0_0_20px_rgba(56,189,248,0.6)] relative"
        >
          <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full blur-[3px] opacity-80" />
        </motion.div>
      </div>
    </div>
  );
}

// ============== FORENSIC HEADER ==============

function ForensicHeader({ analysisId }: { analysisId: string }) {
  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-background/80 backdrop-blur-xl">
      <div className="container flex h-16 items-center justify-between">
        <div className="flex items-center gap-4 lg:border-r border-white/10 pr-4">
          <Link href="/">
            <div className="flex items-center gap-2 font-bold text-lg">
              <div className="relative w-6 h-6 flex items-center justify-center">
                <div className="absolute inset-0 border border-blue-500/30 rounded-full animate-[spin_10s_linear_infinite]" />
                <div className="w-2 h-2 bg-blue-500 rounded-full shadow-[0_0_8px_rgba(59,130,246,0.8)]" />
              </div>
              <span className="font-mono tracking-tight hidden sm:block">
                ARGUS <span className="text-blue-500">CORE</span>
              </span>
            </div>
          </Link>
        </div>

        <div className="flex flex-1 items-center gap-4 pl-0 lg:pl-4 overflow-hidden">
          <div className="hidden sm:block overflow-hidden">
            <h1 className="text-sm font-semibold text-slate-300">Analysis ID</h1>
            <p className="text-xs text-slate-500 font-mono break-all">{analysisId}</p>
          </div>
        </div>
      </div>
    </header>
  );
}

// ============== MAIN COMPONENT ==============

export default function AnalysisPage({ params }: AnalysisPageProps) {
  const { id: analysisId } = params;
  const router = useRouter();
  const { preview, file, reset } = useUploadStore();
  const [showResults, setShowResults] = useState(false);

  // Navigation State
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isExportOpen, setIsExportOpen] = useState(false);

  // Artificial delay to guarantee animation time
  useEffect(() => {
    const timer = setTimeout(() => setShowResults(true), 3000);
    return () => clearTimeout(timer);
  }, []);

  // WebSocket
  const { isConnected: wsConnected, error: wsError, reconnect: wsReconnect } = useWebSocket(analysisId);

  // Progress Store
  const progress = useProgressStore(selectProgress(analysisId));

  // API Data
  const { analysis, detail, isLoading, error: apiError, refetch, isComplete, isFailed, isInProgress } = useAnalysisDetail(analysisId);

  // State for rendering control and audio playback
  const [mounted, setMounted] = useState(false);
  const { playReveal } = useAudioUX();

  useEffect(() => {
    setMounted(true);
  }, []);

  // Play reveal sound when analysis data successfully loads
  useEffect(() => {
    if (analysis || detail) {
      // Small timeout to allow the suspense/loader to fade and UI to actually render
      const timer = setTimeout(() => {
        playReveal();
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [analysis, detail, playReveal]);

  // Current status
  const currentStatus: AnalysisStatus = useMemo(() => {
    if (progress.status && progress.status !== 'pending') return progress.status;
    return analysis?.status || 'pending';
  }, [progress.status, analysis?.status]);

  // Verdict config
  const verdictConfig = useMemo(() => {
    const verdict = analysis?.verdict || detail?.verdict;
    return verdict ? VERDICT_CONFIGS[verdict] : null;
  }, [analysis?.verdict, detail?.verdict]);

  // Trust score
  const trustScore = useMemo(() => {
    return analysis?.trust_score || detail?.trust_score;
  }, [analysis?.trust_score, detail?.trust_score]);

  // Progress percentage
  const progressPercent = useMemo(() => {
    return progress.progressPercent ?? 0;
  }, [progress.progressPercent]);

  // Progress status text
  const progressStatusText = useMemo(() => {
    if (progress.currentStage) {
      const label = STAGE_LABELS[progress.currentStage as AnalysisStatus] || progress.currentStage;
      return label;
    }
    return 'Initializing Argus Core...';
  }, [progress.currentStage]);

  // Handlers
  const handleRefresh = useCallback(async () => {
    await refetch();
    if (!wsConnected) wsReconnect();
  }, [refetch, wsConnected, wsReconnect]);

  const handleHomeReset = useCallback(() => {
    reset();
    router.push('/');
  }, [reset, router]);

  const handleAnalyzeAgain = useCallback(() => {
    reset();
    router.push('/analyze');
  }, [reset, router]);

  // ============== LOADING STATE ==============

  if (isLoading && !progress.status) {
    return (
      <div className="min-h-screen text-white relative" data-testid="analysis-page">
        <ForensicBackground />
        <div className="relative z-10">
          <ForensicHeader analysisId={analysisId} />
          <main className="container py-12">
            <div className="mx-auto max-w-2xl text-center">
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 2, ease: 'linear' }}
                className="w-12 h-12 border-2 border-argus-accent-cyan/30 border-t-argus-accent-cyan rounded-full mx-auto mb-6"
              />
              <ShimmerText text="Loading analysis data..." className="text-sm" />
            </div>
          </main>
        </div>
      </div>
    );
  }

  // ============== ERROR STATE ==============

  if (apiError && !analysis && !progress.status) {
    return (
      <div className="min-h-screen text-white relative" data-testid="analysis-page">
        <ForensicBackground />
        <div className="relative z-10">
          <ForensicHeader analysisId={analysisId} />
          <main className="container py-12">
            <div className="mx-auto max-w-lg">
              <div className="glass-panel p-8 text-center">
                <XCircle size={48} className="text-red-400 mx-auto mb-4" />
                <h2 className="text-xl font-bold mb-2">Error Loading Analysis</h2>
                <p className="text-sm text-slate-400 mb-6">{apiError.message || 'Failed to load analysis data.'}</p>
                <div className="flex gap-3 justify-center">
                  <Button onClick={handleRefresh} size="sm" className="gap-2 bg-slate-800/80 hover:bg-slate-700 hover:border-white/20 border border-white/10 text-white transition-all duration-300">
                    <RefreshCw className="h-4 w-4" /> Retry
                  </Button>
                  <Button onClick={handleHomeReset} size="sm" className="gap-2 bg-gradient-to-r from-slate-800 to-slate-900 hover:from-blue-900 hover:to-indigo-900 border border-blue-500/30 hover:border-blue-400/80 shadow-[0_0_10px_rgba(59,130,246,0.1)] hover:shadow-[0_0_20px_rgba(59,130,246,0.4)] text-slate-200 hover:text-white backdrop-blur-xl transition-all duration-300">
                    <ArrowLeft className="h-4 w-4 text-blue-400" /> Go to Home
                  </Button>
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  // ============== PROGRESS STATE — THE STAR ==============

  if (isInProgress || !showResults || (currentStatus !== 'completed' && currentStatus !== 'failed')) {
    return (
      <div className="min-h-screen text-white relative" data-testid="analysis-page">
        <ForensicBackground />
        <div className="relative z-10">
          <ForensicHeader analysisId={analysisId} />

          <main className="container py-8 md:py-12">
            <div className="mx-auto max-w-2xl space-y-8" data-testid="analysis-progress">
              {/* Title */}
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center">
                <h2 className="text-2xl md:text-3xl font-bold tracking-tight mb-2">
                  Analyzing Media
                </h2>
                <p className="text-sm text-slate-400">
                  Argus is scanning your file for deepfake indicators
                </p>
              </motion.div>

              {/* Scanner Preview */}
              <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2 }}>
                <ScannerPreview preview={preview} fileType={file?.type} />
              </motion.div>

              {/* Progress Bar */}
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }} className="glass-panel p-6">
                <NeonProgressBar progress={progressPercent} status={progressStatusText} />
              </motion.div>

              {/* Pipeline Stages */}
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="glass-panel p-5">
                <AnalysisTimeline analysisId={analysisId} showEstimates />
              </motion.div>

              {/* Connection Status */}
              <div className="flex items-center justify-center gap-4 text-xs text-slate-500">
                <div className="flex items-center gap-2">
                  {wsConnected ? (
                    <><Wifi size={12} className="text-green-400" /><span className="text-green-400">Connected</span></>
                  ) : (
                    <><WifiOff size={12} className="text-yellow-400 animate-pulse" /><span>Connecting...</span></>
                  )}
                </div>
                {wsError && (
                  <button onClick={wsReconnect} className="text-argus-accent-cyan hover:underline cursor-pointer">
                    Reconnect
                  </button>
                )}
                <span className="text-slate-600">·</span>
                <span className="font-mono text-[10px]">{analysisId.slice(0, 8)}</span>
              </div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  // ============== FAILED STATE ==============

  if (isFailed || currentStatus === 'failed') {
    return (
      <div className="min-h-screen text-white relative" data-testid="analysis-page">
        <ForensicBackground />
        <div className="relative z-10">
          <ForensicHeader analysisId={analysisId} />
          <main className="container py-12">
            <div className="mx-auto max-w-2xl space-y-6">
              <div className="glass-panel p-6">
                <AnalysisTimeline analysisId={analysisId} compact />
              </div>

              <div className="glass-panel p-8 text-center">
                <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring' as const, stiffness: 300 }}>
                  <XCircle size={48} className="text-red-400 mx-auto mb-4" />
                </motion.div>
                <h2 className="text-xl font-bold mb-2">Analysis Failed</h2>
                <p className="text-sm text-slate-400 mb-6 max-w-md mx-auto">
                  {progress.errorMessage || analysis?.explanation?.summary || 'Processing could not be completed.'}
                </p>
                {progress.errorCode && (
                  <p className="text-[11px] text-slate-600 mb-4 font-mono">Error: {progress.errorCode}</p>
                )}
                <div className="flex gap-3 justify-center">
                  <Button onClick={handleHomeReset} size="sm" className="gap-2 bg-gradient-to-r from-slate-800 to-slate-900 hover:from-blue-900 hover:to-indigo-900 border border-blue-500/30 hover:border-blue-400/80 shadow-[0_0_10px_rgba(59,130,246,0.1)] hover:shadow-[0_0_20px_rgba(59,130,246,0.4)] text-slate-200 hover:text-white backdrop-blur-xl transition-all duration-300">
                    <ArrowLeft className="h-4 w-4 text-blue-400" /> Go to Home
                  </Button>
                  <Button onClick={handleRefresh} size="sm" className="gap-2 bg-slate-800/80 hover:bg-slate-700 hover:border-white/20 border border-white/10 text-white transition-all duration-300">
                    <RefreshCw className="h-4 w-4" /> Refresh
                  </Button>
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>
    );
  }

  // ============== COMPLETED STATE — RESULTS ==============

  const overallScore = trustScore?.overall ?? 0;
  const verdictLabel = verdictConfig?.label || 'Complete';
  const verdictColor = verdictConfig?.color || 'text-white';

  // Collect score breakdown entries
  const breakdownEntries: { label: string; score: number; color: string; icon: React.ComponentType<{ className?: string }> }[] = [];
  if (trustScore?.breakdown) {
    const b = trustScore.breakdown;
    if (b.video_spatial !== undefined) breakdownEntries.push({ label: 'Video Spatial', score: b.video_spatial * 100, color: 'text-orange-400', icon: FileVideo });
    if (b.video_temporal !== undefined) breakdownEntries.push({ label: 'Video Temporal', score: b.video_temporal * 100, color: 'text-amber-400', icon: FileVideo });
    if (b.audio !== undefined) breakdownEntries.push({ label: 'Audio', score: b.audio * 100, color: 'text-purple-400', icon: FileAudio });
    if (b.text !== undefined) breakdownEntries.push({ label: 'Text', score: b.text * 100, color: 'text-emerald-400', icon: FileText });
    if (b.metadata !== undefined) breakdownEntries.push({ label: 'Metadata', score: b.metadata * 100, color: 'text-sky-400', icon: FileImage });
  }

  const findings = analysis?.explanation?.key_findings || detail?.explanation?.key_findings || [];
  const summary = analysis?.explanation?.summary || detail?.explanation?.summary;

  return (
    <div className="min-h-screen text-white relative pb-20" data-testid="analysis-page">
      <ForensicBackground />
      <div className="relative z-10">
        <ForensicHeader analysisId={analysisId} />

        <main className="container py-8 md:py-12">
          <div className="mx-auto max-w-6xl space-y-8" data-testid="analysis-results">

            {/* ═════════ TOP ROW: ACTION BUTTONS ═════════ */}
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="flex flex-wrap items-center justify-center gap-4 mb-4"
            >
              <button
                onClick={() => setIsHistoryOpen(true)}
                className="flex items-center gap-2 px-5 py-2 rounded-lg bg-slate-950/40 border border-slate-700/50 hover:border-slate-500/80 backdrop-blur-md shadow-[0_0_15px_-5px_rgba(0,0,0,0.5)] hover:shadow-[0_0_20px_-5px_rgba(255,255,255,0.05)] text-slate-300 hover:text-white font-medium transition-all transform hover:scale-[1.02] active:scale-[0.98]"
              >
                <History className="h-4 w-4 text-sky-400" />
                <span className="text-sm">History</span>
              </button>
              <button
                onClick={handleAnalyzeAgain}
                className="flex items-center gap-2 px-5 py-2 rounded-lg bg-blue-950/20 border border-blue-500/30 hover:border-blue-400/80 backdrop-blur-md shadow-[0_0_15px_-5px_rgba(59,130,246,0.2)] hover:shadow-[0_0_25px_-5px_rgba(59,130,246,0.4)] text-blue-100 hover:text-white font-medium transition-all transform hover:scale-[1.02] active:scale-[0.98]"
              >
                <RefreshCw className="h-4 w-4 text-blue-400" />
                <span className="text-sm">Analyze Again</span>
              </button>
            </motion.div>

            {/* ═════════ MAIN ROW: VERDICT + BREAKDOWN ═════════ */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              {/* Left Column: Verdict Hero */}
              <div className="lg:col-span-5 relative h-full">
                <div className="h-full">
                  <motion.div
                    initial={{ opacity: 0, x: 150 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.8, ease: 'easeOut' }}
                    className="glass-panel p-8 md:p-10 pb-6 text-center h-full flex flex-col justify-start"
                  >
                    {/* Modern Score Display */}
                    <div className="relative py-6">
                      {/* Glowing background effect */}
                      <motion.div
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.8 }}
                        className="absolute inset-0 flex items-center justify-center"
                      >
                        <div 
                          className={cn(
                            "w-40 h-40 rounded-2xl blur-3xl opacity-30",
                            overallScore >= 60 ? "bg-gradient-to-br from-green-500 to-cyan-500" :
                            overallScore >= 40 ? "bg-gradient-to-br from-yellow-500 to-orange-500" :
                            "bg-gradient-to-br from-orange-500 to-red-500"
                          )}
                        />
                      </motion.div>

                      {/* Score container */}
                      <div className="relative flex flex-col items-center justify-center">
                        {/* Main score with cyber styling */}
                        <motion.div
                          initial={{ opacity: 0, y: 20 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: 0.3, duration: 0.6 }}
                          className="relative"
                        >
                          {/* Decorative brackets */}
                          <div className="absolute -left-6 top-1/2 -translate-y-1/2 text-cyan-500/40 text-4xl font-mono">[</div>
                          <div className="absolute -right-6 top-1/2 -translate-y-1/2 text-cyan-500/40 text-4xl font-mono">]</div>
                          
                          {/* Score number */}
                          <motion.span
                            initial={{ opacity: 0, scale: 0.5 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ delay: 0.6, duration: 0.5, type: 'spring' as const, stiffness: 200 }}
                            className={cn(
                              'text-7xl md:text-8xl font-black tabular-nums tracking-tighter',
                              'bg-clip-text text-transparent bg-gradient-to-b',
                              overallScore >= 60 ? 'from-green-400 via-emerald-400 to-cyan-400' :
                              overallScore >= 40 ? 'from-yellow-400 via-amber-400 to-orange-400' :
                              'from-orange-400 via-red-400 to-rose-500'
                            )}
                            style={{
                              textShadow: overallScore >= 60 
                                ? '0 0 40px rgba(34,197,94,0.5), 0 0 80px rgba(34,197,94,0.3)' 
                                : overallScore >= 40 
                                  ? '0 0 40px rgba(234,179,8,0.5), 0 0 80px rgba(234,179,8,0.3)'
                                  : '0 0 40px rgba(239,68,68,0.5), 0 0 80px rgba(239,68,68,0.3)',
                              filter: 'drop-shadow(0 0 20px currentColor)'
                            }}
                          >
                            {overallScore}
                          </motion.span>
                        </motion.div>

                        {/* Score bar indicator */}
                        <motion.div
                          initial={{ opacity: 0, width: 0 }}
                          animate={{ opacity: 1, width: '80%' }}
                          transition={{ delay: 1, duration: 1 }}
                          className="relative h-1.5 bg-slate-800/50 rounded-full mt-4 mb-2 overflow-hidden"
                        >
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${overallScore}%` }}
                            transition={{ delay: 1.2, duration: 1.5, ease: 'easeOut' }}
                            className={cn(
                              "absolute inset-y-0 left-0 rounded-full",
                              overallScore >= 60 ? 'bg-gradient-to-r from-green-500 to-cyan-400' :
                              overallScore >= 40 ? 'bg-gradient-to-r from-yellow-500 to-orange-400' :
                              'bg-gradient-to-r from-orange-500 to-red-500'
                            )}
                            style={{
                              boxShadow: overallScore >= 60 
                                ? '0 0 10px rgba(34,197,94,0.8)' 
                                : overallScore >= 40 
                                  ? '0 0 10px rgba(234,179,8,0.8)'
                                  : '0 0 10px rgba(239,68,68,0.8)'
                            }}
                          />
                        </motion.div>

                        {/* Score label */}
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: 1.4 }}
                          className="flex items-center gap-2 text-slate-500 text-sm font-mono"
                        >
                          <span className="text-cyan-500/60">TRUST_SCORE</span>
                          <span className="text-slate-600">/</span>
                          <span>100</span>
                        </motion.div>
                      </div>
                    </div>

                    {/* Verdict typewriter */}
                    <motion.div
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 1.5 }}
                    >
                      <TypewriterText
                        text={verdictLabel}
                        className={cn('text-3xl md:text-4xl font-bold tracking-tight', verdictColor)}
                        delay={1.6}
                      />
                      <motion.p
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 2.5 }}
                        className="text-sm text-slate-400 mt-0 max-w-md mx-auto"
                      >
                        {verdictConfig?.description}
                      </motion.p>
                      {trustScore && (
                        <motion.p
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: 2.8 }}
                          className="text-xs text-slate-500 mt-2"
                        >
                          {(trustScore.confidence * 100).toFixed(0)}% confidence
                        </motion.p>
                      )}
                    </motion.div>
                  </motion.div>
                </div>
              </div>

              {/* ═════════ RIGHT COLUMN: CASCADING DETAILS ═════════ */}
              <motion.div
                className="lg:col-span-7 space-y-8"
                initial={{ opacity: 0, x: 50 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.8, delay: 0.4, ease: 'easeOut' }}
              >
                {/* ═════════ SCORE BREAKDOWN GRID ═════════ */}
                {breakdownEntries.length > 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                  >
                    <h3 className="text-sm font-semibold text-slate-300 mb-4 px-1">Score Breakdown</h3>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                      {breakdownEntries.map((entry, idx) => (
                        <RadialScoreCard key={entry.label} entry={entry} index={idx} />
                      ))}
                    </div>
                  </motion.div>
                )}

                {/* ═════════ ANALYSIS SUMMARY & FINDINGS ═════════ */}
                {(summary || findings.length > 0) && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    className="glass-panel p-6 md:p-8"
                  >
                    {summary && (
                      <div className="mb-6">
                        <h3 className="font-semibold flex items-center gap-2 text-sm mb-3">
                          <Info className="h-4 w-4 text-argus-accent-cyan" />
                          Analysis Summary
                        </h3>
                        <p className="text-sm text-slate-400 leading-relaxed">{summary}</p>
                      </div>
                    )}

                    {findings.length > 0 && (
                      <div>
                        <h3 className="text-xs font-semibold text-slate-300 mb-3 uppercase tracking-wider">Key Findings</h3>
                        <div className="space-y-3">
                          {findings.map((finding, idx) => (
                            <motion.div
                              key={idx}
                              initial={{ opacity: 0, x: -15 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: 0.6 + idx * 0.1 }}
                              className="flex items-start gap-3 p-3 rounded-xl bg-white/[0.02] border border-white/5"
                            >
                              <div className="w-6 h-6 rounded-full bg-argus-accent-cyan/10 border border-argus-accent-cyan/20 flex items-center justify-center shrink-0 mt-0.5">
                                <span className="text-[10px] font-bold text-argus-accent-cyan">{idx + 1}</span>
                              </div>
                              <p className="text-sm text-slate-400 leading-relaxed">{finding}</p>
                            </motion.div>
                          ))}
                        </div>
                      </div>
                    )}
                  </motion.div>
                )}
              </motion.div>
            </div>

            {/* ═════════ MIDDLE ROW: LOGS & METADATA ═════════ */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">

              {/* Left Column: Timeline */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 }}
                className="glass-panel p-6 flex flex-col h-full"
              >
                <h3 className="text-xs font-semibold text-slate-400 mb-4 uppercase tracking-wider flex items-center gap-2">
                  <Activity size={14} /> Pipeline Log
                </h3>
                <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar">
                  <AnalysisTimeline analysisId={analysisId} compact />
                </div>
              </motion.div>

              {/* Right Column: Metadata Details */}
              <div className="space-y-6">
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.8 }}
                  className="glass-panel p-6"
                >
                  <h3 className="text-xs font-semibold text-slate-400 mb-4 uppercase tracking-wider flex items-center gap-2">
                    <Database size={14} /> Details
                  </h3>
                  <div className="space-y-4 text-sm mt-4">
                    <div className="flex items-start justify-between border-b border-white/5 pb-2">
                      <span className="text-slate-500 shrink-0 mt-0.5">ID</span>
                      <span className="font-mono text-xs text-slate-300 ml-4 break-all text-right">{analysisId}</span>
                    </div>
                    <div className="flex items-center justify-between border-b border-white/5 pb-2">
                      <span className="text-slate-500">Started</span>
                      <span className="text-slate-300">{formatDate(analysis?.created_at)}</span>
                    </div>
                    <div className="flex items-center justify-between border-b border-white/5 pb-2">
                      <span className="text-slate-500">Completed</span>
                      <span className="text-slate-300">{formatDate(analysis?.completed_at || detail?.completed_at)}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-500">Time</span>
                      <span className="text-slate-300 tabular-nums">{formatDuration(detail?.processing_time_seconds)}</span>
                    </div>
                  </div>
                </motion.div>

                {detail?.input && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.9 }}
                    className="glass-panel p-6 bg-slate-900/40"
                  >
                    <h3 className="text-xs font-semibold text-slate-400 mb-3 uppercase tracking-wider flex items-center gap-2">
                      <FileImage size={14} /> Input File
                    </h3>
                    <div className="space-y-2 text-xs">
                      <div className="flex items-center gap-2 text-slate-300">
                        <span className="truncate flex-1">{detail.input.original_filename}</span>
                        <span className="text-slate-500 shrink-0">{(detail.input.file_size / (1024 * 1024)).toFixed(2)} MB</span>
                      </div>
                      <div className="flex items-center gap-2 text-slate-500 text-[10px] uppercase">
                        <span>{detail.input.file_type}</span>
                        {detail.input.duration_seconds && (
                          <>
                            <span>•</span>
                            <span>{formatDuration(detail.input.duration_seconds)}</span>
                          </>
                        )}
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>
            </div>

            {/* ═════════ BOTTOM ROW: XAI PANEL ═════════ */}
            <div className="mt-8">
              <XAIExplanationPanel
                analysisId={analysisId}
                showModalityTabs
                showEvidenceGallery
                showReferences
                showReproducibility
                defaultExpanded
              />
            </div>

            {/* ═════════ BOTTOM ROW: ACTION BUTTONS ═════════ */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.8 }}
              className="mt-12 flex flex-wrap items-center justify-center gap-4"
            >
              <button
                onClick={() => setIsExportOpen(true)}
                className="flex items-center gap-2 px-6 py-3 rounded-xl bg-transparent hover:bg-blue-500/10 border border-white/10 hover:border-blue-500/50 text-slate-300 hover:text-blue-400 font-medium transition-all transform hover:scale-[1.02] active:scale-[0.98]"
              >
                <Download className="h-5 w-5" />
                <span>Export</span>
              </button>
              <button
                onClick={handleHomeReset}
                className="flex items-center gap-2 px-6 py-3 rounded-xl bg-transparent hover:bg-blue-500/10 border border-white/10 hover:border-blue-500/50 text-slate-300 hover:text-blue-400 font-medium transition-all transform hover:scale-[1.02] active:scale-[0.98]"
              >
                <ArrowRight className="h-5 w-5" />
                <span>Go to Home</span>
              </button>
            </motion.div>
          </div>
        </main>
      </div>

      {/* ═════════ MODALS & PANELS ═════════ */}
      <HistoryPanel
        isOpen={isHistoryOpen}
        onClose={() => setIsHistoryOpen(false)}
        currentAnalysisId={analysisId}
      />

      <ExportModal
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        data={detail}
        analysisId={analysisId}
      />
    </div>
  );
}

// ============== SCORE ROW ==============

function ScoreRow({ label, score, icon: Icon }: { label: string; score: number; icon: React.ComponentType<{ className?: string }> }) {
  return (
    <div className="flex items-center justify-between p-3 rounded-xl bg-white/[0.03] border border-white/5">
      <div className="flex items-center gap-3">
        <Icon className="h-4 w-4 text-slate-500" />
        <span className="text-sm text-slate-300">{label}</span>
      </div>
      <div className="flex items-center gap-3">
        <div className="w-24 h-1.5 bg-slate-800 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${Math.min(100, Math.max(0, score))}%` }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className={cn('h-full rounded-full bg-gradient-to-r', getScoreBarColor(score))}
          />
        </div>
        <span className={cn('text-sm font-medium tabular-nums w-10 text-right', getScoreColor(score))}>
          {score.toFixed(0)}%
        </span>
      </div>
    </div>
  );
}

// ============== TYPEWRITER TEXT ==============

function TypewriterText({ text, className = '', delay = 0 }: { text: string; className?: string; delay?: number }) {
  const [displayedText, setDisplayedText] = useState('');
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const startTimer = setTimeout(() => setStarted(true), delay * 1000);
    return () => clearTimeout(startTimer);
  }, [delay]);

  useEffect(() => {
    if (!started) return;
    let i = 0;
    const interval = setInterval(() => {
      if (i <= text.length) {
        setDisplayedText(text.slice(0, i));
        i++;
      } else {
        clearInterval(interval);
      }
    }, 120); // slightly slower (120ms instead of 80ms) for dramatic impact
    return () => clearInterval(interval);
  }, [started, text]);

  return (
    <h2 className={className}>
      {displayedText}
      {displayedText.length < text.length && (
        <motion.span
          animate={{ opacity: [1, 0] }}
          transition={{ repeat: Infinity, duration: 0.5 }}
          className="inline-block w-[3px] h-[0.85em] bg-current ml-0.5 align-text-bottom"
        />
      )}
    </h2>
  );
}

// ============== RADIAL SCORE CARD ==============

interface ScoreEntry {
  label: string;
  score: number;
  color: string;
  icon: React.ComponentType<{ className?: string }>;
}

function RadialScoreCard({ entry, index }: { entry: ScoreEntry; index: number }) {
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const scoreNorm = Math.min(100, Math.max(0, entry.score));

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.4 + index * 0.12 }}
      className="glass-panel p-5 flex flex-col items-center text-center group hover:border-white/15 hover:bg-white/[0.02] cursor-pointer transition-all duration-300"
    >
      {/* Radial ring */}
      <div className="relative w-20 h-20 mb-3">
        <svg viewBox="0 0 100 100" className="w-full h-full -rotate-90">
          <circle cx="50" cy="50" r={radius} fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="6" />
          <motion.circle
            cx="50" cy="50" r={radius}
            fill="none"
            strokeWidth="6"
            strokeLinecap="round"
            className={entry.color.replace('text-', 'stroke-')}
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{ strokeDashoffset: circumference * (1 - scoreNorm / 100) }}
            transition={{ duration: 1.5, delay: 0.5 + index * 0.15, ease: 'easeOut' }}
            style={{ filter: 'drop-shadow(0 0 4px currentColor)' }}
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <span className={cn('text-lg font-bold tabular-nums', entry.color)}>
            {scoreNorm.toFixed(0)}
          </span>
        </div>
      </div>

      {/* Label */}
      <div className="flex items-center gap-1.5">
        <entry.icon className={cn('h-3.5 w-3.5', entry.color)} />
        <span className="text-xs text-slate-400 font-medium">{entry.label}</span>
      </div>
    </motion.div>
  );
}
