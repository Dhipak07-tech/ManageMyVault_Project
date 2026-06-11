import { 
  Menu, Bell, Clock, Search, HelpCircle, 
  LayoutDashboard, Building2, Lock, 
  Globe, Link as LinkIcon, GraduationCap, Grid
} from 'lucide-react';
import { Link } from 'react-router-dom';

export function TopNav({ sidebarOpen, setSidebarOpen, onSearchClick }: { sidebarOpen: boolean, setSidebarOpen: (v: boolean) => void, onSearchClick: () => void }) {
  return (
    <header className="h-14 border-b border-slate-800 bg-surface flex items-center px-4 justify-between sticky top-0 z-50">
      <div className="flex items-center gap-4">
        <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-1 hover:bg-slate-800 rounded-md text-slate-400">
          <Menu className="w-5 h-5" />
        </button>
        <div className="font-bold text-lg tracking-tight text-white mr-6">
          <span className="text-accent">Manage</span>MyVault
        </div>
        
        <nav className="hidden xl:flex items-center gap-1 text-sm font-medium">
          <NavItem to="/dashboard" icon={<LayoutDashboard size={16} />} label="Dashboard" />
          <NavItem to="/organizations" icon={<Building2 size={16} />} label="Organizations" />
          <NavItem to="/personal" icon={<Lock size={16} />} label="Personal" />
          <NavItem to="/global" icon={<Globe size={16} />} label="Global" />
          <NavItem to="/vaultconnect" icon={<LinkIcon size={16} />} label="VaultConnect" />
        </nav>
      </div>

      <div className="flex items-center gap-2">
        <button onClick={onSearchClick} className="flex items-center gap-2 px-3 py-1.5 bg-slate-800/50 hover:bg-slate-800 border border-slate-700 rounded-md text-sm text-slate-400 mr-2">
          <Search size={14} />
          <span>Search...</span>
          <span className="text-xs bg-slate-700 px-1.5 rounded text-slate-300 ml-2">Cmd K</span>
        </button>
        
        <div className="hidden md:flex items-center gap-1">
          <IconButton icon={<GraduationCap size={18} />} tooltip="Training Center" />
          <IconButton icon={<Clock size={18} />} tooltip="Recent Activity" />
          <IconButton icon={<Bell size={18} />} tooltip="Notifications" />
          <IconButton icon={<HelpCircle size={18} />} tooltip="Help & Support" />
          <IconButton icon={<Grid size={18} />} tooltip="VaultApps" />
        </div>
        
        <div className="w-8 h-8 rounded-full bg-accent text-white flex items-center justify-center font-bold text-sm ml-2 cursor-pointer">
          JD
        </div>
      </div>
    </header>
  );
}

function NavItem({ to, icon, label }: { to: string, icon: React.ReactNode, label: string }) {
  return (
    <Link to={to} className="flex items-center gap-2 px-3 py-2 rounded-md hover:bg-slate-800 text-slate-300 hover:text-white transition-colors">
      {icon}
      {label}
    </Link>
  );
}

function IconButton({ icon, tooltip }: { icon: React.ReactNode, tooltip: string }) {
  return (
    <button title={tooltip} className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-md transition-colors">
      {icon}
    </button>
  );
}
