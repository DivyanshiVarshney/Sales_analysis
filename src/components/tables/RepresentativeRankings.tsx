import React, { useState } from 'react';
import { useDashboard } from '../../context/DashboardContext';
import { 
  Users, 
  ArrowUpDown, 
  ArrowUp, 
  ArrowDown, 
  Download, 
  Search, 
  Building2,
  BadgePercent
} from 'lucide-react';
import { formatCurrency, exportLeaderboardCsv } from '../../utils/formatters';
import { Representative } from '../../types';

export const RepresentativeRankings: React.FC = () => {
  const { representatives, isLoading } = useDashboard();
  const [sortField, setSortField] = useState<keyof Representative>('mtd_revenue');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [searchTerm, setSearchTerm] = useState('');

  if (isLoading || representatives.length === 0) return null;

  const handleSort = (field: keyof Representative) => {
    if (sortField === field) {
      setSortOrder(prev => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  const filteredReps = representatives.filter(rep => 
    rep.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    rep.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
    rep.team.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const sortedReps = [...filteredReps].sort((a, b) => {
    let valA = a[sortField];
    let valB = b[sortField];

    if (typeof valA === 'string') {
      return sortOrder === 'asc' 
        ? (valA as string).localeCompare(valB as string) 
        : (valB as string).localeCompare(valA as string);
    }

    return sortOrder === 'asc' 
      ? (Number(valA || 0) - Number(valB || 0)) 
      : (Number(valB || 0) - Number(valA || 0));
  });

  const renderSortIcon = (field: keyof Representative) => {
    if (sortField !== field) {
      return <ArrowUpDown className="w-3.5 h-3.5 text-slate-500 opacity-40 group-hover:opacity-100" />;
    }
    return sortOrder === 'asc' ? (
      <ArrowUp className="w-3.5 h-3.5 text-cyan-400" />
    ) : (
      <ArrowDown className="w-3.5 h-3.5 text-cyan-400" />
    );
  };

  return (
    <section className="mb-8">
      <div className="rounded-2xl border border-[#1C2333] bg-[#0F131D] bento-sheen shadow-xl p-5 sm:p-6">
        
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2">
              <div className="p-1.5 rounded-lg bg-blue-500/10 border border-blue-500/30 text-blue-400">
                <Users className="w-4 h-4" />
              </div>
              <h2 className="text-lg sm:text-xl font-bold tracking-tight text-white">
                Representative Rankings
              </h2>
              <span className="px-2 py-0.5 text-[10px] font-bold rounded-md bg-blue-950/60 text-blue-400 border border-blue-700/40">
                Full Field Analysis
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Complete performance matrix across all enterprise account executives
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
              <input
                type="text"
                placeholder="Search representative..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-8 pr-3 py-1.5 text-xs rounded-xl bg-[#090C13] border border-[#1C2333] text-slate-200 placeholder-slate-500 focus:border-cyan-500 focus:outline-none w-44 sm:w-56"
              />
            </div>

            <button
              onClick={() => exportLeaderboardCsv(sortedReps)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#090C13] hover:bg-[#161D2B] text-slate-200 border border-[#1C2333] text-xs font-semibold transition-all"
            >
              <Download className="w-3.5 h-3.5 text-slate-400" />
              <span className="hidden sm:inline">Export CSV</span>
            </button>
          </div>
        </div>

        {/* Full Table */}
        <div className="overflow-x-auto rounded-xl border border-[#1C2333] bg-[#090C13]">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#1C2333] bg-[#121622] text-slate-400 font-semibold tracking-wider uppercase text-[11px]">
                <th
                  onClick={() => handleSort('rank')}
                  className="py-3.5 px-4 cursor-pointer hover:text-white transition-colors group select-none w-16"
                >
                  <div className="flex items-center gap-1">
                    <span>Rank</span>
                    {renderSortIcon('rank')}
                  </div>
                </th>

                <th
                  onClick={() => handleSort('name')}
                  className="py-3.5 px-4 cursor-pointer hover:text-white transition-colors group select-none"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Representative</span>
                    {renderSortIcon('name')}
                  </div>
                </th>

                <th
                  onClick={() => handleSort('mtd_revenue')}
                  className="py-3.5 px-4 cursor-pointer hover:text-white transition-colors group select-none text-right"
                >
                  <div className="flex items-center justify-end gap-1.5">
                    <span>MTD Revenue</span>
                    {renderSortIcon('mtd_revenue')}
                  </div>
                </th>

                <th
                  onClick={() => handleSort('mtd_orders')}
                  className="py-3.5 px-4 cursor-pointer hover:text-white transition-colors group select-none text-right"
                >
                  <div className="flex items-center justify-end gap-1.5">
                    <span>MTD Sales</span>
                    {renderSortIcon('mtd_orders')}
                  </div>
                </th>

                <th
                  onClick={() => handleSort('today_orders')}
                  className="py-3.5 px-4 cursor-pointer hover:text-white transition-colors group select-none text-right"
                >
                  <div className="flex items-center justify-end gap-1.5">
                    <span>Today Sales</span>
                    {renderSortIcon('today_orders')}
                  </div>
                </th>

                <th
                  onClick={() => handleSort('today_revenue')}
                  className="py-3.5 px-4 cursor-pointer hover:text-white transition-colors group select-none text-right"
                >
                  <div className="flex items-center justify-end gap-1.5">
                    <span>Today Revenue</span>
                    {renderSortIcon('today_revenue')}
                  </div>
                </th>

                <th
                  onClick={() => handleSort('avg_deal_size')}
                  className="py-3.5 px-4 cursor-pointer hover:text-white transition-colors group select-none text-right"
                >
                  <div className="flex items-center justify-end gap-1.5">
                    <span>Avg Deal Size</span>
                    {renderSortIcon('avg_deal_size')}
                  </div>
                </th>

                <th
                  onClick={() => handleSort('revenue_share')}
                  className="py-3.5 px-4 cursor-pointer hover:text-white transition-colors group select-none min-w-[150px]"
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span>Revenue Share</span>
                    {renderSortIcon('revenue_share')}
                  </div>
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-800/60 font-medium">
              {sortedReps.map((rep, idx) => (
                <tr key={rep.id} className="hover:bg-slate-800/40 transition-colors">
                  {/* Rank */}
                  <td className="py-3.5 px-4 font-mono-nums">
                    <span className={`inline-flex items-center justify-center w-6 h-6 rounded-lg text-xs font-bold ${
                      idx === 0
                        ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                        : idx === 1
                        ? 'bg-slate-700/50 text-slate-200 border border-slate-600'
                        : idx === 2
                        ? 'bg-amber-900/30 text-amber-400 border border-amber-800/60'
                        : 'bg-slate-900 text-slate-400'
                    }`}>
                      {idx + 1}
                    </span>
                  </td>

                  {/* Rep Info */}
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <img
                          src={rep.avatar}
                          alt={rep.name}
                          className="w-8 h-8 rounded-full object-cover ring-1 ring-slate-700"
                        />
                        <span className={`absolute bottom-0 right-0 w-2 h-2 rounded-full border border-slate-900 ${
                          rep.status === 'active' ? 'bg-emerald-400' : 'bg-amber-400'
                        }`} />
                      </div>
                      <div>
                        <span className="font-bold text-white block">{rep.name}</span>
                        <span className="text-[11px] text-slate-400 block">{rep.role} • {rep.team}</span>
                      </div>
                    </div>
                  </td>

                  {/* MTD Revenue */}
                  <td className="py-3.5 px-4 text-right font-mono-nums font-bold text-cyan-300 whitespace-nowrap">
                    {formatCurrency(rep.mtd_revenue)}
                  </td>

                  {/* MTD Sales */}
                  <td className="py-3.5 px-4 text-right font-mono-nums text-slate-200">
                    <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-800 font-semibold">
                      {rep.mtd_orders}
                    </span>
                  </td>

                  {/* Today Sales */}
                  <td className="py-3.5 px-4 text-right font-mono-nums text-emerald-400 font-semibold">
                    +{rep.today_orders}
                  </td>

                  {/* Today Revenue */}
                  <td className="py-3.5 px-4 text-right font-mono-nums text-emerald-300 whitespace-nowrap">
                    {formatCurrency(rep.today_revenue)}
                  </td>

                  {/* Avg Deal Size */}
                  <td className="py-3.5 px-4 text-right font-mono-nums text-slate-300 whitespace-nowrap">
                    {formatCurrency(rep.avg_deal_size)}
                  </td>

                  {/* Revenue Share */}
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2.5">
                      <div className="flex-1 h-2 rounded-full bg-slate-800 overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full"
                          style={{ width: `${Math.min(rep.revenue_share * 3, 100)}%` }}
                        />
                      </div>
                      <span className="font-mono-nums font-bold text-slate-200 text-[11px] w-12 text-right">
                        {rep.revenue_share}%
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>
    </section>
  );
};
