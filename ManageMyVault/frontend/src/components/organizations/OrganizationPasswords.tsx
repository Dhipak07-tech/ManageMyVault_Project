import { useState, useEffect } from 'react';
import { KeyRound, Share2, AlertTriangle, ShieldAlert, Plus, Link as LinkIcon, Download, Grid, Folder, Search, Filter } from 'lucide-react';
import { usePasswordStore } from '../../store/passwordStore';
import PasswordDetailDrawer from '../passwords/PasswordDetailDrawer';
import PasswordFormDrawer from '../passwords/PasswordFormDrawer';

export default function OrganizationPasswords({ orgId }: { orgId: string }) {
    const { passwords, fetchPasswords, setSelectedPassword, isLoading } = usePasswordStore();
    const [view, setView] = useState<'grid' | 'folder'>('grid');
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [isDetailOpen, setIsDetailOpen] = useState(false);

    useEffect(() => {
        // In a real app we'd fetch passwords just for this orgId
        fetchPasswords([orgId]);
    }, [fetchPasswords, orgId]);

    const handleCreateNew = () => {
        setSelectedPassword(null);
        setIsFormOpen(true);
    };

    const handleRowClick = (password: any) => {
        setSelectedPassword(password);
        setIsDetailOpen(true);
    };

    // Calculate metrics
    const total = passwords.length;
    const shared = passwords.filter(p => p.isGlobal).length; // Mock shared logic
    const expiringSoon = passwords.filter(p => p.status === 'Expiring Soon').length;
    const expired = passwords.filter(p => p.status === 'Expired').length;
    const weak = passwords.filter(p => p.passwordStrength < 2).length;

    const metrics = [
        { label: 'Total Passwords', value: total, icon: KeyRound, color: 'text-blue-500', bg: 'bg-blue-500/10' },
        { label: 'Shared Passwords', value: shared, icon: Share2, color: 'text-purple-500', bg: 'bg-purple-500/10' },
        { label: 'Expiring Soon', value: expiringSoon, icon: AlertTriangle, color: 'text-yellow-500', bg: 'bg-yellow-500/10' },
        { label: 'Expired', value: expired, icon: ShieldAlert, color: 'text-red-500', bg: 'bg-red-500/10' },
        { label: 'Weak Passwords', value: weak, icon: AlertTriangle, color: 'text-orange-500', bg: 'bg-orange-500/10' },
    ];

    return (
        <div className="space-y-6">
            {/* Metrics Row */}
            <div className="grid grid-cols-5 gap-4">
                {metrics.map(metric => {
                    const Icon = metric.icon;
                    return (
                        <div key={metric.label} className="bg-slate-800/50 border border-slate-700/50 rounded-xl p-4 flex items-center gap-4">
                            <div className={`p-3 rounded-lg ${metric.bg} ${metric.color}`}>
                                <Icon size={20} />
                            </div>
                            <div>
                                <p className="text-sm font-medium text-slate-400">{metric.label}</p>
                                <p className="text-2xl font-bold text-white">{metric.value}</p>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Toolbar */}
            <div className="flex items-center justify-between bg-slate-800/50 border border-slate-700/50 p-4 rounded-xl">
                <div className="flex items-center gap-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 w-4 h-4" />
                        <input 
                            type="text" 
                            placeholder="Search passwords..." 
                            className="w-64 bg-slate-900 border border-slate-700 rounded-lg pl-9 pr-4 py-2 text-sm text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                        />
                    </div>
                    <button className="flex items-center gap-2 px-3 py-2 text-slate-300 border border-slate-700 rounded-lg hover:bg-slate-700 transition-colors text-sm font-medium">
                        <Filter size={16} /> Filter
                    </button>
                    <div className="flex border border-slate-700 rounded-lg overflow-hidden">
                        <button 
                            onClick={() => setView('grid')}
                            className={`p-2 transition-colors ${view === 'grid' ? 'bg-blue-600 text-white' : 'bg-slate-900 text-slate-400 hover:text-white'}`}
                        >
                            <Grid size={16} />
                        </button>
                        <button 
                            onClick={() => setView('folder')}
                            className={`p-2 transition-colors ${view === 'folder' ? 'bg-blue-600 text-white' : 'bg-slate-900 text-slate-400 hover:text-white'}`}
                        >
                            <Folder size={16} />
                        </button>
                    </div>
                </div>

                <div className="flex items-center gap-3">
                    <button className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors text-sm font-medium">
                        <Download size={16} /> Export
                    </button>
                    <button className="flex items-center gap-2 px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors text-sm font-medium">
                        <LinkIcon size={16} /> Link Existing
                    </button>
                    <button onClick={handleCreateNew} className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg shadow-lg hover:shadow-blue-500/20 transition-all text-sm font-medium">
                        <Plus size={16} /> Add Password
                    </button>
                </div>
            </div>

            {/* List View */}
            <div className="bg-slate-800/50 border border-slate-700/50 rounded-xl overflow-hidden">
                <table className="w-full text-left text-sm text-slate-300">
                    <thead className="text-xs uppercase bg-slate-900/50 text-slate-400 border-b border-slate-700/50">
                        <tr>
                            <th className="px-6 py-4 font-medium">Name</th>
                            <th className="px-6 py-4 font-medium">Category</th>
                            <th className="px-6 py-4 font-medium">Folder</th>
                            <th className="px-6 py-4 font-medium">Linked Assets</th>
                            <th className="px-6 py-4 font-medium">Status</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-700/50">
                        {isLoading ? (
                            <tr>
                                <td colSpan={5} className="px-6 py-12 text-center text-slate-500">Loading passwords...</td>
                            </tr>
                        ) : passwords.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="px-6 py-12 text-center text-slate-500">No passwords found in this organization.</td>
                            </tr>
                        ) : (
                            passwords.map((pwd) => (
                                <tr key={pwd.id} onClick={() => handleRowClick(pwd)} className="hover:bg-slate-700/30 cursor-pointer transition-colors">
                                    <td className="px-6 py-4 font-medium text-white flex items-center gap-3">
                                        <div className="w-8 h-8 rounded bg-blue-900/30 flex items-center justify-center text-blue-400 font-bold uppercase">
                                            {pwd.name.charAt(0)}
                                        </div>
                                        <div>
                                            {pwd.name}
                                            <div className="text-xs text-slate-500 font-normal">{pwd.username}</div>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        {pwd.category ? <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-slate-700">{pwd.category}</span> : '-'}
                                    </td>
                                    <td className="px-6 py-4 flex items-center gap-2">
                                        <Folder size={14} className="text-slate-500" />
                                        {pwd.folderId || 'Unsorted'}
                                    </td>
                                    <td className="px-6 py-4">
                                        {pwd.linkedAssets?.length ? `${pwd.linkedAssets.length} Assets` : '-'}
                                    </td>
                                    <td className="px-6 py-4">
                                        <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                                            pwd.status === 'Active' ? 'bg-emerald-500/10 text-emerald-400' :
                                            pwd.status === 'Expiring Soon' ? 'bg-yellow-500/10 text-yellow-400' :
                                            pwd.status === 'Expired' ? 'bg-red-500/10 text-red-400' :
                                            'bg-slate-800 text-slate-400'
                                        }`}>
                                            {pwd.status || 'Active'}
                                        </span>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {isFormOpen && <PasswordFormDrawer onClose={() => setIsFormOpen(false)} />}
            {isDetailOpen && <PasswordDetailDrawer onClose={() => setIsDetailOpen(false)} />}
        </div>
    );
}
