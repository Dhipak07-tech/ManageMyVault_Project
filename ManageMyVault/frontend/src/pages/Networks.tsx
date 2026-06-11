import { useState, useEffect } from 'react';
import { Network, Search, Filter, Plus, MoreVertical } from 'lucide-react';

interface NetworkAsset {
  id: string;
  name: string;
  fieldValues: {
    subnet: string;
    vlanId: string;
    gateway: string;
    location: string;
    dhcpRange: string;
  };
}

export function Networks() {
  const [networks, setNetworks] = useState<NetworkAsset[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    setTimeout(() => {
      setNetworks([
        {
          id: '1',
          name: 'Corporate LAN',
          fieldValues: {
            subnet: '10.0.10.0/24',
            vlanId: '10',
            gateway: '10.0.10.1',
            location: 'HQ Building A',
            dhcpRange: '10.0.10.100 - 10.0.10.200'
          }
        },
        {
          id: '2',
          name: 'Guest Wi-Fi',
          fieldValues: {
            subnet: '192.168.100.0/24',
            vlanId: '100',
            gateway: '192.168.100.1',
            location: 'HQ All Floors',
            dhcpRange: '192.168.100.10 - 192.168.100.250'
          }
        }
      ]);
      setLoading(false);
    }, 500);
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <Network className="text-accent" />
            Networks
          </h1>
          <p className="text-slate-400">Track IP subnets, VLANs, and gateways.</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-accent text-white rounded-md hover:bg-indigo-600 transition-colors font-medium text-sm">
          <Plus size={16} />
          New Network
        </button>
      </div>

      <div className="flex items-center gap-4 bg-surface p-3 rounded-lg border border-slate-800">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input 
            type="text" 
            placeholder="Search networks..." 
            className="w-full bg-slate-800 border border-slate-700 rounded-md pl-9 pr-4 py-1.5 text-sm text-white focus:outline-none focus:border-accent focus:ring-1 focus:ring-accent"
          />
        </div>
        <button className="flex items-center gap-2 px-3 py-1.5 text-slate-300 border border-slate-700 rounded-md hover:bg-slate-800">
          <Filter size={16} />
          <span className="text-sm font-medium">Filter</span>
        </button>
      </div>

      <div className="border border-slate-800 rounded-lg overflow-hidden bg-surface">
        <table className="min-w-full divide-y divide-slate-800">
          <thead className="bg-slate-800/50">
            <tr>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">Network Name</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">Subnet</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">VLAN</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">Gateway</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">Location</th>
              <th scope="col" className="relative px-6 py-3"><span className="sr-only">Edit</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {loading ? (
              <tr><td colSpan={6} className="px-6 py-12 text-center text-slate-400">Loading networks...</td></tr>
            ) : networks.length === 0 ? (
              <tr><td colSpan={6} className="px-6 py-12 text-center text-slate-400">No networks found.</td></tr>
            ) : (
              networks.map((item) => (
                <tr key={item.id} className="hover:bg-slate-800/30 transition-colors group cursor-pointer">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-white">{item.name}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                    <span className="font-mono bg-slate-800 px-1.5 py-0.5 rounded text-xs">{item.fieldValues.subnet}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-indigo-900/50 text-indigo-300 border border-indigo-700/50">
                      VLAN {item.fieldValues.vlanId}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300 font-mono">
                    {item.fieldValues.gateway}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                    {item.fieldValues.location}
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
