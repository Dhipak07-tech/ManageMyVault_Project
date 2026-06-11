import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ChevronRight, Home, Users, FileText, Monitor, Network, Settings, Database, TestTube, KeyRound } from 'lucide-react';

export function Sidebar({ open }: { open: boolean }) {
  if (!open) return null;

  return (
    <aside className="w-64 border-r border-slate-800 bg-surface flex flex-col overflow-y-auto">
      <div className="p-3">
        <SidebarGroup title="Home" icon={<Home size={16} />} items={['Home']} defaultExpanded />
        <SidebarGroup title="Client Contact" icon={<Users size={16} />} items={['Site Summary', 'Site Summary (Legacy)', 'After Hour and Building/Site Information', 'Onsite Information', 'Locations', 'Contacts']} />
        <SidebarGroup title="Core Documentation" icon={<FileText size={16} />} items={['F12 Standards Exception', 'F12 Contract Exceptions', 'Request for Change Form', 'Change Log', 'Configurations', 'Documents', 'Domain Tracker', 'Known Issues', 'Maintenance Windows', 'Multi-Factor Authentication', 'Networks', 'SSL Tracker']} />
        <SidebarGroup title="Hardware Quick View" icon={<Monitor size={16} />} items={['Managed Network Firewall', 'Managed Network Printer', 'Managed Network Switch', 'Managed Server', 'Managed Workstation', 'Managed Laptop', 'Managed Network UPS', 'Managed Network ESX Host', 'Virtualization']} />
        <SidebarGroup title="Networking" icon={<Network size={16} />} items={['File Sharing', 'LAN', 'MPLS', 'Internet/WAN', 'NAS/SAN', 'Out-of-Band Server Management', 'Printer Management', 'RDP/VPN Connectivity (Legacy)', 'VPN & RDP (Client)', 'VPN (Site-to-Site)', 'Wireless']} />
        <SidebarGroup title="Apps & Services" icon={<Settings size={16} />} items={['Active Directory', 'Applications', 'CryptoBlocker', 'Email', 'Group Policies', 'Licensing', 'N-Central Maintenance Window', 'Office 365 ATP', 'Security Services', 'SharePoint SubSites', 'Unmanaged Renewals', 'Vendors', 'Voice/PBX/Fax', 'WatchGuard EPDR', 'WatchGuard TDR (Legacy)', 'Website Provider']} />
        <SidebarGroup title="Backup Solutions" icon={<Database size={16} />} items={['Client Backups', 'Veeam Backups', 'Legacy Backups', 'MSP Backup']} />
        <SidebarGroup title="Testing" icon={<TestTube size={16} />} items={['Site Summary V2']} />
      </div>
    </aside>
  );
}

function SidebarGroup({ title, icon, items, defaultExpanded = false }: { title: string, icon: React.ReactNode, items: string[], defaultExpanded?: boolean }) {
  const [expanded, setExpanded] = useState(defaultExpanded);

  return (
    <div className="mb-1">
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between px-2 py-1.5 text-sm font-medium text-slate-300 hover:text-white hover:bg-slate-800 rounded-md transition-colors"
      >
        <div className="flex items-center gap-2">
          {icon}
          {title}
        </div>
        {expanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
      </button>
      {expanded && (
        <div className="mt-1 ml-6 pl-2 border-l border-slate-700 flex flex-col gap-0.5">
          {items.map(item => {
            const getPath = (name: string) => {
              const paths: Record<string, string> = {
                'Configurations': '/configurations',
                'Contacts': '/contacts',
                'Domain Tracker': '/domains',
                'Networks': '/networks',
                'SSL Tracker': '/ssl',
                'Documents': '/documents/new',
                'Home': '/dashboard',
                'Passwords': '/passwords',
                'VaultConnect': '/vaultconnect',
                'All Passwords': '/passwords/all',
                'Shared Passwords': '/passwords/shared',
                'Password Dashboard': '/passwords',
                'Health Center': '/passwords/health',
                'Category Management': '/passwords/categories',
              };
              return paths[name] || '#';
            };
            return (
              <Link key={item} to={getPath(item)} className="px-2 py-1.5 text-xs text-slate-400 hover:text-white hover:bg-slate-800/50 rounded-md block truncate">
                {item}
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
