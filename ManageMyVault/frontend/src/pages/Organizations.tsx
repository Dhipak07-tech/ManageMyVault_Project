import { useEffect, useState } from 'react';
import { Search, Filter, Plus, Building2 } from 'lucide-react';
import api from '../services/api';

interface Organization {
  id: string;
  name: string;
  status: string;
}

import { useNavigate } from 'react-router-dom';

export function Organizations() {
  const [orgs, setOrgs] = useState<Organization[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/organizations')
      .then(res => {
        setOrgs(Array.isArray(res.data) ? res.data : []);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <Building2 className="text-accent" />
            Organizations
          </h1>
          <p className="text-slate-400">Manage all your clients and internal organizations.</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-accent text-white rounded-md hover:bg-indigo-600 transition-colors font-medium text-sm">
          <Plus size={16} />
          New Organization
        </button>
      </div>

      <div className="flex items-center gap-4 bg-surface p-3 rounded-lg border border-slate-800">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input 
            type="text" 
            placeholder="Search organizations..." 
            className="w-full bg-slate-800 border border-slate-700 rounded-md pl-9 pr-4 py-1.5 text-sm text-white focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent"
          />
        </div>
        <button className="flex items-center gap-2 px-3 py-1.5 text-slate-300 border border-slate-700 rounded-md hover:bg-slate-800">
          <Filter size={16} />
          <span className="text-sm font-medium">Filter</span>
        </button>
      </div>

      {loading ? (
        <div className="text-center py-12 text-slate-400">Loading...</div>
      ) : orgs.length === 0 ? (
        <div className="text-center py-12 border border-dashed border-slate-700 rounded-lg">
          <Building2 size={48} className="mx-auto text-slate-600 mb-4" />
          <h3 className="text-lg font-medium text-white mb-1">No organizations found</h3>
          <p className="text-slate-400 text-sm mb-4">Get started by creating your first organization.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {orgs.map(org => (
            <div key={org.id} onClick={() => navigate(`/organizations/${org.id}`)} className="border border-slate-800 bg-surface rounded-lg p-5 hover:border-slate-600 cursor-pointer transition-colors">
              <div className="flex justify-between items-start mb-4">
                <h3 className="text-lg font-bold text-white truncate">{org.name}</h3>
                <span className={`px-2 py-0.5 text-xs rounded-full font-medium ${org.status === 'Active' ? 'bg-success/20 text-success' : 'bg-slate-700 text-slate-300'}`}>
                  {org.status}
                </span>
              </div>
              <div className="flex gap-4 text-sm text-slate-400">
                <div>
                  <span className="block text-white font-medium text-lg">0</span>
                  Configs
                </div>
                <div>
                  <span className="block text-white font-medium text-lg">0</span>
                  Passwords
                </div>
                <div>
                  <span className="block text-white font-medium text-lg">0</span>
                  Docs
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
