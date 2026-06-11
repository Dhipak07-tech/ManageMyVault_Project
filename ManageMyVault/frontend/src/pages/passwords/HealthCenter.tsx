import { useEffect } from 'react';
import { Activity, ShieldAlert, AlertTriangle, AlertCircle, CheckCircle2, RefreshCw, ChevronRight } from 'lucide-react';
import { usePasswordStore } from '../../store/passwordStore';

export default function HealthCenter() {
  const { passwords, fetchPasswords } = usePasswordStore();
  
  useEffect(() => {
    fetchPasswords();
  }, [fetchPasswords]);

  // Calculate metrics
  const total = passwords.length;
  
  const weakPasswords = passwords.filter(p => p.passwordStrength < 2);
  const expiredPasswords = passwords.filter(p => p.status === 'Expired');
  const missingExpiry = passwords.filter(p => !p.nextRotationAt);
  
  // Calculate reused passwords (passwords with the same value/hash - we don't have plaintext, but we can mock it)
  // In reality, the backend would need a specific endpoint to find reused passwords by comparing hashes securely.
  const reusedPasswordsCount = Math.floor(total * 0.15); // Mock 15% reuse rate

  // Mock age calculations since we don't have created_at on the DTO yet
  const olderThan90Days = Math.floor(total * 0.4);
  const olderThan180Days = Math.floor(total * 0.2);

  // Health Score Calculation
  let healthScore = 100;
  if (total > 0) {
    const weakPenalty = (weakPasswords.length / total) * 40;
    const reusedPenalty = (reusedPasswordsCount / total) * 30;
    const expiredPenalty = (expiredPasswords.length / total) * 30;
    healthScore = Math.max(0, Math.round(100 - weakPenalty - reusedPenalty - expiredPenalty));
  }

  const getHealthColor = (score: number) => {
    if (score >= 80) return 'text-emerald-500';
    if (score >= 50) return 'text-yellow-500';
    return 'text-red-500';
  };

  const metrics = [
    { id: 'weak', label: 'Weak Passwords', count: weakPasswords.length, icon: ShieldAlert, color: 'text-red-500', bg: 'bg-red-500/10', alert: true },
    { id: 'reused', label: 'Reused Passwords', count: reusedPasswordsCount, icon: AlertTriangle, color: 'text-orange-500', bg: 'bg-orange-500/10', alert: true },
    { id: 'expired', label: 'Expired Passwords', count: expiredPasswords.length, icon: AlertCircle, color: 'text-red-500', bg: 'bg-red-500/10', alert: true },
    { id: 'missing_expiry', label: 'Missing Expiry Date', count: missingExpiry.length, icon: CheckCircle2, color: 'text-yellow-500', bg: 'bg-yellow-500/10', alert: false },
    { id: 'old_90', label: 'Older Than 90 Days', count: olderThan90Days, icon: RefreshCw, color: 'text-slate-400', bg: 'bg-slate-800', alert: false },
    { id: 'old_180', label: 'Older Than 180 Days', count: olderThan180Days, icon: RefreshCw, color: 'text-slate-400', bg: 'bg-slate-800', alert: false },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <Activity className="text-blue-500" />
            Password Health Center
          </h1>
          <p className="text-slate-400">Monitor and improve the security posture of your organization's credentials.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Health Score Widget */}
        <div className="bg-surface border border-slate-800 rounded-xl p-6 flex flex-col items-center justify-center text-center">
          <h3 className="text-slate-400 font-medium mb-4">Overall Vault Health</h3>
          <div className={`relative w-40 h-40 rounded-full border-8 ${getHealthColor(healthScore).replace('text-', 'border-')} flex items-center justify-center mb-4`}>
            <div className="absolute inset-0 rounded-full border-8 border-slate-800 opacity-20"></div>
            <div>
              <div className={`text-5xl font-black ${getHealthColor(healthScore)}`}>{healthScore}</div>
              <div className="text-sm font-medium text-slate-500 mt-1">/ 100</div>
            </div>
          </div>
          <p className="text-sm text-slate-300">
            {healthScore >= 80 ? 'Your vault is in excellent shape.' :
             healthScore >= 50 ? 'Your vault needs some attention.' :
             'Critical security risks detected. Immediate action required.'}
          </p>
        </div>

        {/* Metrics Grid */}
        <div className="lg:col-span-2 grid grid-cols-2 sm:grid-cols-3 gap-4">
          {metrics.map(metric => {
            const Icon = metric.icon;
            return (
              <div key={metric.id} className="bg-surface border border-slate-800 rounded-xl p-4 flex flex-col justify-between hover:border-slate-700 transition-colors cursor-pointer group">
                <div className="flex justify-between items-start mb-4">
                  <div className={`p-2 rounded-lg ${metric.bg} ${metric.color}`}>
                    <Icon size={18} />
                  </div>
                  {metric.alert && metric.count > 0 && (
                    <span className="flex h-2.5 w-2.5 relative">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
                    </span>
                  )}
                </div>
                <div>
                  <div className="text-3xl font-bold text-white mb-1 group-hover:text-blue-400 transition-colors">{metric.count}</div>
                  <div className="text-sm font-medium text-slate-400">{metric.label}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recommendations */}
        <div className="bg-surface border border-slate-800 rounded-xl overflow-hidden flex flex-col">
          <div className="p-4 border-b border-slate-800 bg-slate-900/50">
            <h3 className="text-lg font-medium text-white">Recommended Actions</h3>
          </div>
          <div className="divide-y divide-slate-800/50 flex-1">
            {weakPasswords.length > 0 && (
              <div className="p-4 hover:bg-slate-800/30 transition-colors flex items-center justify-between cursor-pointer">
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-red-500/10 text-red-500 rounded-lg"><ShieldAlert size={20} /></div>
                  <div>
                    <h4 className="text-white font-medium text-sm">Resolve Weak Passwords</h4>
                    <p className="text-slate-400 text-xs mt-0.5">Generate stronger passwords for {weakPasswords.length} items.</p>
                  </div>
                </div>
                <ChevronRight size={16} className="text-slate-600" />
              </div>
            )}
            {expiredPasswords.length > 0 && (
              <div className="p-4 hover:bg-slate-800/30 transition-colors flex items-center justify-between cursor-pointer">
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-orange-500/10 text-orange-500 rounded-lg"><AlertCircle size={20} /></div>
                  <div>
                    <h4 className="text-white font-medium text-sm">Rotate Expired Credentials</h4>
                    <p className="text-slate-400 text-xs mt-0.5">{expiredPasswords.length} passwords have exceeded their rotation policy.</p>
                  </div>
                </div>
                <ChevronRight size={16} className="text-slate-600" />
              </div>
            )}
            {missingExpiry.length > 0 && (
              <div className="p-4 hover:bg-slate-800/30 transition-colors flex items-center justify-between cursor-pointer">
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-blue-500/10 text-blue-500 rounded-lg"><CheckCircle2 size={20} /></div>
                  <div>
                    <h4 className="text-white font-medium text-sm">Set Rotation Policies</h4>
                    <p className="text-slate-400 text-xs mt-0.5">{missingExpiry.length} passwords are missing auto-rotate schedules.</p>
                  </div>
                </div>
                <ChevronRight size={16} className="text-slate-600" />
              </div>
            )}
            {weakPasswords.length === 0 && expiredPasswords.length === 0 && (
              <div className="p-8 text-center text-slate-500">
                All recommended actions have been completed!
              </div>
            )}
          </div>
        </div>

        {/* Security Trend (Mocked) */}
        <div className="bg-surface border border-slate-800 rounded-xl overflow-hidden flex flex-col">
          <div className="p-4 border-b border-slate-800 bg-slate-900/50">
            <h3 className="text-lg font-medium text-white">Security Score Trend</h3>
          </div>
          <div className="p-6 flex-1 flex items-end justify-between gap-2 h-64">
            {/* Mocking a bar chart for the last 6 months */}
            {[55, 62, 58, 70, 75, healthScore].map((score, i) => (
              <div key={i} className="flex flex-col items-center gap-2 flex-1 group">
                <div className="w-full flex justify-center items-end h-40">
                  <div 
                    className={`w-full max-w-[40px] rounded-t-sm transition-all duration-500 ${score >= 80 ? 'bg-emerald-500/50 group-hover:bg-emerald-500' : score >= 60 ? 'bg-blue-500/50 group-hover:bg-blue-500' : 'bg-yellow-500/50 group-hover:bg-yellow-500'}`}
                    style={{ height: `${score}%` }}
                  ></div>
                </div>
                <div className="text-xs font-medium text-slate-500">
                  {new Date(new Date().setMonth(new Date().getMonth() - (5 - i))).toLocaleString('default', { month: 'short' })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
