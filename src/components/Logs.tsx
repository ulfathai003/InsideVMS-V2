import React from 'react';
import { useAppContext } from '../context/AppContext';
import { Shield, Clock, ShieldAlert } from 'lucide-react';

export default function Logs() {
  const { logs, currentUser } = useAppContext();

  if (currentUser?.role !== 'ADMIN') {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <ShieldAlert size={48} className="text-luxury-accent mb-6 opacity-80" />
        <h2 className="text-xl luxury-title mb-2">Access Restricted</h2>
        <p className="text-sm font-medium text-luxury-muted tracking-wide">Administrator privileges required to view system logs.</p>
      </div>
    );
  }

  return (
    <div className="space-y-10 pb-10 max-w-7xl mx-auto">
      <header>
        <h1 className="text-3xl font-light text-luxury-navy tracking-tight mb-2">Activity Monitor</h1>
        <div className="h-1 w-16 bg-luxury-gold opacity-80 rounded-full"></div>
      </header>

      <div className="luxury-card p-0 overflow-hidden shadow-sm">
        {logs.length === 0 ? (
          <div className="p-10 text-center text-sm font-medium text-luxury-muted tracking-wide">No recent activity</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-luxury-border bg-luxury-bg/30">
                  <th className="p-5 text-xs font-medium uppercase tracking-widest text-luxury-muted border-r border-luxury-border/50 w-48">Timestamp</th>
                  <th className="p-5 text-xs font-medium uppercase tracking-widest text-luxury-muted border-r border-luxury-border/50">User</th>
                  <th className="p-5 text-xs font-medium uppercase tracking-widest text-luxury-muted border-r border-luxury-border/50 w-48">Action</th>
                  <th className="p-5 text-xs font-medium uppercase tracking-widest text-luxury-muted">Details</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log.id} className="border-b border-luxury-border/30 last:border-b-0 hover:bg-luxury-bg/50 transition-colors">
                    <td className="p-4 border-r border-luxury-border/50 font-mono text-xs text-luxury-muted">
                      {new Date(log.timestamp).toLocaleString()}
                    </td>
                    <td className="p-4 border-r border-luxury-border/50">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-luxury-navy text-white flex items-center justify-center text-xs font-bold border-2 border-black/10 shadow-sm">
                          {log.userName.charAt(0).toUpperCase()}
                        </div>
                        <div className="flex flex-col">
                          <span className="font-bold text-xs text-luxury-navy uppercase tracking-tight leading-none mb-1">
                            {log.userName}
                          </span>
                          <span className="text-[9px] text-luxury-muted font-mono leading-none">
                            ID: {log.userId.slice(-6)}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td className="p-4 border-r border-luxury-border/50">
                      <span className="text-[10px] font-black tracking-widest bg-luxury-bg/80 text-luxury-navy px-3 py-1.5 uppercase rounded-md border-2 border-black/10 shadow-sm inline-block">
                        {log.action}
                      </span>
                    </td>
                    <td className="p-4 text-xs font-medium text-luxury-muted max-w-md leading-relaxed">
                      {log.details}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
