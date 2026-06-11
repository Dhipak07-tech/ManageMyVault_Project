import { useState } from 'react';
import { Eye, EyeOff, Copy, CheckCircle2, Lock } from 'lucide-react';
import { passwordApi } from '../../services/passwords';
import type { PasswordResponseDto } from '../../services/passwords';

interface PasswordRevealButtonProps {
    password: PasswordResponseDto;
    onReveal?: (value: string) => void;
}

export default function PasswordRevealButton({ password, onReveal }: PasswordRevealButtonProps) {
    const [revealedValue, setRevealedValue] = useState<string | null>(null);
    const [isRevealing, setIsRevealing] = useState(false);
    const [copied, setCopied] = useState(false);
    const [showReasonModal, setShowReasonModal] = useState(false);
    const [reason, setReason] = useState('');
    const [error, setError] = useState('');

    const handleReveal = async (submitReason?: string) => {
        if (password.requireReason && !submitReason) {
            setShowReasonModal(true);
            return;
        }

        setIsRevealing(true);
        setError('');
        try {
            const result = await passwordApi.reveal(password.id, submitReason);
            setRevealedValue(result.value);
            setShowReasonModal(false);
            if (onReveal) onReveal(result.value);
            
            // Auto hide after expiry
            setTimeout(() => {
                setRevealedValue(null);
            }, result.expiresInSeconds * 1000);
        } catch (err: any) {
            setError(err.message || 'Failed to reveal password');
        } finally {
            setIsRevealing(false);
        }
    };

    const handleCopy = async () => {
        if (!revealedValue) {
            // If not revealed yet, reveal it implicitly or maybe we should fetch it just to copy?
            // Usually copying requires revealing first to log the access.
            try {
                setIsRevealing(true);
                const result = await passwordApi.reveal(password.id, password.requireReason ? 'Copying password to clipboard' : undefined);
                navigator.clipboard.writeText(result.value);
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
            } catch (err: any) {
                if (password.requireReason) {
                    setShowReasonModal(true); // Need reason even for copy
                } else {
                    setError('Failed to copy password');
                }
            } finally {
                setIsRevealing(false);
            }
        } else {
            navigator.clipboard.writeText(revealedValue);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    return (
        <div className="relative w-full">
            <div className="flex items-stretch rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/50 overflow-hidden group">
                <div className="flex-1 px-4 py-2.5 font-mono text-slate-900 dark:text-white tracking-widest flex items-center">
                    {revealedValue ? revealedValue : '••••••••••••••••'}
                </div>
                
                <div className="flex items-center border-l border-slate-300 dark:border-slate-700 divide-x divide-slate-300 dark:divide-slate-700 bg-white dark:bg-slate-800">
                    <button
                        onClick={() => revealedValue ? setRevealedValue(null) : handleReveal()}
                        disabled={isRevealing}
                        className="px-4 py-2.5 text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors disabled:opacity-50 flex items-center gap-2 font-medium text-sm"
                        title={revealedValue ? "Hide Password" : "Show Password"}
                    >
                        {isRevealing ? <RefreshCw className="w-4 h-4 animate-spin" /> : (revealedValue ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />)}
                        {revealedValue ? 'Hide' : 'Show'}
                    </button>
                    <button
                        onClick={handleCopy}
                        disabled={isRevealing}
                        className="px-4 py-2.5 text-slate-500 hover:text-blue-600 dark:hover:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors disabled:opacity-50 flex items-center gap-2 font-medium text-sm"
                        title="Copy Password"
                    >
                        {copied ? <CheckCircle2 className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                        Copy
                    </button>
                </div>
            </div>

            {error && <p className="text-red-500 text-xs mt-1">{error}</p>}

            {/* Reason Modal */}
            {showReasonModal && (
                <div className="fixed inset-0 z-[70] bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-white dark:bg-slate-900 w-full max-w-sm rounded-xl shadow-2xl p-6" onClick={(e) => e.stopPropagation()}>
                        <div className="flex items-center gap-3 mb-4">
                            <div className="p-2 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-lg">
                                <Lock className="w-5 h-5" />
                            </div>
                            <h3 className="text-lg font-bold text-slate-900 dark:text-white">Access Reason Required</h3>
                        </div>
                        <p className="text-sm text-slate-600 dark:text-slate-400 mb-4">
                            This password is protected by an audit policy. You must provide a reason for accessing it.
                        </p>
                        <textarea
                            autoFocus
                            value={reason}
                            onChange={(e) => setReason(e.target.value)}
                            placeholder="Ticket #1234, routine maintenance..."
                            className="w-full border border-slate-300 dark:border-slate-700 rounded-lg px-4 py-2 bg-white dark:bg-slate-800 text-slate-900 dark:text-white mb-4 focus:ring-2 focus:ring-blue-500 outline-none"
                            rows={3}
                        />
                        <div className="flex justify-end gap-3">
                            <button 
                                onClick={() => setShowReasonModal(false)}
                                className="px-4 py-2 rounded-lg font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                            >
                                Cancel
                            </button>
                            <button 
                                onClick={() => handleReveal(reason)}
                                disabled={!reason.trim() || isRevealing}
                                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium disabled:opacity-50"
                            >
                                Reveal Password
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

// Re-export icon that was missing from lucide imports
import { RefreshCw } from 'lucide-react';
