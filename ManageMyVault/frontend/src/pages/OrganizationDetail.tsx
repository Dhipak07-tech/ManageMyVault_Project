import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Building2, ArrowLeft, Users, Server, Globe, Lock, Network, ShieldCheck } from 'lucide-react';
import OrganizationPasswords from '../components/organizations/OrganizationPasswords';

export function OrganizationDetail() {
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState('passwords');

  const tabs = [
    { id: 'overview', name: 'Overview', icon: Building2 },
    { id: 'contacts', name: 'Contacts', icon: Users },
    { id: 'assets', name: 'Assets', icon: Server },
    { id: 'domains', name: 'Domains', icon: Globe },
    { id: 'ssl', name: 'SSL', icon: ShieldCheck },
    { id: 'networks', name: 'Networks', icon: Network },
    { id: 'passwords', name: 'Passwords', icon: Lock },
  ];

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)]">
      <div className="flex items-center gap-4 mb-6">
        <Link to="/organizations" className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors">
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <Building2 className="text-blue-500" />
            Acme Corporation
            <span className="px-2.5 py-1 text-xs font-medium bg-emerald-500/10 text-emerald-500 rounded-full">Active</span>
          </h1>
          <p className="text-slate-400 text-sm mt-1">Manage organization details, assets, and credentials.</p>
        </div>
      </div>

      <div className="flex border-b border-slate-800 mb-6 shrink-0 overflow-x-auto hide-scrollbar">
        {tabs.map(tab => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-6 py-3 border-b-2 font-medium text-sm transition-colors whitespace-nowrap ${
                isActive 
                  ? 'border-blue-500 text-blue-500' 
                  : 'border-transparent text-slate-400 hover:text-slate-300 hover:border-slate-700'
              }`}
            >
              <Icon size={16} />
              {tab.name}
            </button>
          );
        })}
      </div>

      <div className="flex-1 overflow-y-auto">
        {activeTab === 'passwords' && <OrganizationPasswords orgId={id || ''} />}
        {activeTab !== 'passwords' && (
          <div className="p-12 text-center border border-dashed border-slate-800 rounded-xl">
            <h3 className="text-lg font-medium text-white mb-2">Work in Progress</h3>
            <p className="text-slate-400">The {tabs.find(t => t.id === activeTab)?.name} module is currently under development.</p>
          </div>
        )}
      </div>
    </div>
  );
}
