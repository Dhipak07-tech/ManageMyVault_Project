import { useEffect, useMemo } from 'react';
import { usePasswordStore } from '../../store/passwordStore';
import { KeyRound, Share2, AlertTriangle, ShieldAlert, Clock, Activity } from 'lucide-react';

export default function PasswordDashboard() {
    const { passwords, isLoading, fetchPasswords } = usePasswordStore();

    useEffect(() => {
        fetchPasswords();
    }, [fetchPasswords]);

    const stats = useMemo(() => {
        const now = new Date();
        const next7Days = new Date();
        next7Days.setDate(now.getDate() + 7);

        return {
            total: passwords.length,
            shared: passwords.filter(p => p.isGlobal).length, // simplified for now
            expiringSoon: passwords.filter(p => p.nextRotationAt && new Date(p.nextRotationAt) <= next7Days && new Date(p.nextRotationAt) >= now).length,
            expired: passwords.filter(p => p.nextRotationAt && new Date(p.nextRotationAt) < now).length,
            recentlyUpdated: passwords.filter(p => p.updatedAt && new Date(p.updatedAt).getTime() > Date.now() - 7 * 24 * 60 * 60 * 1000).length,
        };
    }, [passwords]);

    const healthScore = useMemo(() => {
        if (passwords.length === 0) return 100;
        let penalty = 0;
        penalty += stats.expired * 10;
        penalty += stats.expiringSoon * 5;
        // Add more penalties based on passwordStrength if available
        return Math.max(0, 100 - penalty);
    }, [stats, passwords]);

    return (
        <div className="flex-1 p-8 bg-slate-50 dark:bg-slate-900 min-h-screen">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
                    <Activity className="w-8 h-8 text-indigo-600" />
                    Password Dashboard
                </h1>
                <p className="text-slate-500 mt-2">Overview of your vault's security and health.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-6 mb-8">
                {/* Total Passwords */}
                <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Total Passwords</p>
                            <h3 className="text-3xl font-bold text-slate-900 dark:text-white mt-2">{isLoading ? '-' : stats.total}</h3>
                        </div>
                        <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg text-blue-600 dark:text-blue-400">
                            <KeyRound className="w-6 h-6" />
                        </div>
                    </div>
                </div>

                {/* Shared Passwords */}
                <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Shared Passwords</p>
                            <h3 className="text-3xl font-bold text-slate-900 dark:text-white mt-2">{isLoading ? '-' : stats.shared}</h3>
                        </div>
                        <div className="p-3 bg-purple-100 dark:bg-purple-900/30 rounded-lg text-purple-600 dark:text-purple-400">
                            <Share2 className="w-6 h-6" />
                        </div>
                    </div>
                </div>

                {/* Expiring Soon */}
                <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Expiring Soon</p>
                            <h3 className="text-3xl font-bold text-slate-900 dark:text-white mt-2">{isLoading ? '-' : stats.expiringSoon}</h3>
                        </div>
                        <div className="p-3 bg-yellow-100 dark:bg-yellow-900/30 rounded-lg text-yellow-600 dark:text-yellow-400">
                            <AlertTriangle className="w-6 h-6" />
                        </div>
                    </div>
                </div>

                {/* Expired */}
                <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Expired</p>
                            <h3 className="text-3xl font-bold text-slate-900 dark:text-white mt-2">{isLoading ? '-' : stats.expired}</h3>
                        </div>
                        <div className="p-3 bg-red-100 dark:bg-red-900/30 rounded-lg text-red-600 dark:text-red-400">
                            <ShieldAlert className="w-6 h-6" />
                        </div>
                    </div>
                </div>

                {/* Recently Updated */}
                <div className="bg-white dark:bg-slate-800 rounded-xl p-6 shadow-sm border border-slate-200 dark:border-slate-700">
                    <div className="flex justify-between items-start">
                        <div>
                            <p className="text-sm font-medium text-slate-500 dark:text-slate-400">Recently Updated</p>
                            <h3 className="text-3xl font-bold text-slate-900 dark:text-white mt-2">{isLoading ? '-' : stats.recentlyUpdated}</h3>
                        </div>
                        <div className="p-3 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg text-emerald-600 dark:text-emerald-400">
                            <Clock className="w-6 h-6" />
                        </div>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Health Score */}
                <div className="lg:col-span-1 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-8 flex flex-col items-center justify-center text-center">
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-6">Password Health Score</h3>
                    <div className="relative w-48 h-48 flex items-center justify-center">
                        <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                            <path
                                className="text-slate-200 dark:text-slate-700"
                                strokeWidth="3"
                                stroke="currentColor"
                                fill="none"
                                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                            />
                            <path
                                className={`${healthScore > 80 ? 'text-green-500' : healthScore > 50 ? 'text-yellow-500' : 'text-red-500'}`}
                                strokeWidth="3"
                                strokeDasharray={`${healthScore}, 100`}
                                strokeLinecap="round"
                                stroke="currentColor"
                                fill="none"
                                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                            />
                        </svg>
                        <div className="absolute flex flex-col items-center">
                            <span className="text-4xl font-bold text-slate-900 dark:text-white">{healthScore}</span>
                            <span className="text-xs text-slate-500">/ 100</span>
                        </div>
                    </div>
                    <p className="mt-6 text-sm text-slate-600 dark:text-slate-400">
                        {healthScore > 80 ? 'Your vault is in great shape!' : healthScore > 50 ? 'Some passwords need your attention.' : 'Critical security issues detected.'}
                    </p>
                </div>

                {/* Recent Activity or Action Required */}
                <div className="lg:col-span-2 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-6">
                    <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-6">Action Required</h3>
                    {stats.expired > 0 || stats.expiringSoon > 0 ? (
                        <div className="space-y-4">
                            {passwords.filter(p => p.status === 'Expired').slice(0, 3).map(pwd => (
                                <div key={pwd.id} className="flex items-center justify-between p-4 rounded-lg bg-red-50 dark:bg-red-900/10 border border-red-100 dark:border-red-900/20">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-full bg-red-100 dark:bg-red-900/30 flex items-center justify-center text-red-600 dark:text-red-400">
                                            <ShieldAlert className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <h4 className="font-medium text-slate-900 dark:text-white">{pwd.name}</h4>
                                            <p className="text-sm text-red-600 dark:text-red-400">Password has expired and must be rotated immediately.</p>
                                        </div>
                                    </div>
                                    <button className="px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
                                        Rotate Now
                                    </button>
                                </div>
                            ))}
                            {passwords.filter(p => p.status === 'Expiring Soon').slice(0, 3).map(pwd => (
                                <div key={pwd.id} className="flex items-center justify-between p-4 rounded-lg bg-yellow-50 dark:bg-yellow-900/10 border border-yellow-100 dark:border-yellow-900/20">
                                    <div className="flex items-center gap-4">
                                        <div className="w-10 h-10 rounded-full bg-yellow-100 dark:bg-yellow-900/30 flex items-center justify-center text-yellow-600 dark:text-yellow-400">
                                            <AlertTriangle className="w-5 h-5" />
                                        </div>
                                        <div>
                                            <h4 className="font-medium text-slate-900 dark:text-white">{pwd.name}</h4>
                                            <p className="text-sm text-yellow-700 dark:text-yellow-400">Password will expire on {pwd.nextRotationAt ? new Date(pwd.nextRotationAt).toLocaleDateString() : 'soon'}.</p>
                                        </div>
                                    </div>
                                    <button className="px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors">
                                        Review
                                    </button>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-12">
                            <ShieldAlert className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-4" />
                            <p className="text-slate-500">No passwords currently require immediate action.</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
