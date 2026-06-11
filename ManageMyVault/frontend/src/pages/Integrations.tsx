import { useState } from 'react';
import { Settings, Puzzle, CheckCircle2, Link as LinkIcon } from 'lucide-react';

export function Integrations() {
  const [apps] = useState([
    { id: '1', name: 'Microsoft 365', category: 'Authentication & Email', connected: true, lastSync: '10 mins ago' },
    { id: '2', name: 'Datto RMM', category: 'Remote Monitoring', connected: true, lastSync: '1 hour ago' },
    { id: '3', name: 'ConnectWise Manage', category: 'PSA', connected: false, lastSync: null },
    { id: '4', name: 'IT Glue (Migration)', category: 'Data Import', connected: false, lastSync: null },
    { id: '5', name: 'Google Workspace', category: 'Authentication & Email', connected: false, lastSync: null },
  ]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <Puzzle className="text-accent" />
            VaultApps Integrations
          </h1>
          <p className="text-slate-400">Connect external tools to automatically sync configurations and contacts.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {apps.map(app => (
          <div key={app.id} className="border border-slate-800 bg-surface rounded-lg p-5 flex flex-col justify-between hover:border-slate-700 transition-colors">
            <div>
              <div className="flex justify-between items-start mb-2">
                <h3 className="text-lg font-bold text-white">{app.name}</h3>
                {app.connected && (
                  <span className="flex items-center gap-1 text-xs font-medium text-success bg-success/10 px-2 py-1 rounded-full">
                    <CheckCircle2 size={12} />
                    Connected
                  </span>
                )}
              </div>
              <p className="text-sm text-slate-400 mb-6">{app.category}</p>
            </div>
            
            <div className="flex items-center justify-between pt-4 border-t border-slate-800">
              <div className="text-xs text-slate-500">
                {app.connected ? `Last sync: ${app.lastSync}` : 'Not configured'}
              </div>
              <button className={`px-3 py-1.5 text-sm font-medium rounded-md flex items-center gap-2 transition-colors ${app.connected ? 'bg-slate-800 text-slate-300 hover:bg-slate-700' : 'bg-accent text-white hover:bg-indigo-600'}`}>
                {app.connected ? <Settings size={14} /> : <LinkIcon size={14} />}
                {app.connected ? 'Manage' : 'Connect'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
