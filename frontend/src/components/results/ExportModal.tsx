'use client';

/**
 * Argus Core - Export Modal Component
 * ====================================
 * Glassmorphism modal for exporting analysis results as JSON / PDF.
 * Design matches UploadZone — dark glass, rounded-2xl, sky-400 accents.
 *
 * Props:
 * - isOpen: controls visibility
 * - onClose: close callback
 * - data: AnalysisDetailResponse (in-memory result data)
 * - analysisId: used for PDF report API call
 */

import { useState, useCallback, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, FileJson, FileText, Download, CheckCircle, Loader2, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { analysisApi } from '@/services/analysisApi';
import { playDownloadCompleteSound } from '@/utils/audio';
import type { AnalysisDetailResponse } from '@/types/analysis';

// ============== TYPES ==============

export interface ExportModalProps {
    /** Whether the modal is open */
    isOpen: boolean;
    /** Close callback */
    onClose: () => void;
    /** Analysis results data (already in memory) */
    data: AnalysisDetailResponse | undefined;
    /** Analysis ID for PDF generation */
    analysisId: string;
}

type ExportFormat = 'json' | 'pdf';
type ExportStatus = 'idle' | 'exporting' | 'success' | 'error';

// ============== COMPONENT ==============

export function ExportModal({ isOpen, onClose, data, analysisId }: ExportModalProps) {
    const [selectedFormats, setSelectedFormats] = useState<Set<ExportFormat>>(new Set());
    const [status, setStatus] = useState<ExportStatus>('idle');
    const [errorMessage, setErrorMessage] = useState<string>('');
    const modalRef = useRef<HTMLDivElement>(null);

    // Reset state when modal opens
    useEffect(() => {
        if (isOpen) {
            setSelectedFormats(new Set());
            setStatus('idle');
            setErrorMessage('');
        }
    }, [isOpen]);

    // Close on Escape key
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape' && isOpen) {
                onClose();
            }
        };
        document.addEventListener('keydown', handleKeyDown);
        return () => document.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, onClose]);

    // Prevent body scroll when modal is open
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = '';
        }
        return () => { document.body.style.overflow = ''; };
    }, [isOpen]);

    // Toggle format selection
    const toggleFormat = useCallback((format: ExportFormat) => {
        setSelectedFormats(prev => {
            const next = new Set(prev);
            if (next.has(format)) {
                next.delete(format);
            } else {
                next.add(format);
            }
            return next;
        });
        setStatus('idle');
        setErrorMessage('');
    }, []);

    // Trigger browser download for a Blob
    const downloadBlob = useCallback((blob: Blob, filename: string) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }, []);

    // Handle export
    const handleExport = useCallback(async () => {
        if (selectedFormats.size === 0 || !data) return;

        setStatus('exporting');
        setErrorMessage('');

        try {
            // JSON export
            if (selectedFormats.has('json')) {
                const jsonStr = JSON.stringify(data, null, 2);
                const blob = new Blob([jsonStr], { type: 'application/json' });
                downloadBlob(blob, `argus-analysis-${analysisId}.json`);
            }

            // PDF export
            if (selectedFormats.has('pdf')) {
                const reportData = await analysisApi.getReport(analysisId, true);
                if (reportData.reportUrl) {
                    // Fetch the PDF and trigger download
                    const response = await fetch(reportData.reportUrl);
                    if (!response.ok) throw new Error('Failed to download PDF report');
                    const pdfBlob = await response.blob();
                    downloadBlob(pdfBlob, `argus-report-${analysisId}.pdf`);
                }
            }

            setStatus('success');
            playDownloadCompleteSound();

            // Auto-close after success
            setTimeout(() => {
                onClose();
            }, 1500);

        } catch (err) {
            setStatus('error');
            setErrorMessage(err instanceof Error ? err.message : 'Export failed');
        }
    }, [selectedFormats, data, analysisId, downloadBlob, onClose]);

    const hasSelection = selectedFormats.size > 0;
    const hasData = !!data;

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    key="export-modal-backdrop"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2 }}
                    className="fixed inset-0 z-[100] grid place-items-center p-4 bg-slate-950/80 backdrop-blur-sm"
                    onClick={onClose}
                    aria-hidden="true"
                >
                    <motion.div
                        key="export-modal-content"
                        ref={modalRef}
                        role="dialog"
                        aria-modal="true"
                        aria-label="Export analysis results"
                        data-testid="export-modal"
                        onClick={(e) => e.stopPropagation()}
                        initial={{ scale: 0.95, opacity: 0, y: 10 }}
                        animate={{ scale: 1, opacity: 1, y: 0 }}
                        exit={{ scale: 0.95, opacity: 0, y: 10 }}
                        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
                        className={cn(
                            'relative w-full max-w-md',
                            'rounded-2xl border border-white/10 overflow-hidden',
                            'bg-slate-900/95 shadow-[0_0_60px_-10px_rgba(56,189,248,0.15)]'
                        )}
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between px-6 pt-6 pb-2">
                            <h2 className="text-lg font-semibold text-white">Export Results</h2>
                            <button
                                onClick={onClose}
                                className={cn(
                                    'p-2 rounded-xl transition-all duration-200',
                                    'text-slate-400 hover:text-white',
                                    'hover:bg-white/10 focus:outline-none focus:ring-2 focus:ring-sky-400/50'
                                )}
                                aria-label="Close export modal"
                                data-testid="export-modal-close"
                            >
                                <X className="h-5 w-5" />
                            </button>
                        </div>

                        {/* Body */}
                        <div className="px-6 py-4 space-y-4">
                            <p className="text-sm text-slate-400">
                                Choose export format — select one or both
                            </p>

                            {/* Format Cards */}
                            <div className="grid grid-cols-2 gap-3">
                                {/* JSON Card */}
                                <button
                                    onClick={() => toggleFormat('json')}
                                    disabled={status === 'exporting'}
                                    data-testid="export-format-json"
                                    autoFocus
                                    className={cn(
                                        'relative flex flex-col items-center gap-3 p-5 rounded-2xl border-2 transition-all duration-300',
                                        'focus:outline-none focus:ring-2 focus:ring-sky-400/50 focus:ring-offset-2 focus:ring-offset-transparent',
                                        selectedFormats.has('json')
                                            ? 'border-sky-400/50 bg-sky-400/10 shadow-[0_0_20px_rgba(56,189,248,0.15)]'
                                            : 'border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/10',
                                        status === 'exporting' && 'opacity-50 cursor-not-allowed'
                                    )}
                                >
                                    <div className={cn(
                                        'p-3 rounded-xl border transition-all duration-300',
                                        selectedFormats.has('json')
                                            ? 'bg-sky-400/10 border-sky-400/30'
                                            : 'bg-white/5 border-white/10'
                                    )}>
                                        <FileJson className={cn(
                                            'h-6 w-6 transition-colors duration-300',
                                            selectedFormats.has('json') ? 'text-sky-400' : 'text-slate-400'
                                        )} />
                                    </div>
                                    <div className="text-center">
                                        <p className={cn(
                                            'font-medium text-sm transition-colors duration-300',
                                            selectedFormats.has('json') ? 'text-white' : 'text-slate-300'
                                        )}>JSON</p>
                                        <p className="text-xs text-slate-500 mt-0.5">Raw data</p>
                                    </div>
                                    {selectedFormats.has('json') && (
                                        <CheckCircle className="h-4 w-4 text-sky-400 absolute top-2 right-2" />
                                    )}
                                </button>

                                {/* PDF Card */}
                                <button
                                    onClick={() => toggleFormat('pdf')}
                                    disabled={status === 'exporting'}
                                    data-testid="export-format-pdf"
                                    className={cn(
                                        'relative flex flex-col items-center gap-3 p-5 rounded-2xl border-2 transition-all duration-300',
                                        'focus:outline-none focus:ring-2 focus:ring-sky-400/50 focus:ring-offset-2 focus:ring-offset-transparent',
                                        selectedFormats.has('pdf')
                                            ? 'border-violet-400/50 bg-violet-400/10 shadow-[0_0_20px_rgba(139,92,246,0.15)]'
                                            : 'border-white/10 bg-white/5 hover:border-white/20 hover:bg-white/10',
                                        status === 'exporting' && 'opacity-50 cursor-not-allowed'
                                    )}
                                >
                                    <div className={cn(
                                        'p-3 rounded-xl border transition-all duration-300',
                                        selectedFormats.has('pdf')
                                            ? 'bg-violet-400/10 border-violet-400/30'
                                            : 'bg-white/5 border-white/10'
                                    )}>
                                        <FileText className={cn(
                                            'h-6 w-6 transition-colors duration-300',
                                            selectedFormats.has('pdf') ? 'text-violet-400' : 'text-slate-400'
                                        )} />
                                    </div>
                                    <div className="text-center">
                                        <p className={cn(
                                            'font-medium text-sm transition-colors duration-300',
                                            selectedFormats.has('pdf') ? 'text-white' : 'text-slate-300'
                                        )}>PDF Report</p>
                                        <p className="text-xs text-slate-500 mt-0.5">Forensic report</p>
                                    </div>
                                    {selectedFormats.has('pdf') && (
                                        <CheckCircle className="h-4 w-4 text-violet-400 absolute top-2 right-2" />
                                    )}
                                </button>
                            </div>

                            {/* Data loading warning */}
                            {!hasData && (
                                <div className="flex items-center gap-2 text-sm text-yellow-400 px-4 py-2 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
                                    <Loader2 className="h-4 w-4 flex-shrink-0 animate-spin" />
                                    <span>Loading analysis data...</span>
                                </div>
                            )}

                            {/* Error Message */}
                            {status === 'error' && (
                                <div className="flex items-center gap-2 text-sm text-red-400 px-4 py-2 rounded-lg bg-red-500/10 border border-red-500/20">
                                    <AlertCircle className="h-4 w-4 flex-shrink-0" />
                                    <span>{errorMessage || 'Export failed. Please try again.'}</span>
                                </div>
                            )}

                            {/* Success Message */}
                            {status === 'success' && (
                                <div className="flex items-center gap-2 text-sm text-green-400 px-4 py-2 rounded-lg bg-green-500/10 border border-green-500/20">
                                    <CheckCircle className="h-4 w-4 flex-shrink-0" />
                                    <span>Export complete — check your downloads!</span>
                                </div>
                            )}
                        </div>

                        {/* Footer */}
                        <div className="px-6 pb-6 pt-2">
                            <button
                                onClick={handleExport}
                                disabled={!hasSelection || !hasData || status === 'exporting' || status === 'success'}
                                data-testid="export-download-btn"
                                className={cn(
                                    'w-full flex items-center justify-center gap-2 px-6 py-3 rounded-xl',
                                    'font-medium text-sm transition-all duration-300',
                                    'focus:outline-none focus:ring-2 focus:ring-sky-400/50 focus:ring-offset-2 focus:ring-offset-transparent',
                                    hasSelection && hasData && status !== 'exporting' && status !== 'success'
                                        ? 'bg-gradient-to-r from-sky-500 to-blue-600 text-white hover:from-sky-400 hover:to-blue-500 shadow-[0_0_20px_-5px_rgba(56,189,248,0.4)]'
                                        : 'bg-white/5 text-slate-500 cursor-not-allowed border border-white/10'
                                )}
                            >
                                {status === 'exporting' ? (
                                    <>
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                        Exporting…
                                    </>
                                ) : status === 'success' ? (
                                    <>
                                        <CheckCircle className="h-4 w-4" />
                                        Done!
                                    </>
                                ) : (
                                    <>
                                        <Download className="h-4 w-4" />
                                        Download{hasSelection ? ` (${selectedFormats.size} ${selectedFormats.size === 1 ? 'file' : 'files'})` : ''}
                                    </>
                                )}
                            </button>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}

export default ExportModal;
