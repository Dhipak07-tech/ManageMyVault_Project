import { useEffect, useState } from 'react';
import { usePasswordStore } from '../../store/passwordStore';
import { Plus, KeyRound, Copy, Eye, MoreVertical, RefreshCw, Folder } from 'lucide-react';
import PasswordDetailDrawer from '../../components/passwords/PasswordDetailDrawer';
import PasswordFormDrawer from '../../components/passwords/PasswordFormDrawer';

export default function PasswordListPage() {
    const { passwords, isLoading, fetchPasswords, setSelectedPassword } = usePasswordStore();
    const [isFormOpen, setIsFormOpen] = useState(false);
    const [isDetailOpen, setIsDetailOpen] = useState(false);

    useEffect(() => {
        fetchPasswords();
    }, [fetchPasswords]);

    const handleCreateNew = () => {
        setSelectedPassword(null);
        setIsFormOpen(true);
    };

    const handleRowClick = (password: any) => {
        setSelectedPassword(password);
        setIsDetailOpen(true);
    };

    return (
        <div className="flex-1 p-8 bg-slate-50 dark:bg-slate-900 min-h-screen">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 dark:text-white flex items-center gap-3">
                        <KeyRound className="w-8 h-8 text-blue-600" />
                        Password Vault
                    </h1>
                    <p className="text-slate-500 mt-2">Manage your encrypted credentials</p>
                </div>
                <button
                    onClick={handleCreateNew}
                    className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-5 py-2.5 rounded-lg shadow-lg hover:shadow-blue-500/30 transition-all font-medium"
                >
                    <Plus className="w-5 h-5" />
                    New Password
                </button>
            </div>

            <div className="flex gap-6 h-[calc(100vh-12rem)]">
                {/* Folder Sidebar */}
                <div className="w-64 shrink-0 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 p-4 flex flex-col overflow-y-auto">
                    <div className="flex items-center justify-between mb-4 px-2">
                        <h3 className="font-semibold text-slate-900 dark:text-white uppercase tracking-wider text-xs">Folders</h3>
                        <button className="text-blue-600 hover:text-blue-700 dark:text-blue-400 p-1 bg-blue-50 dark:bg-blue-900/30 rounded">
                            <Plus className="w-4 h-4" />
                        </button>
                    </div>
                    <div className="space-y-1">
                        {['All Passwords', 'Microsoft 365', 'Azure', 'AWS', 'Servers', 'Firewalls', 'Networking', 'Domains'].map((folder, idx) => (
                            <button
                                key={folder}
                                className={`w-full flex items-center justify-between px-3 py-2 text-sm rounded-lg transition-colors ${idx === 0
                                        ? 'bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 font-medium'
                                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'
                                    }`}
                            >
                                <div className="flex items-center gap-3">
                                    <Folder className={`w-4 h-4 ${idx === 0 ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400'}`} />
                                    {folder}
                                </div>
                                <span className={`text-xs ${idx === 0 ? 'text-blue-600 dark:text-blue-400' : 'text-slate-400'}`}>
                                    {idx === 0 ? passwords.length : Math.floor(Math.random() * 5)}
                                </span>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Main Table */}
                <div className="flex-1 bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden flex flex-col">
                    <div className="overflow-x-auto flex-1">
                        <table className="w-full text-left text-sm text-slate-600 dark:text-slate-300">
                            <thead className="text-xs uppercase bg-slate-50 dark:bg-slate-900/50 text-slate-500 border-b border-slate-200 dark:border-slate-700">
                                <tr>
                                    <th className="px-6 py-4 font-medium">Name</th>
                                    <th className="px-6 py-4 font-medium">Username</th>
                                    <th className="px-6 py-4 font-medium">Category</th>
                                    <th className="px-6 py-4 font-medium">Organization</th>
                                    <th className="px-6 py-4 font-medium">Linked Asset</th>
                                    <th className="px-6 py-4 font-medium">Last Changed</th>
                                    <th className="px-6 py-4 font-medium">Expiry Date</th>
                                    <th className="px-6 py-4 font-medium">Owner</th>
                                    <th className="px-6 py-4 font-medium">Status</th>
                                    <th className="px-6 py-4 font-medium text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {isLoading ? (
                                    <tr>
                                        <td colSpan={10} className="px-6 py-12 text-center text-slate-500">
                                            <RefreshCw className="w-6 h-6 animate-spin mx-auto mb-2" />
                                            Loading vault...
                                        </td>
                                    </tr>
                                ) : passwords.length === 0 ? (
                                    <tr>
                                        <td colSpan={10} className="px-6 py-12 text-center text-slate-500">
                                            <Folder className="w-12 h-12 mx-auto text-slate-300 dark:text-slate-600 mb-3" />
                                            <p className="text-lg font-medium text-slate-700 dark:text-slate-300 mb-1">Your vault is empty</p>
                                            <p className="text-sm">Add your first password to get started.</p>
                                        </td>
                                    </tr>
                                ) : (
                                    passwords.map((pwd) => (
                                        <tr
                                            key={pwd.id}
                                            onClick={() => handleRowClick(pwd)}
                                            className="border-b border-slate-100 dark:border-slate-700/50 hover:bg-slate-50 dark:hover:bg-slate-800/80 cursor-pointer transition-colors"
                                        >
                                            <td className="px-6 py-4 font-medium text-slate-900 dark:text-white flex items-center gap-3">
                                                <div className="w-8 h-8 rounded bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center text-blue-600 dark:text-blue-400 font-bold uppercase">
                                                    {pwd.name.charAt(0)}
                                                </div>
                                                {pwd.name}
                                            </td>
                                            <td className="px-6 py-4">{pwd.username || '-'}</td>
                                            <td className="px-6 py-4">
                                                {pwd.category ? (
                                                    <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-700">
                                                        {pwd.category}
                                                    </span>
                                                ) : '-'}
                                            </td>
                                            <td className="px-6 py-4">{pwd.orgName || '-'}</td>
                                            <td className="px-6 py-4">
                                                {pwd.linkedAssets && pwd.linkedAssets.length > 0 ? pwd.linkedAssets.join(', ') : '-'}
                                            </td>
                                            <td className="px-6 py-4">
                                                {pwd.lastRotatedAt ? new Date(pwd.lastRotatedAt).toLocaleDateString() : (pwd.updatedAt ? new Date(pwd.updatedAt).toLocaleDateString() : '-')}
                                            </td>
                                            <td className="px-6 py-4">
                                                {pwd.nextRotationAt ? new Date(pwd.nextRotationAt).toLocaleDateString() : '-'}
                                            </td>
                                            <td className="px-6 py-4">{pwd.ownerName || '-'}</td>
                                            <td className="px-6 py-4">
                                                <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${pwd.status === 'Active' ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' :
                                                        pwd.status === 'Expiring Soon' ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' :
                                                            pwd.status === 'Expired' ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' :
                                                                'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400'
                                                    }`}>
                                                    {pwd.status || 'Active'}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 text-right">
                                                <div className="flex items-center justify-end gap-2">
                                                    <button className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded transition-colors" onClick={(e) => { e.stopPropagation(); navigator.clipboard.writeText(pwd.username || ''); }}>
                                                        <Copy className="w-4 h-4" />
                                                    </button>
                                                    <button className="p-2 text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-700 rounded transition-colors" onClick={(e) => { e.stopPropagation(); handleRowClick(pwd); }}>
                                                        <Eye className="w-4 h-4" />
                                                    </button>
                                                    <button className="p-2 text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-700 rounded transition-colors" onClick={(e) => e.stopPropagation()}>
                                                        <MoreVertical className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {isFormOpen && (
                <PasswordFormDrawer onClose={() => setIsFormOpen(false)} />
            )}
            {isDetailOpen && (
                <PasswordDetailDrawer onClose={() => setIsDetailOpen(false)} />
            )}
        </div>
    );
}
