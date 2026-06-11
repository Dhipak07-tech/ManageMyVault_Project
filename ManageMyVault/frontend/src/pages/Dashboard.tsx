import { useEffect, useState } from 'react';
import { useAuthStore } from '../store/useAuthStore';
import { Activity, Users, Shield, Server, ArrowRight } from 'lucide-react';

interface ActivityItem {
  id: string;
  user: string;
  action: string;
  target: string;
  time: string;
}

export function Dashboard() {
  const user = useAuthStore(state => state.user);
  const [activities] = useState<ActivityItem[]>([
    { id: '1', user: 'Admin User', action: 'updated password', target: 'Router Admin', time: '2m ago' },
    { id: '2', user: 'Jane Doe', action: 'created document', target: 'Network SOP', time: '15m ago' },
    { id: '3', user: 'System', action: 'synced from', target: 'VaultConnect RMM', time: '1h ago' },
  ]);

  useEffect(() => {
    // Real-time activity feed would connect here once SSE auth is configured
    // For now, using demo activity data
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white">Dashboard</h1>
          <p className="text-slate-400 mt-1">Welcome back, <span className="text-white font-medium">{user?.email || 'User'}</span></p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Total Assets" value="1,204" icon={<Server className="text-blue-400" />} trend="+12" />
        <StatCard title="Active Users" value="24" icon={<Users className="text-success" />} trend="+3" />
        <StatCard title="Security Alerts" value="2" icon={<Shield className="text-amber-400" />} trend="-1" alert />
        <StatCard title="Sync Status" value="Healthy" icon={<Activity className="text-accent" />} trend="Last sync 5m ago" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
        <div className="lg:col-span-2 border border-slate-800 bg-surface rounded-lg p-5">
          <h2 className="text-lg font-bold text-white mb-4">Recent Activity</h2>
          <div className="space-y-4">
            {activities.map((activity) => (
              <div key={activity.id} className="flex items-start gap-4 pb-4 border-b border-slate-800/50 last:border-0 last:pb-0">
                <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-sm font-medium text-slate-300">
                  {activity.user.charAt(0)}
                </div>
                <div className="flex-1">
                  <p className="text-sm text-slate-300">
                    <span className="font-medium text-white">{activity.user}</span>{' '}
                    {activity.action}{' '}
                    <span className="font-medium text-accent">{activity.target}</span>
                  </p>
                  <p className="text-xs text-slate-500 mt-1">{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
          <button className="w-full mt-4 py-2 flex items-center justify-center gap-2 text-sm text-slate-400 hover:text-white transition-colors border border-slate-800 rounded-md hover:bg-slate-800">
            View All Activity
            <ArrowRight size={16} />
          </button>
        </div>

        <div className="border border-slate-800 bg-surface rounded-lg p-5">
          <h2 className="text-lg font-bold text-white mb-4">Quick Links</h2>
          <div className="space-y-2">
            <QuickLink title="Create New Asset" />
            <QuickLink title="Add Organization" />
            <QuickLink title="Manage Users" />
            <QuickLink title="VaultConnect Integrations" />
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, icon, trend, alert }: any) {
  return (
    <div className={`border bg-surface rounded-lg p-5 ${alert ? 'border-amber-500/50 shadow-[0_0_15px_rgba(245,158,11,0.1)]' : 'border-slate-800'}`}>
      <div className="flex justify-between items-start mb-4">
        <div className="text-slate-400 font-medium text-sm">{title}</div>
        <div className="p-2 bg-slate-800/50 rounded-md">{icon}</div>
      </div>
      <div className="text-2xl font-bold text-white">{value}</div>
      <div className={`text-xs mt-2 font-medium ${alert ? 'text-amber-400' : 'text-slate-500'}`}>
        {trend}
      </div>
    </div>
  );
}

function QuickLink({ title }: { title: string }) {
  return (
    <button className="w-full text-left px-4 py-3 rounded-md hover:bg-slate-800 text-sm font-medium text-slate-300 hover:text-white transition-colors border border-transparent hover:border-slate-700">
      {title}
    </button>
  );
}
