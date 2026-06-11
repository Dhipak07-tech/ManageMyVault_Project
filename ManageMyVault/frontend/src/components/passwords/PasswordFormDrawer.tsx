import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Save, Lock, AlertCircle } from 'lucide-react';
import { usePasswordStore } from '../../store/passwordStore';
import PasswordGeneratorModal from './PasswordGeneratorModal';
import api from '../../services/api';

export default function PasswordFormDrawer({ onClose }: { onClose: () => void }) {
    const { createPassword, updatePassword, selectedPassword, isLoading } = usePasswordStore();

    const [formData, setFormData] = useState({
        name: selectedPassword?.name || '',
        secretType: 'Password',
        username: selectedPassword?.username || '',
        password: '',
        url: selectedPassword?.url || '',
        orgId: selectedPassword?.orgId || '',
        category: selectedPassword?.category || '',
        folderId: selectedPassword?.folderId || '',
        linkedAssets: selectedPassword?.linkedAssets?.join(', ') || '',
        description: '', // map to notes?
        tags: selectedPassword?.tags?.join(', ') || '',
        notes: '',
        expiryDate: selectedPassword?.nextRotationAt ? selectedPassword.nextRotationAt.substring(0, 10) : '',
        requireReason: selectedPassword?.requireReason || false,
        isPersonal: selectedPassword?.isPersonal || false,
        isGlobal: selectedPassword?.isGlobal || false,
        isFavourite: selectedPassword?.isFavourite || false,
        autoRotateEnabled: selectedPassword?.autoRotateEnabled || false,
    });
    const [error, setError] = useState<string | null>(null);
    const [showGenerator, setShowGenerator] = useState(false);
    const [categories, setCategories] = useState<{ name: string, id: string }[]>([]);

    useEffect(() => {
        const fetchCategories = async () => {
            try {
                const res = await api.get('/passwords/categories');
                setCategories(res.data);
            } catch (err) {
                console.error("Failed to fetch categories", err);
            }
        };
        fetchCategories();
    }, []);

    const isEdit = !!selectedPassword;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
        }));
    };

    const handleSubmit = async (e: React.FormEvent, createNew: boolean = false) => {
        e.preventDefault();
        setError(null);

        try {
            const data = {
                ...formData,
                tags: formData.tags.split(',').map(t => t.trim()).filter(Boolean),
                rotationIntervalDays: formData.expiryDate ? Math.max(1, Math.floor((new Date(formData.expiryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24))) : null,
                notes: formData.description ? formData.description + '\n' + formData.notes : formData.notes
            };

            if (isEdit) {
                if (!data.password) delete (data as any).password;
                await updatePassword(selectedPassword.id, data);
            } else {
                if (!data.password) {
                    setError('Secret value is required for new entries');
                    return;
                }
                await createPassword(data);
            }
            if (createNew) {
                setFormData({
                    ...formData,
                    name: '',
                    username: '',
                    password: '',
                    url: '',
                    description: '',
                    tags: '',
                    notes: '',
                    expiryDate: ''
                });
            } else {
                onClose();
            }
        } catch (err: any) {
            setError(err.message || 'An error occurred while saving the password.');
        }
    };

    return (
        <AnimatePresence>
            <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex justify-end"
                onClick={onClose}
            >
                <motion.div
                    initial={{ x: '100%', opacity: 0 }}
                    animate={{ x: 0, opacity: 1 }}
                    exit={{ x: '100%', opacity: 0 }}
                    transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                    className="w-full max-w-2xl bg-white dark:bg-slate-900 h-full shadow-2xl overflow-y-auto flex flex-col"
                    onClick={(e) => e.stopPropagation()}
                >
                    <div className="sticky top-0 bg-white/80 dark:bg-slate-900/80 backdrop-blur border-b border-slate-200 dark:border-slate-800 p-6 flex justify-between items-center z-10">
                        <h2 className="text-xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
                            <Lock className="w-5 h-5 text-blue-600" />
                            {isEdit ? 'Edit Secret' : 'Add New Secret'}
                        </h2>
                        <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full text-slate-500 transition-colors">
                            <X className="w-5 h-5" />
                        </button>
                    </div>

                    <form className="p-6 flex-1 flex flex-col gap-6">
                        {error && (
                            <div className="p-3 bg-red-50 dark:bg-red-500/10 text-red-600 dark:text-red-400 rounded-lg text-sm flex items-start gap-2">
                                <AlertCircle className="w-4 h-4 mt-0.5" />
                                <span>{error}</span>
                            </div>
                        )}

                        <div className="grid grid-cols-2 gap-6">
                            <div className="space-y-1 col-span-2">
                                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Name *</label>
                                <input
                                    required
                                    type="text"
                                    name="name"
                                    value={formData.name}
                                    onChange={handleChange}
                                    placeholder="e.g. Production Database"
                                    className="w-full border border-slate-300 dark:border-slate-700 rounded-lg px-4 py-2 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                                />
                            </div>

                            <div className="space-y-1">
                                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Secret Type</label>
                                <select
                                    name="secretType"
                                    value={formData.secretType}
                                    onChange={handleChange}
                                    className="w-full border border-slate-300 dark:border-slate-700 rounded-lg px-4 py-2 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                                >
                                    <option value="Password">Password</option>
                                    <option value="API Key">API Key</option>
                                    <option value="SSH Key">SSH Key</option>
                                    <option value="Token">Token</option>
                                    <option value="Certificate">Certificate</option>
                                    <option value="Database Credential">Database Credential</option>
                                </select>
                            </div>

                            <div className="space-y-1">
                                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Username / ID</label>
                                <input
                                    type="text"
                                    name="username"
                                    value={formData.username}
                                    onChange={handleChange}
                                    placeholder="e.g. admin"
                                    className="w-full border border-slate-300 dark:border-slate-700 rounded-lg px-4 py-2 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                                />
                            </div>

                            <div className="space-y-1 col-span-2">
                                <div className="flex justify-between items-center">
                                    <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Secret Value {isEdit ? '' : '*'}</label>
                                    <button type="button" onClick={() => setShowGenerator(true)} className="text-xs font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400">
                                        Generate Strong Password
                                    </button>
                                </div>
                                <input
                                    type="password"
                                    name="password"
                                    required={!isEdit}
                                    value={formData.password}
                                    onChange={handleChange}
                                    placeholder={isEdit ? 'Leave blank to keep unchanged' : 'Enter strong secret'}
                                    className="w-full border border-slate-300 dark:border-slate-700 rounded-lg px-4 py-2 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                                />
                            </div>

                            <div className="space-y-1 col-span-2">
                                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Website URL</label>
                                <input
                                    type="url"
                                    name="url"
                                    value={formData.url}
                                    onChange={handleChange}
                                    placeholder="https://..."
                                    className="w-full border border-slate-300 dark:border-slate-700 rounded-lg px-4 py-2 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                                />
                            </div>

                            <div className="space-y-1">
                                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Organization</label>
                                <select
                                    name="orgId"
                                    value={formData.orgId}
                                    onChange={handleChange}
                                    className="w-full border border-slate-300 dark:border-slate-700 rounded-lg px-4 py-2 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                                >
                                    <option value="">Select Organization...</option>
                                    <option value="test">Acme Corp</option>
                                </select>
                            </div>

                            <div className="space-y-1">
                                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Folder</label>
                                <select
                                    name="folderId"
                                    value={formData.folderId}
                                    onChange={handleChange}
                                    className="w-full border border-slate-300 dark:border-slate-700 rounded-lg px-4 py-2 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                                >
                                    <option value="">Select Folder...</option>
                                    <option value="test">Servers</option>
                                </select>
                            </div>

                            <div className="space-y-1">
                                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Category</label>
                                <select
                                    name="category"
                                    value={formData.category}
                                    onChange={handleChange}
                                    className="w-full border border-slate-300 dark:border-slate-700 rounded-lg px-4 py-2 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                                >
                                    <option value="">Select Category...</option>
                                    {categories.map(cat => (
                                        <option key={cat.id} value={cat.name}>{cat.name}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="space-y-1">
                                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Expiry Date</label>
                                <input
                                    type="date"
                                    name="expiryDate"
                                    value={formData.expiryDate}
                                    onChange={handleChange}
                                    className="w-full border border-slate-300 dark:border-slate-700 rounded-lg px-4 py-2 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                                />
                            </div>

                            <div className="space-y-1 col-span-2">
                                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Linked Assets</label>
                                <input
                                    type="text"
                                    name="linkedAssets"
                                    value={formData.linkedAssets}
                                    onChange={handleChange}
                                    placeholder="Search assets to link..."
                                    className="w-full border border-slate-300 dark:border-slate-700 rounded-lg px-4 py-2 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                                />
                            </div>

                            <div className="space-y-1 col-span-2">
                                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Description</label>
                                <input
                                    type="text"
                                    name="description"
                                    value={formData.description}
                                    onChange={handleChange}
                                    placeholder="Brief description..."
                                    className="w-full border border-slate-300 dark:border-slate-700 rounded-lg px-4 py-2 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                                />
                            </div>

                            <div className="space-y-1 col-span-2">
                                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Tags (comma separated)</label>
                                <input
                                    type="text"
                                    name="tags"
                                    value={formData.tags}
                                    onChange={handleChange}
                                    placeholder="production, aws, critical"
                                    className="w-full border border-slate-300 dark:border-slate-700 rounded-lg px-4 py-2 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                                />
                            </div>

                            <div className="space-y-1 col-span-2">
                                <label className="text-sm font-medium text-slate-700 dark:text-slate-300">Secure Notes</label>
                                <textarea
                                    name="notes"
                                    value={formData.notes}
                                    onChange={handleChange}
                                    placeholder={isEdit ? "Cannot view notes here. Leave blank to keep unchanged." : "Additional secrets, instructions..."}
                                    rows={3}
                                    className="w-full border border-slate-300 dark:border-slate-700 rounded-lg px-4 py-2 bg-white dark:bg-slate-800 text-slate-900 dark:text-white focus:ring-2 focus:ring-blue-500 outline-none"
                                />
                            </div>

                            <div className="col-span-2 flex items-center gap-3 py-2">
                                <input
                                    type="checkbox"
                                    id="requireReason"
                                    name="requireReason"
                                    checked={formData.requireReason}
                                    onChange={handleChange}
                                    className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
                                />
                                <label htmlFor="requireReason" className="text-sm text-slate-700 dark:text-slate-300 font-medium">
                                    Require users to enter a reason to reveal this password
                                </label>
                            </div>
                        </div>

                        <div className="mt-auto pt-6 border-t border-slate-200 dark:border-slate-800 flex justify-end gap-3">
                            <button
                                type="button"
                                onClick={onClose}
                                className="px-5 py-2.5 rounded-lg font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                onClick={(e) => handleSubmit(e, true)}
                                disabled={isLoading}
                                className="px-5 py-2.5 rounded-lg font-medium text-blue-700 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors disabled:opacity-50"
                            >
                                Save & Create New
                            </button>
                            <button
                                type="button"
                                onClick={(e) => handleSubmit(e, false)}
                                disabled={isLoading}
                                className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg font-medium shadow-lg hover:shadow-blue-500/30 transition-all disabled:opacity-50"
                            >
                                <Save className="w-5 h-5" />
                                {isLoading ? 'Saving...' : 'Save'}
                            </button>
                        </div>
                    </form>
                </motion.div>
            </motion.div>

            {showGenerator && (
                <PasswordGeneratorModal
                    onClose={() => setShowGenerator(false)}
                    onSelect={(pwd) => {
                        setFormData(prev => ({ ...prev, password: pwd }));
                        setShowGenerator(false);
                    }}
                />
            )}
        </AnimatePresence>
    );
}
