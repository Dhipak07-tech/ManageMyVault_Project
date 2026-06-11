import { useState, useEffect } from 'react';
import { Settings, Plus, Edit2, Trash2, Shield, Network, Server, Database, Globe, Cloud, Key, FileText, CheckCircle2 } from 'lucide-react';
import api from '../../services/api';

interface PasswordCategory {
    id: string;
    name: string;
    color: string;
    icon: string;
    isDefault: boolean;
    restrictedToRoles: string[];
}

export default function CategoryManagement() {
    const [categories, setCategories] = useState<PasswordCategory[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [currentCategory, setCurrentCategory] = useState<Partial<PasswordCategory>>({});

    const ICONS = {
        Cloud: Cloud, ShieldAlert: Shield, Network: Network, Server: Server, Database: Database, Globe: Globe, Key: Key, FileText: FileText
    };

    const COLORS = [
        { name: 'blue', class: 'bg-blue-500' },
        { name: 'emerald', class: 'bg-emerald-500' },
        { name: 'red', class: 'bg-red-500' },
        { name: 'orange', class: 'bg-orange-500' },
        { name: 'purple', class: 'bg-purple-500' },
        { name: 'indigo', class: 'bg-indigo-500' },
        { name: 'yellow', class: 'bg-yellow-500' },
        { name: 'slate', class: 'bg-slate-500' },
    ];

    const fetchCategories = async () => {
        try {
            setIsLoading(true);
            const res = await api.get('/passwords/categories');
            setCategories(res.data);
        } catch (error) {
            console.error("Failed to fetch categories:", error);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchCategories();
    }, []);

    const handleSave = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            if (currentCategory.id) {
                await api.put(`/passwords/categories/${currentCategory.id}`, currentCategory);
            } else {
                await api.post('/passwords/categories', currentCategory);
            }
            fetchCategories();
            setIsEditModalOpen(false);
        } catch (error) {
            console.error("Failed to save category:", error);
        }
    };

    const handleDelete = async (id: string) => {
        if (!confirm('Are you sure you want to delete this category?')) return;
        try {
            await api.delete(`/passwords/categories/${id}`);
            fetchCategories();
        } catch (error) {
            console.error("Failed to delete category:", error);
        }
    };

    const openEditModal = (category: PasswordCategory) => {
        setCurrentCategory(category);
        setIsEditModalOpen(true);
    };

    const openCreateModal = () => {
        setCurrentCategory({ name: '', color: 'blue', icon: 'Key', restrictedToRoles: [] });
        setIsEditModalOpen(true);
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
                        <Settings className="text-blue-500" />
                        Category Management
                    </h1>
                    <p className="text-slate-400">Manage password categories, colors, icons, and permissions.</p>
                </div>
                <button onClick={openCreateModal} className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors font-medium">
                    <Plus size={16} /> New Category
                </button>
            </div>

            <div className="bg-surface border border-slate-800 rounded-xl overflow-hidden">
                <table className="w-full text-left text-sm text-slate-300">
                    <thead className="bg-slate-900/50 text-xs uppercase text-slate-500 border-b border-slate-800">
                        <tr>
                            <th className="px-6 py-4 font-medium">Category Name</th>
                            <th className="px-6 py-4 font-medium">Permissions</th>
                            <th className="px-6 py-4 font-medium">Type</th>
                            <th className="px-6 py-4 font-medium text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/50">
                        {isLoading ? (
                            <tr><td colSpan={4} className="px-6 py-12 text-center">Loading categories...</td></tr>
                        ) : categories.map(cat => {
                            const IconCmp = ICONS[cat.icon as keyof typeof ICONS] || Key;
                            return (
                                <tr key={cat.id} className="hover:bg-slate-800/30 transition-colors">
                                    <td className="px-6 py-4">
                                        <div className="flex items-center gap-3">
                                            <div className={`p-2 rounded-lg bg-${cat.color}-500/10 text-${cat.color}-500`}>
                                                <IconCmp size={18} />
                                            </div>
                                            <span className="font-medium text-white">{cat.name}</span>
                                        </div>
                                    </td>
                                    <td className="px-6 py-4">
                                        {cat.restrictedToRoles && cat.restrictedToRoles.length > 0 ? (
                                            <div className="flex gap-1">
                                                {cat.restrictedToRoles.map(role => (
                                                    <span key={role} className="px-2 py-0.5 bg-slate-800 text-slate-400 text-xs rounded-md">{role}</span>
                                                ))}
                                            </div>
                                        ) : (
                                            <span className="text-slate-500 text-xs">Public</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4">
                                        {cat.isDefault ? (
                                            <span className="px-2 py-1 bg-slate-800 text-slate-400 text-xs rounded-md">Default</span>
                                        ) : (
                                            <span className="px-2 py-1 bg-blue-500/10 text-blue-400 text-xs rounded-md">Custom</span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 text-right">
                                        <div className="flex justify-end gap-2">
                                            <button onClick={() => openEditModal(cat)} className="p-2 text-slate-400 hover:text-white bg-slate-800 rounded-md transition-colors">
                                                <Edit2 size={14} />
                                            </button>
                                            <button onClick={() => handleDelete(cat.id)} disabled={cat.isDefault} className={`p-2 rounded-md transition-colors ${cat.isDefault ? 'text-slate-600 bg-slate-800/50 cursor-not-allowed' : 'text-red-400 hover:text-white bg-red-500/10 hover:bg-red-500'}`}>
                                                <Trash2 size={14} />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            );
                        })}
                    </tbody>
                </table>
            </div>

            {isEditModalOpen && (
                <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
                    <div className="bg-surface border border-slate-800 rounded-xl w-full max-w-md shadow-2xl overflow-hidden">
                        <div className="p-4 border-b border-slate-800 bg-slate-900/50 flex justify-between items-center">
                            <h3 className="text-lg font-medium text-white">{currentCategory.id ? 'Edit Category' : 'New Category'}</h3>
                        </div>
                        <form onSubmit={handleSave} className="p-6 space-y-6">
                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-300">Category Name</label>
                                <input 
                                    required
                                    type="text" 
                                    value={currentCategory.name || ''} 
                                    onChange={e => setCurrentCategory({...currentCategory, name: e.target.value})}
                                    className="w-full bg-slate-900 border border-slate-700 rounded-lg px-4 py-2 text-white focus:ring-2 focus:ring-blue-500 outline-none"
                                />
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-300">Color</label>
                                <div className="flex gap-2 flex-wrap">
                                    {COLORS.map(color => (
                                        <button 
                                            key={color.name}
                                            type="button"
                                            onClick={() => setCurrentCategory({...currentCategory, color: color.name})}
                                            className={`w-8 h-8 rounded-full ${color.class} flex items-center justify-center transition-transform ${currentCategory.color === color.name ? 'ring-2 ring-white scale-110' : 'opacity-50 hover:opacity-100'}`}
                                        >
                                            {currentCategory.color === color.name && <CheckCircle2 size={16} className="text-white" />}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium text-slate-300">Icon</label>
                                <div className="grid grid-cols-4 gap-2">
                                    {Object.keys(ICONS).map(iconName => {
                                        const IconCmp = ICONS[iconName as keyof typeof ICONS];
                                        return (
                                            <button 
                                                key={iconName}
                                                type="button"
                                                onClick={() => setCurrentCategory({...currentCategory, icon: iconName})}
                                                className={`p-3 rounded-lg border flex items-center justify-center transition-colors ${currentCategory.icon === iconName ? 'bg-blue-500/20 border-blue-500 text-blue-500' : 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white'}`}
                                            >
                                                <IconCmp size={20} />
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
                                <button type="button" onClick={() => setIsEditModalOpen(false)} className="px-4 py-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors">
                                    Cancel
                                </button>
                                <button type="submit" className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white transition-colors">
                                    Save Category
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
