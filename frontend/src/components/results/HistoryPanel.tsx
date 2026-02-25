'use client';

/**
 * Argus Core - History Panel Component
 * =====================================
 * A slide-out sidebar panel that displays the user's past analyses.
 * Allows quick navigation to past results and deleting history.
 * Supports multi-select deletion for better UX.
 */

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
    X,
    Trash2,
    History,
    AlertCircle,
    CheckCircle2,
    XCircle,
    ChevronRight,
    Clock,
    Loader2,
    AlertTriangle,
    FileText,
    ImageIcon,
    Video,
    Mic,
    File,
    CheckSquare,
    Square,
    X as XIcon
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { analysisApi } from '@/services/analysisApi';
import type { AnalysisResponse } from '@/types/analysis';
import { useRouter } from 'next/navigation';

export interface HistoryPanelProps {
    isOpen: boolean;
    onClose: () => void;
    currentAnalysisId?: string;
}

// ============== HELPERS ==============

function getFileTypeInfo(fileType?: string): { icon: React.ComponentType<{ className?: string }>; color: string } {
    if (!fileType) {
        return { icon: File, color: 'text-slate-400' };
    }
    
    const type = fileType.toLowerCase();
    
    if (type.startsWith('image/')) {
        return { icon: ImageIcon, color: 'text-sky-400' };
    }
    if (type.startsWith('video/')) {
        return { icon: Video, color: 'text-orange-400' };
    }
    if (type.startsWith('audio/')) {
        return { icon: Mic, color: 'text-purple-400' };
    }
    if (type.startsWith('text/')) {
        return { icon: FileText, color: 'text-emerald-400' };
    }
    
    return { icon: File, color: 'text-slate-400' };
}

function getVerdictStyles(verdict?: string) {
    switch (verdict) {
        case 'authentic':
        case 'likely_authentic':
            return { text: 'text-green-400', bg: 'bg-green-500/10', border: 'border-green-500/20', Icon: CheckCircle2 };
        case 'fake':
        case 'likely_fake':
            return { text: 'text-red-400', bg: 'bg-red-500/10', border: 'border-red-500/20', Icon: XCircle };
        case 'uncertain':
        default:
            return { text: 'text-yellow-400', bg: 'bg-yellow-500/10', border: 'border-yellow-500/20', Icon: AlertCircle };
    }
}

