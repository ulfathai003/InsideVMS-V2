import React from 'react';
import { useAppContext } from '../context/AppContext';
import { Shield, Clock, ShieldAlert, Monitor, Smartphone, Globe } from 'lucide-react';

export default function Logs() {
  const { logs, currentUser } = useAppContext();

  if (currentUser?.role !== 'ADMIN') {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-center">
        <ShieldAlert size={48} className="text-accent-red mb-6 opacity-30" />
        <h2 className="text-xl heavy-text uppercase tracking-widest mb-2">Access Restricted</h2>
        <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Administrator privileges required to view system telemetry.</p>
      </div>
    );
  }

  const sortedLogs = [...logs].sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  return (
    <div className="space-y-10 pb-10 max-w-7xl mx-auto animate-fade-in">
      <header className="px-2">
        <h1 className="text-4xl heavy-text uppercase tracking-tighter text-gray-800 mb-2">System Pulse</h1>
        <p className="text-xs uppercase tracking-[0.3em] font-bold text-gray-400 pl-1">Network Activity • Node Telemetry</p>
      </header>

      <div className="neu-card p-0 overflow-hidden shadow-sm">
        {logs.length === 0 ? (
          <div className="p-20 text-center uppercase tracking-[0.5em] text-gray-400 font-black opacity-30">Zero Activity Identified</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse font-mono text-[11px]">
              <thead>
                <tr className="bg-gray-50/50 uppercase tracking-widest text-gray-400 font-black border-b border-gray-100">
                  <th className="p-6">Timestamp</th>
                  <th className="p-6">Operator</th>
                  <th className="p-6">Platform / Node</th>
                  <th className="p-6">Action Event</th>
                  <th className="p-6">Telemetry Details</th>
                </tr>
              </thead>
              <tbody>
                {sortedLogs.map((log) => {
                  const device = (log as any).device || 'Unknown Web Node';
                  const isMobile = device.includes('Mobile');
                  const isDesktop = device.includes('Desktop');
                  
                  return (
                    <tr key={log.id} className="border-b border-gray-50 last:border-b-0 hover:bg-white/40 transition-colors group">
                      <td className="p-6 font-bold text-gray-400">
                        {new Date(log.timestamp).toLocaleString()}
                      </td>
                      <td className="p-6">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-xl neu-flat flex items-center justify-center text-accent-blue font-black text-[10px]">
                            {log.userName.charAt(0).toUpperCase()}
                          </div>
                          <div className="flex flex-col">
                            <span className="font-black text-gray-800 uppercase tracking-tight leading-none mb-1">
                              {log.userName}
                            </span>
                            <span className="text-[8px] text-gray-400 uppercase font-bold">
                              UID: {log.userId.slice(-6)}
                            </span>
                          </div>
                        </div>
                      </td>
                      <td className="p-6">
                        <div className="flex items-center gap-2 px-3 py-1.5 neu-pressed rounded-full inline-flex">
                          {isMobile ? <Smartphone size={10} className="text-accent-blue" /> : 
                           isDesktop ? <Monitor size={10} className="text-accent-blue" /> : 
                           <Globe size={10} className="text-accent-blue" />}
                          <span className="font-black uppercase tracking-widest text-[9px] text-gray-500">
                            {device}
                          </span>
                        </div>
                      </td>
                      <td className="p-6">
                        <span className={`text-[9px] font-black tracking-widest px-3 py-1.5 uppercase rounded-lg border border-gray-100 shadow-sm inline-block ${
                          log.action.includes('Financial') || log.action.includes('Login') ? 'bg-accent-blue/10 text-accent-blue border-accent-blue/20' : 'bg-gray-100 text-gray-600'
                        }`}>
                          {log.action}
                        </span>
                      </td>
                      <td className="p-6 font-medium text-gray-500 max-w-md leading-relaxed group-hover:text-gray-800 transition-colors">
                        {log.details}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
