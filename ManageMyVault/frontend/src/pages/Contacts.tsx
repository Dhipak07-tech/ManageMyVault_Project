import { useState, useEffect } from 'react';
import { Users, Search, Filter, Plus, MoreVertical } from 'lucide-react';
import { assetService } from '../services/assetService';

export function Contacts() {
  const [contacts, setContacts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const currentOrgId = '00000000-0000-0000-0000-000000000000';

  useEffect(() => {
    const fetchContacts = async () => {
      setLoading(true);
      try {
        const data = await assetService.getByOrgAndType(currentOrgId, 'contact');
        setContacts(data);
      } catch (err: any) {
        setError(err.message || 'Failed to fetch contacts');
        // Fallback mock
        setContacts([
          {
            id: '1',
            name: 'Sarah Connor',
            fields: {
              title: 'IT Director',
              department: 'Information Technology',
              email: 'sconnor@example.com',
              phone: '555-0199',
              location: 'Headquarters'
            }
          },
          {
            id: '2',
            name: 'John Smith',
            fields: {
              title: 'System Administrator',
              department: 'Information Technology',
              email: 'jsmith@example.com',
              phone: '555-0200',
              location: 'Branch Office'
            }
          }
        ]);
      } finally {
        setLoading(false);
      }
    };
    fetchContacts();
  }, [currentOrgId]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <Users className="text-accent" />
            Contacts
          </h1>
          <p className="text-slate-400">Manage client and internal personnel via Universal Asset API.</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-accent text-white rounded-md hover:bg-indigo-600 transition-colors font-medium text-sm">
          <Plus size={16} />
          New Contact
        </button>
      </div>

      <div className="flex items-center gap-4 bg-surface p-3 rounded-lg border border-slate-800">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
          <input 
            type="text" 
            placeholder="Search contacts..." 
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
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">Name</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">Title</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">Email</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">Phone</th>
              <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">Location</th>
              <th scope="col" className="relative px-6 py-3"><span className="sr-only">Edit</span></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800">
            {loading ? (
              <tr><td colSpan={6} className="px-6 py-12 text-center text-slate-400">Loading contacts...</td></tr>
            ) : contacts.length === 0 ? (
              <tr><td colSpan={6} className="px-6 py-12 text-center text-slate-400">No contacts found.</td></tr>
            ) : (
              contacts.map((item) => (
                <tr key={item.id} className="hover:bg-slate-800/30 transition-colors group cursor-pointer">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-white">{item.name}</div>
                    <div className="text-xs text-slate-500">{item.fields?.department}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                    {item.fields?.title}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                    <a href={`mailto:${item.fields?.email}`} className="text-accent hover:underline">{item.fields?.email}</a>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                    {item.fields?.phone}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-300">
                    {item.fields?.location}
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
