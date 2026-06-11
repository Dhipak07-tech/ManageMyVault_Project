import { useState, useEffect } from 'react';
import { Server, Search, Filter, Plus, MoreVertical } from 'lucide-react';
import { assetService } from '../services/assetService';

import { useNavigate } from 'react-router-dom';

export function Configurations() {
  const [configs, setConfigs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  
  // Hardcoded for now. In a full implementation, this comes from a global OrgContext
  const currentOrgId = '00000000-0000-0000-0000-000000000000'; 

  useEffect(() => {
    const fetchAssets = async () => {
      setLoading(true);
      try {
        const data = await assetService.getByOrgAndType(currentOrgId, 'server');
        setConfigs(data);
      } catch (err: any) {
        setError(err.message || 'Failed to fetch configurations');
        // Fallback to dummy data if backend is not running
        setConfigs([
          {
            id: '1',
            name: 'DC-SERVER-01',
            fields: {
              type: 'Server',
              manufacturer: 'Dell',
              model: 'PowerEdge R740',
              serialNumber: 'DL12345',
              ipAddress: '10.0.0.10',
              os: 'Windows Server 2022'
            }
          }
        ]);
      } finally {
        setLoading(false);
      }
    };
    fetchAssets();
  }, [currentOrgId]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <Server className="text-accent" />
            Configurations
          </h1>
          <p className="text-slate-400">Track servers, network devices, and workstations via the Universal Asset API.</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-accent text-white rounded-md hover:bg-indigo-600 transition-colors font-medium text-sm">
          <Plus size={16} />
          New Configuration
        </button>
      </div>

      <div className="flex items-center gap-4 bg-surface p-3 rounded-lg border border-slate-800">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input 
            type="text" 
            placeholder="Search configurations..." 
            className="w-full bg-slate-800 border border-slate-700 rounded-md pl-9 pr-4 py-1.5 text-sm text-white focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent"
          />
        </div>
        <button className="flex items-center gap-2 px-3 py-1.5 text-slate-300 border border-slate-700 rounded-md hover:bg-slate-800">
          <Filter size={16} />
          <span className="text-sm font-medium">Filter</span>
        </button>
      </div>

      {error && <div className="text-sm text-red-400 bg-red-400/10 p-3 rounded">{error}</div>}

      <div className="border border-slate-800 rounded-lg overflow-hidden bg-surface">
        <table className="min-w-full divide-y divide-slate-800">
          <thead className="bg-slate-800/50">
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">Hostname</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">Type</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">Manufacturer & Model</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">IP Address</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">OS</th>
              <th scope="col" className="relative px-6 py-3"><span className="sr-only">Edit</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {loading ? (
              <tr><td colSpan={6} className="px-6 py-12 text-center text-slate-400">Loading configurations...</td></tr>
            ) : configs.length === 0 ? (
              <tr><td colSpan={6} className="px-6 py-12 text-center text-slate-400">No configurations found.</td></tr>
            ) : (
              configs.map((item) => (
                <tr key={item.id} onClick={() => navigate(`/configurations/${item.id}`)} className="hover:bg-slate-800/30 transition-colors group cursor-pointer">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-white">{item.name}</div>
                    <div className="text-xs text-slate-500">SN: {item.fields?.serialNumber || 'N/A'}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-slate-800 text-slate-300">
                      {item.fields?.type || 'Server'}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                    {item.fields?.manufacturer} {item.fields?.model}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                    {item.fields?.ipAddress || 'N/A'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                    {item.fields?.os || 'N/A'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <button className="text-slate-500 hover:text-white opacity-0 group-hover:opacity-100 transition-opacity">
                      <MoreVertical size={16} />
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
