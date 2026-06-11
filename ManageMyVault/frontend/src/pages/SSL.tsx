import { useState, useEffect } from 'react';
import { Shield, Search, Filter, Plus, MoreVertical } from 'lucide-react';

interface SSLAsset {
  id: string;
  name: string;
  fieldValues: {
    issuer: string;
    associatedDomain: string;
    expirationDate: string;
    keySize: string;
  };
}

export function SSL() {
  const [certs, setCerts] = useState<SSLAsset[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setLoading(true);
    setTimeout(() => {
      setCerts([
        {
          id: '1',
          name: '*.example.com',
          fieldValues: {
            issuer: 'Let\'s Encrypt',
            associatedDomain: 'example.com',
            expirationDate: '2024-11-20',
            keySize: 'RSA 2048'
          }
        },
        {
          id: '2',
          name: 'secure.client-portal.net',
          fieldValues: {
            issuer: 'DigiCert',
            associatedDomain: 'client-portal.net',
            expirationDate: '2023-01-10', // Expired for demo purposes
            keySize: 'RSA 4096'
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
            <Shield className="text-accent" />
            SSL Certificates
          </h1>
          <p className="text-slate-400">Track and monitor TLS/SSL certificate expirations.</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-accent text-white rounded-md hover:bg-indigo-600 transition-colors font-medium text-sm">
          <Plus size={16} />
          New Certificate
        </button>
      </div>

      <div className="flex items-center gap-4 bg-surface p-3 rounded-lg border border-slate-800">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input 
            type="text" 
            placeholder="Search certificates..." 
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
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">Common Name</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">Issuer</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">Domain</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">Expiration</th>
              <th scope="col" className="relative px-6 py-3"><span className="sr-only">Edit</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {loading ? (
              <tr><td colSpan={5} className="px-6 py-12 text-center text-slate-400">Loading certificates...</td></tr>
            ) : certs.length === 0 ? (
              <tr><td colSpan={5} className="px-6 py-12 text-center text-slate-400">No certificates found.</td></tr>
            ) : (
              certs.map((item) => {
                const expiresDate = new Date(item.fieldValues.expirationDate);
                const daysRemaining = Math.floor((expiresDate.getTime() - new Date().getTime()) / (1000 * 3600 * 24));
                const isExpiringSoon = daysRemaining < 30 && daysRemaining > 0;
                const isExpired = daysRemaining <= 0;

                return (
                  <tr key={item.id} className="hover:bg-slate-800/30 transition-colors group cursor-pointer">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-white flex items-center gap-2">
                        {isExpired ? <Shield className="text-red-500" size={14} /> : 
                         isExpiringSoon ? <Shield className="text-amber-500" size={14} /> : 
                         <Shield className="text-success" size={14} />}
                        {item.name}
                      </div>
                      <div className="text-xs text-slate-500 ml-5">{item.fieldValues.keySize}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                      {item.fieldValues.issuer}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                      {item.fieldValues.associatedDomain}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className={`text-sm ${isExpired ? 'text-red-400 font-bold' : isExpiringSoon ? 'text-amber-400 font-bold' : 'text-slate-300'}`}>
                        {item.fieldValues.expirationDate}
                      </div>
                      <div className={`text-xs ${isExpired ? 'text-red-500' : isExpiringSoon ? 'text-amber-500' : 'text-slate-500'}`}>
                        {daysRemaining > 0 ? `In ${daysRemaining} days` : 'Expired'}
                      </div>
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