function getRelativeTime(dateString: string) {
    try {
        const date = new Date(dateString);
        const now = new Date();
        const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);

        if (diffInSeconds < 60) return 'Just now';
        if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
        if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
        if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)}d ago`;

        return date.toLocaleDateString();
    } catch {
        return 'Unknown time';
    }
}

// ============== COMPONENT ==============

export function HistoryPanel({ isOpen, onClose, currentAnalysisId }: HistoryPanelProps) {
    const [analyses, setAnalyses] = useState<AnalysisResponse[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isDeleting, setIsDeleting] = useState<string | null>(null);
    const [isClearingAll, setIsClearingAll] = useState(false);
    const [showClearConfirm, setShowClearConfirm] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
    const [isBulkDeleting, setIsBulkDeleting] = useState(false);
    const router = useRouter();

    // Fetch history when opened
    const fetchHistory = useCallback(async () => {
        setIsLoading(true);
        setError(null);
        try {
            // Fetch up to 15 recent analyses for better UX
            const data = await analysisApi.listAnalyses({ limit: 15 });
            setAnalyses(data);
        } catch (err) {
            console.error('Failed to fetch history:', err);
            setError('Could not load analysis history.');
        } finally {
            setIsLoading(false);
        }
    }, []);

    useEffect(() => {
        if (isOpen) {
            fetchHistory();
            setShowClearConfirm(false);
            setSelectedIds(new Set()); // Reset selection on open
        }
    }, [isOpen, fetchHistory]);

    // Toggle selection for a single item
    const toggleSelection = useCallback((id: string) => {
        setSelectedIds(prev => {
            const next = new Set(prev);
            if (next.has(id)) {
                next.delete(id);
            } else {
                next.add(id);
            }
            return next;
        });
    }, []);

    // Select/deselect all
    const toggleSelectAll = useCallback(() => {
        if (selectedIds.size === analyses.length) {
            setSelectedIds(new Set());
        } else {
            setSelectedIds(new Set(analyses.map(a => a.analysis_id)));
        }
    }, [selectedIds.size, analyses]);

    // Handle single item deletion
    const handleDelete = async (e: React.MouseEvent, id: string) => {
        e.preventDefault();
        e.stopPropagation();

        setIsDeleting(id);
        try {
            await analysisApi.deleteAnalysis(id);
            setAnalyses(prev => prev.filter(a => a.analysis_id !== id));
            setSelectedIds(prev => {
                const next = new Set(prev);
                next.delete(id);
                return next;
            });
        } catch (err) {
            console.error('Failed to delete history item:', err);
        } finally {
            setIsDeleting(null);
        }
    };

    // Handle bulk deletion
    const handleBulkDelete = async () => {
        if (selectedIds.size === 0) return;
        
        setIsBulkDeleting(true);
        try {
            // Delete all selected items
            await Promise.all(Array.from(selectedIds).map(id => analysisApi.deleteAnalysis(id)));
            setAnalyses(prev => prev.filter(a => !selectedIds.has(a.analysis_id)));
            setSelectedIds(new Set());
        } catch (err) {
            console.error('Failed to delete selected items:', err);
            setError('Failed to delete some items. Please try again.');
        } finally {
            setIsBulkDeleting(false);
        }
    };

    // Handle clear all history
    const handleClearAll = async () => {
        setIsClearingAll(true);
        try {
            await analysisApi.deleteAllAnalyses();
            setAnalyses([]);
            setShowClearConfirm(false);
            setSelectedIds(new Set());
        } catch (err) {
            console.error('Failed to clear history:', err);
            setError('Failed to clear history. Please try again.');
        } finally {
            setIsClearingAll(false);
        }
    };

    // Prevent background scrolling when open
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
        return () => { document.body.style.overflow = ''; };
    }, [isOpen]);

    // Handle ESC key
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && isOpen) onClose();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, onClose]);

    const hasSelection = selectedIds.size > 0;

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    key="history-modal-backdrop"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="fixed inset-0 z-50 grid place-items-center p-4 md:p-8 bg-slate-950/60 backdrop-blur-sm"
                    onClick={onClose}
                    aria-hidden="true"
                >
                    <motion.div
                        key="history-modal-content"
                        initial={{ scale: 0.95, opacity: 0, y: 10 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.95, opacity: 0, y: 10 }}
                        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                        onClick={(e) => e.stopPropagation()}
                        className={cn(
                            'relative w-full h-full max-w-[1400px] rounded-2xl pointer-events-auto',
                            'flex flex-col bg-slate-900/95 backdrop-blur-3xl border border-white/10 shadow-[0_0_60px_-10px_rgba(56,189,248,0.15)] overflow-hidden'
                        )}
                        role="dialog"
                        aria-label="Analysis History"
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between px-6 py-5 border-b border-white/10 shrink-0">
                            <div className="flex items-center gap-2 text-white">
                                <History className="h-5 w-5 text-sky-400" />
                                <h2 className="text-lg font-semibold tracking-tight">History</h2>
                                {hasSelection && (
                                    <span className="ml-2 px-2 py-0.5 bg-sky-500/20 text-sky-400 text-xs font-medium rounded-full">
                                        {selectedIds.size} selected
                                    </span>
                                )}
                            </div>
                            <div className="flex items-center gap-2">
                                {/* Bulk Actions */}
                                {hasSelection && (
                                    <div className="flex items-center gap-2 mr-2">
                                        <button
                                            onClick={() => setSelectedIds(new Set())}
                                            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white hover:bg-white/5 rounded-lg transition-colors border border-white/10"
                                        >
                                            <XIcon className="h-3.5 w-3.5" />
                                            Cancel
                                        </button>
                                        <button
                                            onClick={handleBulkDelete}
                                            disabled={isBulkDeleting}
                                            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-white bg-red-500/80 hover:bg-red-500 rounded-lg transition-colors border border-red-500/40 disabled:opacity-50"
                                        >
                                            {isBulkDeleting ? (
                                                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                            ) : (
                                                <Trash2 className="h-3.5 w-3.5" />
                                            )}
                                            Delete Selected ({selectedIds.size})
                                        </button>
                                    </div>
                                )}
                                {/* Clear Everything Button */}
                                {!isLoading && !error && analyses.length > 0 && !showClearConfirm && !hasSelection && (
                                    <button
                                        onClick={() => setShowClearConfirm(true)}
                                        className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg transition-colors border border-red-500/20 hover:border-red-500/40"
                                    >
                                        <Trash2 className="h-3.5 w-3.5" />
                                        Clear Everything
                                    </button>
                                )}
                                <button
                                    onClick={onClose}
                                    className="p-2 -mr-2 text-slate-400 hover:text-white hover:bg-white/10 rounded-xl transition-colors"
                                    aria-label="Close history panel"
                                >
                                    <X className="h-5 w-5" />
                                </button>
                            </div>
                        </div>

                        {/* Clear All Confirmation Bar */}
                        <AnimatePresence>
                            {showClearConfirm && analyses.length > 0 && (
                                <motion.div
                                    initial={{ height: 0, opacity: 0 }}
                                    animate={{ height: 'auto', opacity: 1 }}
                                    exit={{ height: 0, opacity: 0 }}
                                    className="overflow-hidden border-b border-red-500/20 bg-red-500/5 shrink-0"
                                >
                                    <div className="p-4 flex flex-col gap-3">
                                        <div className="flex items-start gap-2 text-sm text-red-200">
                                            <AlertTriangle className="h-4 w-4 shrink-0 text-red-400 mt-0.5" />
                                            <p>Are you sure you want to delete all past analyses? This action cannot be undone.</p>
                                        </div>
                                        <div className="flex justify-end gap-2">
                                            <button
                                                onClick={() => setShowClearConfirm(false)}
                                                className="px-3 py-1.5 text-xs font-medium text-slate-300 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
                                                disabled={isClearingAll}
                                            >
                                                Cancel
                                            </button>
                                            <button
                                                onClick={handleClearAll}
                                                disabled={isClearingAll}
                                                className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-white bg-red-500/80 hover:bg-red-500 rounded-lg transition-colors disabled:opacity-50"
                                            >
                                                {isClearingAll ? <Loader2 className="h-3 w-3 animate-spin" /> : <Trash2 className="h-3 w-3" />}
                                                Confirm Delete All
                                            </button>
                                        </div>
                                    </div>
                                </motion.div>
                            )}
                        </AnimatePresence>

                        {/* Select All Bar */}
                        {!isLoading && !error && analyses.length > 0 && !showClearConfirm && (
                            <div className="flex items-center justify-between px-6 py-3 border-b border-white/5 bg-white/[0.02] shrink-0">
                                <button
                                    onClick={toggleSelectAll}
                                    className="flex items-center gap-2 text-xs font-medium text-slate-300 hover:text-white transition-colors"
                                >
                                    {selectedIds.size === analyses.length ? (
                                        <CheckSquare className="h-4 w-4 text-sky-400" />
                                    ) : (
                                        <Square className="h-4 w-4" />
                                    )}
                                    {selectedIds.size === analyses.length ? 'Deselect All' : 'Select All'}
                                </button>
                                <span className="text-xs text-slate-500">
                                    {analyses.length} {analyses.length === 1 ? 'entry' : 'entries'}
                                </span>
                            </div>
                        )}

                        {/* Content List */}
                        <div className="flex-1 overflow-y-auto overflow-x-hidden custom-scrollbar p-4 space-y-3">
                            {isLoading ? (
                                // Loading Skeletons
                                Array.from({ length: 5 }).map((_, i) => (
                                    <div key={i} className="h-24 w-full rounded-xl bg-white/5 animate-pulse border border-white/5" />
                                ))
                            ) : error ? (
                                // Error State
                                <div className="text-center py-12 px-4">
                                    <AlertCircle className="h-8 w-8 text-red-400 mx-auto mb-3 opacity-50" />
                                    <p className="text-sm text-slate-400">{error}</p>
                                    <button
                                        onClick={fetchHistory}
                                        className="mt-4 text-xs font-medium text-sky-400 hover:text-sky-300"
                                    >
                                        Try Again
                                    </button>
                                </div>
                            ) : analyses.length === 0 ? (
                                // Empty State
                                <div className="text-center py-16 px-4 flex flex-col items-center justify-center h-full">
                                    <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mb-4 border border-white/5">
                                        <History className="h-8 w-8 text-slate-600" />
                                    </div>
                                    <h3 className="text-sm font-medium text-slate-300 mb-1">No history yet</h3>
                                    <p className="text-xs text-slate-500 max-w-[200px]">
                                        Your recent deepfake analyses will appear here.
                                    </p>
                                </div>
                            ) : (
                                // Results List
                                <div className="flex flex-col gap-3 relative">
                                    {analyses.map((item) => {
                                        const isCurrent = item.analysis_id === currentAnalysisId;
                                        const isSelected = selectedIds.has(item.analysis_id);
                                        const { text: verdictTextColor, bg: verdictBgColor, border: verdictBorderColor, Icon: VerdictIcon } = getVerdictStyles(item.verdict);
                                        const isCompleted = item.status === 'completed';
                                        const score = item.trust_score?.overall;
                                        
                                        // Get file type info
                                        const fileInfo = getFileTypeInfo(item.input?.file_type);
                                        const FileIcon = fileInfo.icon;
                                        const fileName = item.input?.original_filename || 'Unknown file';

                                        return (
                                            <div
                                                key={item.analysis_id}
                                                onClick={() => {
                                                    if (!hasSelection) {
                                                        onClose();
                                                        router.push(`/analysis/${item.analysis_id}`);
                                                    }
                                                }}
                                                className={cn(
                                                    'cursor-pointer group relative flex items-center gap-4 p-4 rounded-xl border transition-all duration-200',
                                                    isCurrent
                                                        ? 'bg-sky-500/10 border-sky-500/30 shadow-[0_0_15px_-3px_rgba(56,189,248,0.15)] ring-1 ring-sky-500/20'
                                                        : isSelected
                                                            ? 'bg-sky-500/5 border-sky-500/20'
                                                            : 'bg-white/[0.03] border-white/5 hover:bg-white/[0.06] hover:border-white/10 hover:shadow-[0_0_20px_-5px_rgba(255,255,255,0.05)]'
                                                )}
                                            >
                                                {/* Checkbox */}
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        toggleSelection(item.analysis_id);
                                                    }}
                                                    className={cn(
                                                        'shrink-0 p-1 rounded transition-colors',
                                                        isSelected ? 'text-sky-400' : 'text-slate-500 hover:text-slate-300'
                                                    )}
                                                    aria-label={isSelected ? 'Deselect item' : 'Select item'}
                                                >
                                                    {isSelected ? (
                                                        <CheckSquare className="h-5 w-5" />
                                                    ) : (
                                                        <Square className="h-5 w-5" />
                                                    )}
                                                </button>

                                                {/* File Type Icon */}
                                                <div className={cn(
                                                    'shrink-0 flex items-center justify-center w-12 h-12 rounded-lg border bg-white/5',
                                                    'border-white/10'
                                                )}>
                                                    <FileIcon className={cn('h-6 w-6', fileInfo.color)} />
                                                </div>

                                                {/* Main Content */}
                                                <div className="flex-1 min-w-0">
                                                    <div className="flex items-center gap-2 mb-1">
                                                        {isCurrent && (
                                                            <span className="px-2 py-0.5 bg-sky-500 text-[10px] font-bold text-white uppercase tracking-wider rounded">
                                                                Current
                                                            </span>
                                                        )}
                                                        {/* File name as primary title */}
                                                        <span className="text-sm font-medium text-white truncate" title={fileName}>
                                                            {fileName}
                                                        </span>
                                                    </div>
                                                    <div className="flex items-center gap-3 text-xs text-slate-500">
                                                        <div className="flex items-center gap-1.5">
                                                            <Clock className="h-3 w-3" />
                                                            {getRelativeTime(item.created_at)}
                                                        </div>
                                                        <span className={cn(
                                                            'px-2 py-0.5 rounded capitalize font-medium',
                                                            isCompleted ? 'bg-white/5 text-slate-400' :
                                                                item.status === 'failed' ? 'bg-red-500/10 text-red-400' :
                                                                    'bg-blue-500/10 text-blue-400'
                                                        )}>
                                                            {item.status}
                                                        </span>
                                                        {!isCompleted && item.status !== 'failed' && (
                                                            <Loader2 className="h-3 w-3 text-blue-400 animate-spin" />
                                                        )}
                                                    </div>
                                                </div>

                                                {/* Score Display */}
                                                {isCompleted && score !== undefined && (
                                                    <div className="flex items-center gap-2 shrink-0">
                                                        <div className="flex flex-col items-end">
                                                            <span className={cn('text-xl font-bold tabular-nums',
                                                                score >= 60 ? 'text-green-400' : score >= 40 ? 'text-yellow-400' : 'text-red-400'
                                                            )}>
                                                                {score}
                                                            </span>
                                                            <span className="text-[10px] text-slate-500 uppercase tracking-wider">Score</span>
                                                        </div>
                                                        {!hasSelection && (
                                                            <ChevronRight className="h-5 w-5 text-slate-600 group-hover:text-white transition-colors" />
                                                        )}
                                                    </div>
                                                )}

                                                {/* Delete Button - Text label for accessibility */}
                                                <button
                                                    onClick={(e) => handleDelete(e, item.analysis_id)}
                                                    disabled={isDeleting === item.analysis_id}
                                                    className={cn(
                                                        'shrink-0 flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium transition-colors',
                                                        'text-slate-400 hover:bg-red-500/20 hover:text-red-400 border border-transparent hover:border-red-500/30',
                                                        'disabled:opacity-50'
                                                    )}
                                                    aria-label={`Delete ${fileName}`}
                                                >
                                                    {isDeleting === item.analysis_id ? (
                                                        <Loader2 className="h-4 w-4 animate-spin text-red-400" />
                                                    ) : (
                                                        <Trash2 className="h-4 w-4" />
                                                    )}
                                                    <span>Delete</span>
                                                </button>
                                            </div>
                                        )
                                    })}
                                </div>
                            )}
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}

export default HistoryPanel;
