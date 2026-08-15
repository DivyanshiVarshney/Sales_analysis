import React from 'react';
import { useDashboard } from '../../context/DashboardContext';
import { AlertTriangle, RotateCw, Database, Terminal, CheckCircle2 } from 'lucide-react';

export const StatusBanner: React.FC = () => {
  const { 
    connectionStatus, 
    statusMessage, 
    retrySync, 
    isSyncing,
    setIsConfigModalOpen,
    setIsSchemaModalOpen,
  } = useDashboard();

  if (connectionStatus === 'connected') return null;

  return (
    <div className="w-full mb-6 rounded-2xl border border-amber-500/30 bg-gradient-to-r from-amber-950/40 via-slate-900/60 to-amber-950/30 p-4 backdrop-blur-md shadow-lg shadow-amber-950/10">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        
        <div className="flex items-start sm:items-center gap-3">
          <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h4 className="text-sm font-semibold text-amber-200">
                Operating in offline mode with simulated fallback dataset
              </h4>
              <span className="px-2 py-0.5 text-[10px] font-bold rounded-full bg-amber-900/50 text-amber-300 border border-amber-700/50">
                DEMO READY
              </span>
            </div>
            <p className="text-xs text-slate-300 mt-0.5 leading-relaxed">
              {statusMessage || 'Supabase project URL & key are unconfigured or unreachable. All dashboard metrics, leaderboards, and charts are running with full fidelity enterprise data.'}
            </p>
          </div>
        </div>

        <div className="flex items-center flex-wrap gap-2 shrink-0">
          <button
            onClick={retrySync}
            disabled={isSyncing}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 border border-amber-500/40 text-xs font-semibold transition-all disabled:opacity-50"
          >
            <RotateCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>Retry Sync</span>
          </button>

          <button
            onClick={() => setIsConfigModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold transition-all"
          >
            <Database className="w-3.5 h-3.5 text-cyan-400" />
            <span>Connect Supabase</span>
          </button>

          <button
            onClick={() => setIsSchemaModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-cyan-950/40 hover:bg-cyan-900/40 text-cyan-300 border border-cyan-700/40 text-xs font-semibold transition-all"
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>SQL Schema Helper</span>
          </button>
        </div>

      </div>
    </div>
  );
};
