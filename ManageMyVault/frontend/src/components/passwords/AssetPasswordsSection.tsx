import { useState, useEffect } from 'react';
import { KeyRound, Link as LinkIcon, Plus } from 'lucide-react';
import { passwordApi } from '../../services/passwords';
import type { PasswordResponseDto } from '../../services/passwords';
import PasswordRevealButton from '../passwords/PasswordRevealButton';
import PasswordDetailDrawer from '../passwords/PasswordDetailDrawer';
import { usePasswordStore } from '../../store/passwordStore';

interface AssetPasswordsSectionProps {
    entityType: string;
    entityId: string;
}

export default function AssetPasswordsSection({ entityType, entityId }: AssetPasswordsSectionProps) {
    const [linkedPasswords, setLinkedPasswords] = useState<PasswordResponseDto[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const { setSelectedPassword } = usePasswordStore();
    const [isDetailOpen, setIsDetailOpen] = useState(false);

    useEffect(() => {
        const fetchLinked = async () => {
            try {
                setIsLoading(true);
                const data = await passwordApi.getLinkedPasswords(entityType, entityId);
                setLinkedPasswords(data);
            } catch (err) {
                console.error("Failed to fetch linked passwords", err);
            } finally {
                setIsLoading(false);
            }
        };
        fetchLinked();
    }, [entityType, entityId]);

    const handleOpenDetail = (password: PasswordResponseDto) => {
        setSelectedPassword(password);
        setIsDetailOpen(true);
    };

    return (
        <div className="mt-8 border border-slate-800 rounded-xl bg-surface overflow-hidden">
            <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-slate-900/50">
                <div className="flex items-center gap-2 text-white font-medium">
                    <KeyRound className="text-blue-500 w-5 h-5" />
                    Linked Credentials
                    <span className="ml-2 bg-slate-800 text-slate-400 text-xs px-2 py-0.5 rounded-full">{linkedPasswords.length}</span>
                </div>
                <div className="flex gap-2">
                    <button className="flex items-center gap-2 px-3 py-1.5 text-sm bg-slate-800 hover:bg-slate-700 text-white rounded-lg transition-colors border border-slate-700">
                        <LinkIcon size={14} /> Link Existing
                    </button>
                    <button className="flex items-center gap-2 px-3 py-1.5 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors shadow-lg shadow-blue-500/20">
                        <Plus size={14} /> Add New
                    </button>
                </div>
            </div>

            <div className="p-0">
                <table className="w-full text-left text-sm text-slate-300">
                    <thead className="bg-slate-900/30 text-xs uppercase text-slate-500">
                        <tr>
                            <th className="px-6 py-3 font-medium">Password Name</th>
                            <th className="px-6 py-3 font-medium">Username</th>
                            <th className="px-6 py-3 font-medium">Category</th>
                            <th className="px-6 py-3 font-medium">Status</th>
                            <th className="px-6 py-3 font-medium text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/50">
                        {isLoading ? (
                            <tr>
                                <td colSpan={5} className="px-6 py-8 text-center text-slate-500">Loading credentials...</td>
                            </tr>
                        ) : linkedPasswords.length === 0 ? (
                            <tr>
                                <td colSpan={5} className="px-6 py-8 text-center text-slate-500">
                                    No credentials linked to this {entityType.toLowerCase()}.
                                </td>
                            </tr>
                        ) : (
                            linkedPasswords.map(pwd => (
                                <tr key={pwd.id} className="hover:bg-slate-800/30 transition-colors group">
                                    <td className="px-6 py-3 font-medium text-white cursor-pointer" onClick={() => handleOpenDetail(pwd)}>
                                        {pwd.name}
                                    </td>
                                    <td className="px-6 py-3">{pwd.username || '-'}</td>
                                    <td className="px-6 py-3">
                                        <span className="px-2 py-1 bg-slate-800 rounded-md text-xs">{pwd.category || 'Uncategorized'}</span>
                                    </td>
                                    <td className="px-6 py-3">
                                        <span className={`px-2 py-1 rounded-full text-xs ${pwd.status === 'Active' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-red-500/10 text-red-400'}`}>
                                            {pwd.status || 'Active'}
                                        </span>
                                    </td>
                                    <td className="px-6 py-3 text-right">
                                        <PasswordRevealButton password={pwd} />
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>

            {isDetailOpen && <PasswordDetailDrawer onClose={() => setIsDetailOpen(false)} />}
        </div>
    );
}
