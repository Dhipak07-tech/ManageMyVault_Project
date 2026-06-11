import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Copy, Share2, Calendar, Tag, Server, User, Building2, History, Info, Edit, ShieldAlert } from 'lucide-react';
import { usePasswordStore } from '../../store/passwordStore';
import SafeShareModal from './SafeShareModal';
import PasswordRevealButton from './PasswordRevealButton';
import PasswordFormDrawer from './PasswordFormDrawer';

export default function PasswordDetailDrawer({ onClose }: { onClose: () => void }) {
    const { selectedPassword } = usePasswordStore();
    const [isSharing, setIsSharing] = useState(false);
    const [isEditing, setIsEditing] = useState(false);
    const [activeTab, setActiveTab] = useState<'details' | 'history'>('details');

    if (!selectedPassword) return null;

    const handleCopy = (text: string) => {
        navigator.clipboard.writeText(text);
    };

    const handleRevealSuccess = () => {
        // success handling
    };

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-40 bg-slate-900/50 backdrop-blur-sm flex justify-end"
                onClick={onClose}
            >
                <motion.div
                    initial={{ x: '100%', opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    exit={{ x: '100%', opacity: 0 }}
                    transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                    className="w-full max-w-xl bg-white dark:bg-slate-900 h-full shadow-2xl flex flex-col"
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className="sticky top-0 bg-white/80 dark:bg-slate-900/80 backdrop-blur border-b border-slate-200 dark:border-slate-800 p-6 flex justify-between items-center z-10 shrink-0">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 rounded-xl bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400 font-bold text-2xl uppercase">
                                {selectedPassword.name.charAt(0)}
                            </div>
                            <div>
                                <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                                    {selectedPassword.name}
                                    <span className={`px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-full ${
                                        selectedPassword.status === 'Active' ? 'bg-green-100 text-green-700' :
                                        selectedPassword.status === 'Expired' ? 'bg-red-100 text-red-700' :
                                        'bg-yellow-100 text-yellow-700'
                                    }`}>
                                        {selectedPassword.status}
                                    </span>
                                </h2>
                                {selectedPassword.category && (
                                    <span className="text-sm text-slate-500">{selectedPassword.category}</span>
                                )}
                            </div>
                        </div>
                        <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full text-slate-500 transition-colors">
                            <X className="w-6 h-6" />
                        </button>
                    </div>

                    <div className="flex border-b border-slate-200 dark:border-slate-800 px-6 shrink-0">
                        <button 
                            className={`py-3 px-4 text-sm font-medium border-b-2 transition-colors ${activeTab === 'details' ? 'border-blue-600 text-blue-600 dark:text-blue-400' : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
                            onClick={() => setActiveTab('details')}
                        >
                            <div className="flex items-center gap-2"><Info className="w-4 h-4" /> Details</div>
                        </button>
                        <button 
                            className={`py-3 px-4 text-sm font-medium border-b-2 transition-colors ${activeTab === 'history' ? 'border-blue-600 text-blue-600 dark:text-blue-400' : 'border-transparent text-slate-500 hover:text-slate-700 dark:hover:text-slate-300'}`}
                            onClick={() => setActiveTab('history')}
                        >
                            <div className="flex items-center gap-2"><History className="w-4 h-4" /> History</div>
                        </button>
                    </div>

                    <div className="p-6 overflow-y-auto flex-1">
                        {activeTab === 'details' ? (
                            <div className="space-y-8">
                                {/* Actions Bar */}
                                <div className="flex gap-3">
                                    <button onClick={() => setIsEditing(true)} className="flex-1 flex items-center justify-center gap-2 py-2 px-4 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg font-medium hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors">
                                        <Edit className="w-4 h-4" /> Edit
                                    </button>
                                    <button onClick={() => setIsSharing(true)} className="flex-1 flex items-center justify-center gap-2 py-2 px-4 bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10 dark:text-emerald-400 rounded-lg font-medium hover:bg-emerald-100 dark:hover:bg-emerald-500/20 transition-colors">
                                        <Share2 className="w-4 h-4" /> Share
                                    </button>
                                    <button className="flex-1 flex items-center justify-center gap-2 py-2 px-4 bg-purple-50 text-purple-600 dark:bg-purple-500/10 dark:text-purple-400 rounded-lg font-medium hover:bg-purple-100 dark:hover:bg-purple-500/20 transition-colors">
                                        <ShieldAlert className="w-4 h-4" /> Request Access
                                    </button>
                                </div>

                                {/* Credentials Section */}
                                <div className="space-y-4">
                                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white uppercase tracking-wider">Credentials</h3>
                                    
                                    <div className="space-y-1">
                                        <label className="text-xs font-medium text-slate-500">Username</label>
                                        <div className="flex border border-slate-200 dark:border-slate-700 rounded-lg overflow-hidden bg-slate-50 dark:bg-slate-800/50">
                                            <input 
                                                type="text" 
                                                readOnly 
                                                value={selectedPassword.username || ''} 
                                                className="flex-1 bg-transparent px-3 py-2.5 text-slate-900 dark:text-white outline-none font-mono"
                                            />
                                            {selectedPassword.username && (
                                                <button onClick={() => handleCopy(selectedPassword.username!)} className="px-4 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-400 transition-colors border-l border-slate-200 dark:border-slate-700">
                                                    <Copy className="w-4 h-4" />
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                    <div className="space-y-1">
                                        <label className="text-xs font-medium text-slate-500">Password / Secret</label>
                                        <PasswordRevealButton password={selectedPassword} onReveal={() => handleRevealSuccess()} />
                                    </div>
                                </div>

                                {/* Metadata Grid */}
                                <div className="space-y-4">
                                    <h3 className="text-sm font-semibold text-slate-900 dark:text-white uppercase tracking-wider">Properties</h3>
                                    
                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="flex flex-col gap-1 p-3 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/20">
                                            <span className="text-xs text-slate-500 flex items-center gap-1.5"><Building2 className="w-3.5 h-3.5" /> Organization</span>
                                            <span className="text-sm font-medium text-slate-900 dark:text-white">{selectedPassword.orgName || 'N/A'}</span>
                                        </div>
                                        
                                        <div className="flex flex-col gap-1 p-3 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/20">
                                            <span className="text-xs text-slate-500 flex items-center gap-1.5"><Server className="w-3.5 h-3.5" /> Linked Assets</span>
                                            <span className="text-sm font-medium text-slate-900 dark:text-white">
                                                {selectedPassword.linkedAssets && selectedPassword.linkedAssets.length > 0 ? selectedPassword.linkedAssets.join(', ') : 'None'}
                                            </span>
                                        </div>
                                        
                                        <div className="flex flex-col gap-1 p-3 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/20">
                                            <span className="text-xs text-slate-500 flex items-center gap-1.5"><Calendar className="w-3.5 h-3.5" /> Expiry Date</span>
                                            <span className="text-sm font-medium text-slate-900 dark:text-white">
                                                {selectedPassword.nextRotationAt ? new Date(selectedPassword.nextRotationAt).toLocaleDateString() : 'Never'}
                                            </span>
                                        </div>

                                        <div className="flex flex-col gap-1 p-3 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/20">
                                            <span className="text-xs text-slate-500 flex items-center gap-1.5"><User className="w-3.5 h-3.5" /> Owner</span>
                                            <span className="text-sm font-medium text-slate-900 dark:text-white">{selectedPassword.ownerName || 'System'}</span>
                                        </div>
                                    </div>

                                    {selectedPassword.url && (
                                        <div className="flex items-center gap-3 text-sm p-3 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/20">
                                            <Server className="w-4 h-4 text-slate-400 shrink-0" />
                                            <a href={selectedPassword.url} target="_blank" rel="noreferrer" className="text-blue-500 hover:underline flex-1 truncate">
                                                {selectedPassword.url}
                                            </a>
                                        </div>
                                    )}

                                    {selectedPassword.tags && selectedPassword.tags.length > 0 && (
                                        <div className="flex items-start gap-3 text-sm pt-2">
                                            <Tag className="w-4 h-4 text-slate-400 mt-0.5" />
                                            <div className="flex flex-wrap gap-2">
                                                {selectedPassword.tags.map(tag => (
                                                    <span key={tag} className="px-2 py-1 bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 font-medium rounded-full text-xs">
                                                        {tag}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-6">
                                <h3 className="text-sm font-semibold text-slate-900 dark:text-white uppercase tracking-wider mb-4">Version History</h3>
                                <div className="relative border-l-2 border-slate-200 dark:border-slate-700 ml-3 space-y-8">
                                    {/* Dummy history items for now, in a real app fetch from history API */}
                                    <div className="relative pl-6">
                                        <div className="absolute w-4 h-4 bg-blue-600 rounded-full -left-[9px] top-1 border-4 border-white dark:border-slate-900"></div>
                                        <div className="text-sm">
                                            <p className="font-bold text-slate-900 dark:text-white">Current Version</p>
                                            <p className="text-slate-500 mb-2">Updated {new Date(selectedPassword.updatedAt || Date.now()).toLocaleString()} by {selectedPassword.ownerName}</p>
                                            <p className="text-slate-700 dark:text-slate-300 bg-slate-50 dark:bg-slate-800/50 p-3 rounded-lg border border-slate-200 dark:border-slate-700">
                                                Manual password rotation
                                            </p>
                                        </div>
                                    </div>
                                    <div className="relative pl-6">
                                        <div className="absolute w-3 h-3 bg-slate-300 dark:bg-slate-600 rounded-full -left-[7px] top-1.5"></div>
                                        <div className="text-sm">
                                            <p className="font-bold text-slate-700 dark:text-slate-300">Version 1</p>
                                            <p className="text-slate-500 mb-2">Created {new Date(selectedPassword.createdAt || Date.now()).toLocaleString()} by {selectedPassword.ownerName}</p>
                                            <div className="flex gap-2">
                                                <button className="text-xs font-medium text-blue-600 hover:text-blue-700">View Version</button>
                                                <span className="text-slate-300 dark:text-slate-700">•</span>
                                                <button className="text-xs font-medium text-slate-500 hover:text-slate-700 dark:hover:text-slate-300">Restore</button>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </motion.div>
            </motion.div>
            
            {isSharing && (
                <SafeShareModal password={selectedPassword} onClose={() => setIsSharing(false)} />
            )}
            
            {isEditing && (
                <PasswordFormDrawer onClose={() => setIsEditing(false)} />
            )}
        </AnimatePresence>
    );
}
