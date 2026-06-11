import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Shield, Copy, Lock, AlertCircle, Clock } from 'lucide-react';
import { passwordApi } from '../../services/passwords';
import type { SharedPasswordResponse } from '../../services/passwords';

export default function ShareAccessPage() {
    const { token } = useParams<{ token: string }>();
    const [pin, setPin] = useState('');
    const [status, setStatus] = useState<'initial' | 'requires_pin' | 'loading' | 'success' | 'error'>('initial');
    const [data, setData] = useState<SharedPasswordResponse | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [timeLeft, setTimeLeft] = useState<number | null>(null);
    const [copied, setCopied] = useState(false);

    useEffect(() => {
        // Initial attempt without pin
        handleAccess();
    }, [token]);

    useEffect(() => {
        if (data?.expiresInSeconds) {
            setTimeLeft(data.expiresInSeconds);
            const interval = setInterval(() => {
                setTimeLeft((prev) => {
                    if (prev === null || prev <= 1) {
                        clearInterval(interval);
                        setStatus('error');
                        setError('This share link has expired and self-destructed.');
                        setData(null);
                        return 0;
                    }
                    return prev - 1;
                });
            }, 1000);
            return () => clearInterval(interval);
        }
    }, [data]);

    const handleAccess = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();
        
        setStatus('loading');
        setError(null);
        
        try {
            if (!token) throw new Error('Invalid link');
            
            const response = await passwordApi.accessShareLink(token, pin || undefined);
            setData(response);
            setStatus('success');
        } catch (err: any) {
            const msg = err.response?.data?.message || err.message;
            if (msg.includes('PIN')) {
                setStatus('requires_pin');
                if (pin) setError('Incorrect PIN. Please try again.');
            } else {
                setStatus('error');
                setError(msg || 'Failed to access share link. It may have expired or been deleted.');
            }
        }
    };

    const handleCopy = (text: string) => {
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const formatTime = (seconds: number) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m}:${s.toString().padStart(2, '0')}`;
    };

    return (
        <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4 selection:bg-emerald-500/30">
            <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/cubes.png')] opacity-5 mix-blend-overlay"></div>
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-emerald-500/10 blur-[120px] rounded-full pointer-events-none"></div>
            
            <AnimatePresence mode="wait">
                <motion.div
                    key={status}
                    initial={{ opacity: 0, y: 20, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -20, scale: 0.95 }}
                    className="w-full max-w-lg bg-slate-800 border border-slate-700/50 rounded-2xl shadow-2xl overflow-hidden relative z-10"
                >
                    <div className="p-6 text-center border-b border-slate-700/50 bg-slate-800/80 backdrop-blur">
                        <div className="w-16 h-16 bg-emerald-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-emerald-500/20 shadow-[0_0_15px_rgba(16,185,129,0.2)]">
                            <Shield className="w-8 h-8 text-emerald-400" />
                        </div>
                        <h1 className="text-2xl font-bold text-white tracking-tight">SafeShare™ Access</h1>
                        <p className="text-slate-400 mt-2 text-sm">Secure, self-destructing credential delivery</p>
                    </div>

                    <div className="p-8">
                        {status === 'loading' && (
                            <div className="text-center py-8">
                                <div className="w-12 h-12 border-4 border-slate-600 border-t-emerald-500 rounded-full animate-spin mx-auto mb-4"></div>
                                <p className="text-slate-400">Decrypting payload...</p>
                            </div>
                        )}

                        {status === 'error' && (
                            <div className="text-center py-6 space-y-4">
                                <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mx-auto text-red-400 border border-red-500/20">
                                    <AlertCircle className="w-8 h-8" />
                                </div>
                                <h3 className="text-xl font-bold text-white">Access Denied</h3>
                                <p className="text-slate-400">{error}</p>
                            </div>
                        )}

                        {status === 'requires_pin' && (
                            <form onSubmit={handleAccess} className="space-y-6">
                                <div className="text-center space-y-2 mb-6">
                                    <Lock className="w-10 h-10 text-emerald-400 mx-auto" />
                                    <p className="text-slate-300">This share link is protected by a PIN.</p>
                                </div>
                                
                                {error && (
                                    <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 rounded-lg text-sm text-center">
                                        {error}
                                    </div>
                                )}

                                <div className="space-y-2">
                                    <label className="text-sm font-medium text-slate-300 uppercase tracking-widest">Access PIN</label>
                                    <input 
                                        type="password" 
                                        value={pin}
                                        onChange={(e) => setPin(e.target.value)}
                                        className="w-full bg-slate-900 border border-slate-700 text-white rounded-lg px-4 py-3 focus:outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-center tracking-[0.5em] text-xl font-mono transition-all"
                                        placeholder="••••"
                                        maxLength={8}
                                        autoFocus
                                    />
                                </div>
                                
                                <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold py-3 px-4 rounded-lg shadow-[0_0_15px_rgba(16,185,129,0.3)] hover:shadow-[0_0_25px_rgba(16,185,129,0.5)] transition-all">
                                    Unlock Payload
                                </button>
                            </form>
                        )}

                        {status === 'success' && data && (
                            <div className="space-y-6">
                                <div className="flex items-center justify-between p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 mb-6">
                                    <div className="flex items-center gap-2 text-sm font-medium">
                                        <Clock className="w-4 h-4 animate-pulse" />
                                        Self-Destruct Sequence Initiated
                                    </div>
                                    <div className="font-mono text-lg font-bold tracking-wider">
                                        {timeLeft !== null ? formatTime(timeLeft) : '00:00'}
                                    </div>
                                </div>

                                <div className="space-y-1">
                                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Item Name</label>
                                    <div className="text-lg font-medium text-white">{data.name}</div>
                                </div>

                                {data.username && (
                                    <div className="space-y-1">
                                        <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Username</label>
                                        <div className="flex bg-slate-900 border border-slate-700 rounded-lg overflow-hidden">
                                            <input type="text" readOnly value={data.username} className="flex-1 bg-transparent px-4 py-3 text-white outline-none font-mono" />
                                            <button onClick={() => handleCopy(data.username!)} className="px-4 hover:bg-slate-700 text-slate-400 transition-colors border-l border-slate-700">
                                                <Copy className="w-5 h-5" />
                                            </button>
                                        </div>
                                    </div>
                                )}

                                <div className="space-y-1">
                                    <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Password</label>
                                    <div className="flex bg-slate-900 border border-emerald-500/30 rounded-lg overflow-hidden shadow-[0_0_10px_rgba(16,185,129,0.1)]">
                                        <input type="text" readOnly value={data.value} className="flex-1 bg-transparent px-4 py-3 text-emerald-400 outline-none font-mono text-lg tracking-wider" />
                                        <button onClick={() => handleCopy(data.value)} className="px-4 hover:bg-slate-700 text-slate-400 transition-colors border-l border-slate-700 flex items-center justify-center min-w-[3rem]">
                                            {copied ? <span className="text-emerald-400 font-bold text-sm">COPIED</span> : <Copy className="w-5 h-5" />}
                                        </button>
                                    </div>
                                </div>

                                {data.url && (
                                    <div className="space-y-1">
                                        <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">URL</label>
                                        <a href={data.url} target="_blank" rel="noreferrer" className="block text-blue-400 hover:text-blue-300 transition-colors">
                                            {data.url}
                                        </a>
                                    </div>
                                )}

                                {data.notes && (
                                    <div className="space-y-1">
                                        <label className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Secure Notes</label>
                                        <div className="p-4 bg-slate-900 border border-slate-700 rounded-lg text-slate-300 text-sm whitespace-pre-wrap font-mono">
                                            {data.notes}
                                        </div>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                </motion.div>
            </AnimatePresence>
        </div>
    );
}
