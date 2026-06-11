import { useState, useEffect } from 'react';
import { Globe, Search, Filter, Plus, MoreVertical } from 'lucide-react';

interface Domain {
  id: string;
  name: string;
  fieldValues: {
    registrar: string;
    registrationDate: string;
    expirationDate: string;
    nameservers: string;
  };
}

export function Domains() {
  const [domains, setDomains] = useState<Domain[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    setTimeout(() => {
      setDomains([
        {
          id: '1',
          name: 'example.com',
          fieldValues: {
            registrar: 'Cloudflare',
            registrationDate: '2020-01-15',
            expirationDate: '2028-01-15',
            nameservers: 'ns1.cloudflare.com, ns2.cloudflare.com'
          }
        },
        {
          id: '2',
          name: 'client-portal.net',
          fieldValues: {
            registrar: 'GoDaddy',
            registrationDate: '2018-05-20',
            expirationDate: '2026-05-20',
            nameservers: 'ns1.example.net, ns2.example.net'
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
            <Globe className="text-accent" />
            Domains
          </h1>
          <p className="text-slate-400">Track domain registrations and DNS.</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-accent text-white rounded-md hover:bg-indigo-600 transition-colors font-medium text-sm">
          <Plus size={16} />
          New Domain
        </button>
      </div>

      <div className="flex items-center gap-4 bg-surface p-3 rounded-lg border border-slate-800">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input 
            type="text" 
            placeholder="Search domains..." 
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
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">Domain Name</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">Registrar</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">Registered</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">Expires</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">Nameservers</th>
              <th scope="col" className="relative px-6 py-3"><span className="sr-only">Edit</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {loading ? (
              <tr><td colSpan={6} className="px-6 py-12 text-center text-slate-400">Loading domains...</td></tr>
            ) : domains.length === 0 ? (
              <tr><td colSpan={6} className="px-6 py-12 text-center text-slate-400">No domains found.</td></tr>
            ) : (
              domains.map((item) => {
                // simple days remaining check
                const expiresDate = new Date(item.fieldValues.expirationDate);
                const daysRemaining = Math.floor((expiresDate.getTime() - new Date().getTime()) / (1000 * 3600 * 24));
                const isExpiringSoon = daysRemaining < 30 && daysRemaining > 0;
                const isExpired = daysRemaining <= 0;

                return (
                  <tr key={item.id} className="hover:bg-slate-800/30 transition-colors group cursor-pointer">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-white">{item.name}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                      {item.fieldValues.registrar}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                      {item.fieldValues.registrationDate}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className={`text-sm ${isExpired ? 'text-red-400 font-bold' : isExpiringSoon ? 'text-amber-400 font-bold' : 'text-slate-300'}`}>
                        {item.fieldValues.expirationDate}
                      </div>
                      <div className={`text-xs ${isExpired ? 'text-red-500' : isExpiringSoon ? 'text-amber-500' : 'text-slate-500'}`}>
                        {daysRemaining > 0 ? `In ${daysRemaining} days` : 'Expired'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-400 truncate max-w-[200px]">
                      {item.fieldValues.nameservers}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button className="text-slate-500 hover:text-white opacity-0 group-hover:opacity-100 transition-opacity">
                        <MoreVertical size={16} />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
