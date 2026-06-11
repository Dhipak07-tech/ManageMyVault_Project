import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, RefreshCw, Copy, CheckCircle2 } from 'lucide-react';
import { passwordApi } from '../../services/passwords';

export default function PasswordGeneratorModal({ onClose, onSelect }: { onClose: () => void, onSelect: (pwd: string) => void }) {
    const [length, setLength] = useState(16);
    const [includeUppercase, setIncludeUppercase] = useState(true);
    const [includeLowercase, setIncludeLowercase] = useState(true);
    const [includeNumbers, setIncludeNumbers] = useState(true);
    const [includeSymbols, setIncludeSymbols] = useState(true);
    const [excludeSimilar, setExcludeSimilar] = useState(false);
    const [excludeAmbiguous, setExcludeAmbiguous] = useState(false);
    
    const [generatedPassword, setGeneratedPassword] = useState('');
    const [isGenerating, setIsGenerating] = useState(false);
    const [copied, setCopied] = useState(false);

    const calculateEntropy = () => {
        let poolSize = 0;
        if (includeUppercase) poolSize += 26;
        if (includeLowercase) poolSize += 26;
        if (includeNumbers) poolSize += 10;
        if (includeSymbols) poolSize += 30; // approx
        if (excludeSimilar) poolSize -= 6;
        if (excludeAmbiguous) poolSize -= 5;
        if (poolSize <= 0) poolSize = 26; // fallback
        
        const entropy = length * Math.log2(poolSize);
        return Math.round(entropy);
    };

    const handleGenerate = useCallback(async () => {
        setIsGenerating(true);
        try {
            const data = await passwordApi.generate({
                length,
                uppercase: includeUppercase,
                lowercase: includeLowercase,
                numbers: includeNumbers,
                symbols: includeSymbols,
                excludeAmbiguous: excludeAmbiguous,
                customExcludeChars: excludeSimilar ? 'iIlL1oO0' : undefined,
                count: 1
            });
            if (data.passwords && data.passwords.length > 0) {
                setGeneratedPassword(data.passwords[0].value);
                setCopied(false);
            }
        } catch (error) {
            console.error('Failed to generate password', error);
        } finally {
            setIsGenerating(false);
        }
    }, [length, includeUppercase, includeLowercase, includeNumbers, includeSymbols, excludeAmbiguous, excludeSimilar]);

    useEffect(() => {
        handleGenerate();
    }, [handleGenerate]);

    const handleCopy = () => {
        navigator.clipboard.writeText(generatedPassword);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const entropy = calculateEntropy();
    let strengthText = 'Weak';
    let strengthColor = 'bg-red-500';
    if (entropy > 50) { strengthText = 'Fair'; strengthColor = 'bg-yellow-500'; }
    if (entropy > 70) { strengthText = 'Good'; strengthColor = 'bg-blue-500'; }
    if (entropy > 90) { strengthText = 'Strong'; strengthColor = 'bg-emerald-500'; }
    if (entropy > 120) { strengthText = 'Excellent'; strengthColor = 'bg-emerald-600'; }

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
                    className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-2xl shadow-2xl overflow-hidden"
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className="p-6 border-b border-slate-200 dark:border-slate-800 flex justify-between items-center">
                        <h2 className="text-xl font-bold text-slate-900 dark:text-white">Enterprise Password Generator</h2>
                        <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full text-slate-500 transition-colors">
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    <div className="p-6 space-y-8">
                        {/* Generated Password Display */}
                        <div className="bg-slate-50 dark:bg-slate-800 rounded-xl p-6 relative group border border-slate-200 dark:border-slate-700">
                            <div className="flex items-center justify-between gap-4">
                                <div className="font-mono text-3xl font-medium tracking-wider text-slate-900 dark:text-white break-all">
                                    {generatedPassword || 'Generating...'}
                                </div>
                                <div className="flex flex-col gap-2 shrink-0">
                                    <button 
                                        onClick={handleCopy}
                                        className="p-2 bg-white dark:bg-slate-700 rounded-lg shadow-sm border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                                        title="Copy Password"
                                    >
                                        {copied ? <CheckCircle2 className="w-5 h-5 text-emerald-500" /> : <Copy className="w-5 h-5" />}
                                    </button>
                                    <button 
                                        onClick={handleGenerate}
                                        className="p-2 bg-white dark:bg-slate-700 rounded-lg shadow-sm border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                                        title="Regenerate"
                                    >
                                        <RefreshCw className={`w-5 h-5 ${isGenerating ? 'animate-spin' : ''}`} />
                                    </button>
                                </div>
                            </div>
                            
                            <div className="mt-6 flex flex-col gap-2">
                                <div className="flex justify-between items-center text-sm">
                                    <span className="font-medium text-slate-700 dark:text-slate-300">Strength: {strengthText}</span>
                                    <span className="text-slate-500">Entropy: {entropy} bits</span>
                                </div>
                                <div className="w-full h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                                    <div 
                                        className={`h-full ${strengthColor} transition-all duration-300`} 
                                        style={{ width: `${Math.min(100, (entropy / 128) * 100)}%` }} 
                                    />
                                </div>
                            </div>
                        </div>

                        {/* Options */}
                        <div className="space-y-6">
                            <div className="space-y-4">
                                <div className="flex justify-between items-center">
                                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Length</label>
                                    <span className="text-lg font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 px-3 py-1 rounded-lg">{length}</span>
                                </div>
                                <input 
                                    type="range" 
                                    min="8" 
                                    max="64" 
                                    value={length} 
                                    onChange={(e) => setLength(parseInt(e.target.value))}
                                    className="w-full accent-blue-600"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <label className="flex items-center gap-3 p-3 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer">
                                    <input type="checkbox" checked={includeUppercase} onChange={(e) => setIncludeUppercase(e.target.checked)} className="w-4 h-4 text-blue-600 rounded" />
                                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Uppercase (A-Z)</span>
                                </label>
                                <label className="flex items-center gap-3 p-3 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer">
                                    <input type="checkbox" checked={includeLowercase} onChange={(e) => setIncludeLowercase(e.target.checked)} className="w-4 h-4 text-blue-600 rounded" />
                                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Lowercase (a-z)</span>
                                </label>
                                <label className="flex items-center gap-3 p-3 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer">
                                    <input type="checkbox" checked={includeNumbers} onChange={(e) => setIncludeNumbers(e.target.checked)} className="w-4 h-4 text-blue-600 rounded" />
                                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Numbers (0-9)</span>
                                </label>
                                <label className="flex items-center gap-3 p-3 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer">
                                    <input type="checkbox" checked={includeSymbols} onChange={(e) => setIncludeSymbols(e.target.checked)} className="w-4 h-4 text-blue-600 rounded" />
                                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Symbols (!@#$)</span>
                                </label>
                                <label className="flex items-center gap-3 p-3 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer">
                                    <input type="checkbox" checked={excludeSimilar} onChange={(e) => setExcludeSimilar(e.target.checked)} className="w-4 h-4 text-blue-600 rounded" />
                                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Exclude Similar (i, l, 1, L, o, 0, O)</span>
                                </label>
                                <label className="flex items-center gap-3 p-3 border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer">
                                    <input type="checkbox" checked={excludeAmbiguous} onChange={(e) => setExcludeAmbiguous(e.target.checked)} className="w-4 h-4 text-blue-600 rounded" />
                                    <span className="text-sm font-medium text-slate-700 dark:text-slate-300">Exclude Ambiguous ({ } [ ] ( ) / \ ' " ` ~ , ; : . {'<'} {'>'})</span>
                                </label>
                            </div>
                        </div>
                    </div>

                    <div className="p-6 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-3">
                        <button 
                            onClick={onClose}
                            className="px-5 py-2.5 rounded-lg font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                        >
                            Cancel
                        </button>
                        <button 
                            onClick={() => onSelect(generatedPassword)}
                            className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg shadow-lg hover:shadow-blue-500/30 transition-all"
                        >
                            Use Password
                        </button>
                    </div>
                </motion.div>
            </motion.div>
        </AnimatePresence>
    );
}
