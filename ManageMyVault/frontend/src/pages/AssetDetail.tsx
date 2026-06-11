import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Server, ArrowLeft, Tag } from 'lucide-react';
import AssetPasswordsSection from '../components/passwords/AssetPasswordsSection';

export function AssetDetail() {
  const { id } = useParams();
  const [activeTab, setActiveTab] = useState('overview');

  const asset = {
    id: id,
    name: 'DC-SERVER-01',
    type: 'Server',
    manufacturer: 'Dell',
    model: 'PowerEdge R740',
    serialNumber: 'DL12345',
    ipAddress: '10.0.0.10',
    os: 'Windows Server 2022',
    status: 'Active'
  };

  return (
    <div className="flex flex-col h-[calc(100vh-4rem)]">
      <div className="flex items-center gap-4 mb-6">
        <Link to="/configurations" className="p-2 hover:bg-slate-800 rounded-lg text-slate-400 hover:text-white transition-colors">
          <ArrowLeft size={20} />
        </Link>
        <div>
          <h1 className="text-2xl font-bold text-white flex items-center gap-3">
            <Server className="text-purple-500" />
            {asset.name}
            <span className="px-2.5 py-1 text-xs font-medium bg-emerald-500/10 text-emerald-500 rounded-full">{asset.status}</span>
          </h1>
          <p className="text-slate-400 text-sm mt-1">{asset.manufacturer} {asset.model} • {asset.type}</p>
        </div>
      </div>

      <div className="flex border-b border-slate-800 mb-6 shrink-0 overflow-x-auto hide-scrollbar">
        {['overview', 'hardware', 'network', 'software', 'passwords', 'activity'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex items-center gap-2 px-6 py-3 border-b-2 font-medium text-sm transition-colors whitespace-nowrap capitalize ${
              activeTab === tab 
                ? 'border-purple-500 text-purple-500' 
                : 'border-transparent text-slate-400 hover:text-slate-300 hover:border-slate-700'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto pb-12">
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="col-span-2 space-y-6">
              <div className="bg-surface border border-slate-800 rounded-xl p-6">
                <h3 className="text-lg font-medium text-white mb-4">Asset Properties</h3>
                <div className="grid grid-cols-2 gap-y-4 gap-x-8 text-sm">
                  <div>
                    <div className="text-slate-500 mb-1">Manufacturer</div>
                    <div className="text-white font-medium">{asset.manufacturer}</div>
                  </div>
                  <div>
                    <div className="text-slate-500 mb-1">Model</div>
                    <div className="text-white font-medium">{asset.model}</div>
                  </div>
                  <div>
                    <div className="text-slate-500 mb-1">Serial Number</div>
                    <div className="text-white font-medium font-mono">{asset.serialNumber}</div>
                  </div>
                  <div>
                    <div className="text-slate-500 mb-1">Operating System</div>
                    <div className="text-white font-medium">{asset.os}</div>
                  </div>
                  <div>
                    <div className="text-slate-500 mb-1">Primary IP</div>
                    <div className="text-blue-400 font-medium font-mono">{asset.ipAddress}</div>
                  </div>
                </div>
              </div>
              
              <AssetPasswordsSection entityType="ASSET" entityId={asset.id || '1'} />
            </div>

            <div className="space-y-6">
              <div className="bg-surface border border-slate-800 rounded-xl p-6">
                <h3 className="text-sm font-medium text-white mb-4 flex items-center gap-2">
                  <Tag size={16} className="text-slate-400" /> Tags
                </h3>
                <div className="flex flex-wrap gap-2">
                  <span className="px-2 py-1 bg-slate-800 rounded text-xs text-slate-300">production</span>
                  <span className="px-2 py-1 bg-slate-800 rounded text-xs text-slate-300">domain-controller</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'passwords' && (
          <div className="space-y-6">
            <p className="text-slate-400">Manage all credentials associated with this asset.</p>
            <AssetPasswordsSection entityType="ASSET" entityId={asset.id || '1'} />
          </div>
        )}

        {['hardware', 'network', 'software', 'activity'].includes(activeTab) && (
          <div className="p-12 text-center border border-dashed border-slate-800 rounded-xl">
            <h3 className="text-lg font-medium text-white mb-2">Work in Progress</h3>
            <p className="text-slate-400">The {activeTab} view is currently under development.</p>
          </div>
        )}
      </div>
    </div>
  );
}
