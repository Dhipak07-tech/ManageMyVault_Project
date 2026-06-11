import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Share2, Copy, AlertCircle, ShieldCheck, Check } from 'lucide-react';
import { passwordApi } from '../../services/passwords';
import type { PasswordResponseDto } from '../../services/passwords';

export default function SafeShareModal({ password, onClose }: { password: PasswordResponseDto, onClose: () => void }) {
    const [expiresInDays, setExpiresInDays] = useState(1);
    const [maxViews, setMaxViews] = useState(1);
    const [pin, setPin] = useState('');
    const [requirePin, setRequirePin] = useState(false);
    
    const [shareUrl, setShareUrl] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [copied, setCopied] = useState(false);

    const handleCreateShare = async () => {
        setIsLoading(true);
        setError(null);
        try {
            const data = {
                expiresInHours: expiresInDays * 24,
                maxViews,
                pin: requirePin ? pin : undefined
            };
            const response = await passwordApi.createShareLink(password.id, data);
            
            // Adjust the shareUrl to point to our frontend route
            const frontendUrl = `${window.location.origin}/share/${response.token}`;
            setShareUrl(frontendUrl);
            
            if (response.pin) {
                setPin(response.pin); // In case backend auto-generated it
            }
        } catch (err: any) {
            setError(err.message || 'Failed to create share link');
        } finally {
            setIsLoading(false);
        }
    };

    const handleCopy = () => {
        if (shareUrl) {
            navigator.clipboard.writeText(shareUrl);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-[60] bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4"
                onClick={onClose}
            >
                <motion.div
                    initial={{ scale: 0.95, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    exit={{ scale: 0.95, opacity: 0 }}
                    className="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden"
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center bg-emerald-50 dark:bg-emerald-500/10">
                        <div className="flex items-center gap-3 text-emerald-600 dark:text-emerald-400">
                            <ShieldCheck className="w-6 h-6" />
                            <h2 className="text-lg font-bold">SafeShare™</h2>
                        </div>
                        <button onClick={onClose} className="p-2 hover:bg-emerald-100 dark:hover:bg-emerald-500/20 rounded-full text-emerald-600/70 transition-colors">
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    <div className="p-6 space-y-6">
                        {!shareUrl ? (
                            <>
                                <p className="text-sm text-slate-600 dark:text-slate-400">
                                    Create a secure, one-time link to share <strong className="text-slate-900 dark:text-white">{password.name}</strong>. The link will automatically self-destruct after it's viewed or when it expires.
                                </p>

                                {error && (
                                    <div className="p-3 bg-red-50 text-red-600 rounded-lg text-sm flex items-start gap-2">
                                        <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                                        <span>{error}</span>
                                    </div>
                                )}

                                <div className="space-y-4">
                                    <div className="space-y-1">
                                        <label className="text-sm font-medium text-slate-700 dark:text-slate-300 flex justify-between">
                                            Expires In
                                            <span className="text-blue-600 dark:text-blue-400">{expiresInDays} day(s)</span>
                                        </label>
                                        <input 
                                            type="range" min="1" max="7" 
                                            value={expiresInDays} 
                                            onChange={(e) => setExpiresInDays(parseInt(e.target.value))}
                                            className="w-full accent-emerald-600"
                                        />
                                    </div>

                                    <div className="space-y-1">
                                        <label className="text-sm font-medium text-slate-700 dark:text-slate-300 flex justify-between">
                                            Max Views
                                            <span className="text-blue-600 dark:text-blue-400">{maxViews} view(s)</span>
                                        </label>
                                        <input 
                                            type="range" min="1" max="10" 
                                            value={maxViews} 
                                            onChange={(e) => setMaxViews(parseInt(e.target.value))}
                                            className="w-full accent-emerald-600"
                                        />
                                    </div>

                                    <div className="space-y-3 pt-2">
                                        <label className="flex items-center gap-3">
                                            <input 
                                                type="checkbox" 
                                                checked={requirePin} 
                                                onChange={(e) => setRequirePin(e.target.checked)} 
                                                className="w-4 h-4 text-emerald-600 rounded" 
                                            />
                                            <span className="text-sm text-slate-700 dark:text-slate-300">Require Access PIN</span>
                                        </label>
                                        {requirePin && (
                                            <input 
                                                type="text" 
                                                value={pin}
                                                onChange={(e) => setPin(e.target.value)}
                                                placeholder="Leave blank to auto-generate PIN"
                                                className="w-full border border-slate-300 dark:border-slate-700 rounded-lg px-4 py-2 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-emerald-500 outline-none text-sm"
                                            />
                                        )}
                                    </div>
                                </div>

                                <button 
                                    onClick={handleCreateShare}
                                    disabled={isLoading}
                                    className="w-full flex items-center justify-center gap-2 py-3 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg transition-colors shadow-lg shadow-emerald-500/20 disabled:opacity-50"
                                >
                                    <Share2 className="w-5 h-5" />
                                    {isLoading ? 'Creating...' : 'Generate Secure Link'}
                                </button>
                            </>
                        ) : (
                            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
                                <div className="text-center space-y-2">
                                    <div className="w-12 h-12 bg-emerald-100 dark:bg-emerald-900/50 rounded-full flex items-center justify-center mx-auto text-emerald-600 dark:text-emerald-400 mb-4">
                                        <Check className="w-6 h-6" />
                                    </div>
                                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">Link Generated Successfully</h3>
                                    <p className="text-sm text-slate-500">Share this link with the recipient.</p>
                                </div>

                                <div className="p-4 bg-slate-50 dark:bg-slate-800/50 rounded-lg border border-slate-200 dark:border-slate-700 space-y-4">
                                    <div className="space-y-1">
                                        <label className="text-xs font-semibold text-slate-500 uppercase">Secure Link</label>
                                        <div className="flex items-center gap-2">
                                            <input 
                                                type="text" 
                                                readOnly 
                                                value={shareUrl} 
                                                className="flex-1 bg-transparent border-none text-sm text-slate-900 dark:text-white outline-none"
                                            />
                                            <button onClick={handleCopy} className={`p-2 rounded transition-colors ${copied ? 'bg-emerald-100 text-emerald-600' : 'bg-blue-100 text-blue-600 hover:bg-blue-200'}`}>
                                                {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                                            </button>
                                        </div>
                                    </div>

                                    {pin && (
                                        <div className="pt-3 border-t border-slate-200 dark:border-slate-700 space-y-1">
                                            <label className="text-xs font-semibold text-slate-500 uppercase">Access PIN</label>
                                            <div className="text-lg font-mono tracking-widest text-slate-900 dark:text-white">{pin}</div>
                                            <p className="text-xs text-amber-600 dark:text-amber-400 flex items-center gap-1 mt-1">
                                                <AlertCircle className="w-3 h-3" />
                                                Share this PIN separately from the link
                                            </p>
                                        </div>
                                    )}
                                </div>

                                <button 
                                    onClick={onClose}
                                    className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-white font-medium rounded-lg transition-colors"
                                >
                                    Close
                                </button>
                            </motion.div>
                        )}
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}
