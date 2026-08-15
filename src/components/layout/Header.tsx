import React, { useState } from 'react';
import { useDashboard } from '../../context/DashboardContext';
import { 
  RotateCw, 
  Database, 
  Plus, 
  Sparkles, 
  Download, 
  Filter, 
  Users, 
  CheckCircle2, 
  ChevronDown,
  Layers
} from 'lucide-react';
import { exportDashboardCsv, exportLeaderboardCsv, exportDailyMetricsCsv } from '../../utils/formatters';

export const Header: React.FC = () => {
  const { 
    lastUpdated, 
    isSyncing, 
    refreshData, 
    connectionStatus,
    simulateLiveSale,
    setIsNewSaleModalOpen,
    setIsConfigModalOpen,
    filters,
    setRepresentativeFilter,
    representatives,
    metrics,
    dailyMetrics,
  } = useDashboard();

  const [isExportOpen, setIsExportOpen] = useState(false);

  const formattedTime = lastUpdated.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });

  return (
    <div className="w-full mb-8">
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5 pb-6 border-b border-[#1C2333]">
        
        {/* Title & Subtitle */}
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Sales Analytics Dashboard
            </h1>
            <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-cyan-950/60 border border-cyan-500/40 text-cyan-300">
              <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse"></span>
              Live Pipeline
            </span>
          </div>
          <p className="text-sm text-slate-400 mt-1">
            Real-time revenue metrics, representative leaderboards & data analytics
          </p>
        </div>

        {/* Action Buttons & Sync Status */}
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          
          {/* Connection Status Pill */}
          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[#0F131D] border border-[#1C2333] text-xs">
            <span className="flex h-2.5 w-2.5 relative">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                connectionStatus === 'connected' ? 'bg-emerald-400' : 'bg-amber-400'
              }`}></span>
              <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${
                connectionStatus === 'connected' ? 'bg-emerald-500' : 'bg-amber-500'
              }`}></span>
            </span>
            <span className="text-slate-400 hidden sm:inline">Status:</span>
            <span className={`font-semibold ${
              connectionStatus === 'connected' ? 'text-emerald-400' : 'text-amber-400'
            }`}>
              {connectionStatus === 'connected' ? 'Supabase Active' : 'Offline Fallback'}
            </span>
          </div>

          {/* Last Updated */}
          <div className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#0F131D] border border-[#1C2333] text-xs text-slate-400 font-mono-nums">
            <span>Updated:</span>
            <span className="text-slate-200 font-medium">{formattedTime}</span>
          </div>

          {/* Sync / Refresh Button */}
          <button
            onClick={refreshData}
            disabled={isSyncing}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0F131D] hover:bg-[#151B28] text-slate-200 border border-[#1C2333] hover:border-cyan-500/40 text-xs font-semibold transition-all shadow-sm disabled:opacity-50"
            title="Sync latest sales from database"
          >
            <RotateCw className={`w-3.5 h-3.5 text-cyan-400 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>Sync</span>
          </button>

          {/* Simulate Live Sale (Instant Real-Time Demo) */}
          <button
            onClick={() => simulateLiveSale()}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-blue-600/20 to-cyan-600/20 hover:from-blue-600/30 hover:to-cyan-600/30 text-cyan-300 border border-cyan-500/30 text-xs font-semibold transition-all shadow-sm"
            title="Simulate an incoming deal to test real-time charts & KPI updates"
          >
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>Simulate Sale</span>
          </button>

          {/* Log New Sale Button */}
          <button
            onClick={() => setIsNewSaleModalOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white text-xs font-bold transition-all shadow-lg shadow-cyan-500/20 active:scale-98"
          >
            <Plus className="w-4 h-4" />
            <span>Log Sale</span>
          </button>

          {/* Export Dropdown */}
          <div className="relative">
            <button
              onClick={() => setIsExportOpen(!isExportOpen)}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#0F131D] hover:bg-[#151B28] text-slate-200 border border-[#1C2333] text-xs font-semibold transition-all"
            >
              <Download className="w-3.5 h-3.5 text-slate-400" />
              <span>Export</span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {isExportOpen && (
              <div className="absolute right-0 mt-2 w-52 rounded-xl bg-[#0F131D] border border-[#1C2333] shadow-2xl p-1.5 z-50 animate-in fade-in zoom-in-95">
                <button
                  onClick={() => {
                    exportDashboardCsv(metrics, representatives, dailyMetrics);
                    setIsExportOpen(false);
                  }}
                  className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-slate-300 hover:bg-[#161D2B] hover:text-white transition-colors"
                >
                  Export Dashboard CSV
                </button>
                <button
                  onClick={() => {
                    exportLeaderboardCsv(representatives);
                    setIsExportOpen(false);
                  }}
                  className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-slate-300 hover:bg-[#161D2B] hover:text-white transition-colors"
                >
                  Export Leaderboard CSV
                </button>
                <button
                  onClick={() => {
                    exportDailyMetricsCsv(dailyMetrics);
                    setIsExportOpen(false);
                  }}
                  className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-slate-300 hover:bg-[#161D2B] hover:text-white transition-colors"
                >
                  Export Daily Metrics CSV
                </button>
              </div>
            )}
          </div>

        </div>
      </div>

      {/* Quick Representative Filter Chips */}
      <div className="flex items-center gap-2 overflow-x-auto pt-4 pb-1 scrollbar-none">
        <div className="flex items-center gap-1 text-xs text-slate-400 font-semibold uppercase tracking-wider mr-2 shrink-0">
          <Filter className="w-3.5 h-3.5 text-cyan-400" />
          <span>Representative:</span>
        </div>

        <button
          onClick={() => setRepresentativeFilter('all')}
          className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
            filters.representativeId === 'all'
              ? 'bg-cyan-500 text-slate-950 font-bold shadow-md shadow-cyan-500/30'
              : 'bg-[#0F131D] text-slate-300 hover:bg-[#151B28] border border-[#1C2333]'
          }`}
        >
          All Representatives ({representatives.length})
        </button>

        {representatives.map(rep => (
          <button
            key={rep.id}
            onClick={() => setRepresentativeFilter(rep.id)}
            className={`shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
              filters.representativeId === rep.id
                ? 'bg-cyan-500 text-slate-950 font-bold shadow-md shadow-cyan-500/30'
                : 'bg-[#0F131D] text-slate-300 hover:bg-[#151B28] border border-[#1C2333]'
            }`}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
            <span>{rep.name}</span>
          </button>
        ))}
      </div>

    </div>
  );
};
