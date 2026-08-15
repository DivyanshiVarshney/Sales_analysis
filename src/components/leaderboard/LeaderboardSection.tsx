import React, { useState } from 'react';
import { useDashboard } from '../../context/DashboardContext';
import { 
  Trophy, 
  Medal, 
  Crown, 
  TrendingUp, 
  Download, 
  Target, 
  Sparkles,
  ArrowUpDown,
  ArrowUp,
  ArrowDown
} from 'lucide-react';
import { formatCurrency, formatNumber, exportLeaderboardCsv } from '../../utils/formatters';
import { Representative } from '../../types';

type LeaderboardSortField = 'rank' | 'name' | 'mtd_revenue' | 'mtd_orders' | 'today_orders' | 'today_revenue' | 'avg_deal_size' | 'revenue_share';

export const LeaderboardSection: React.FC = () => {
  const { representatives, isLoading } = useDashboard();
  const [sortField, setSortField] = useState<LeaderboardSortField>('mtd_revenue');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  if (isLoading || representatives.length === 0) return null;

  // Sorted reps
  const sortedReps = [...representatives].sort((a, b) => {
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

  const top3 = sortedReps.slice(0, 3);

  const handleSort = (field: LeaderboardSortField) => {
    if (sortField === field) {
      setSortOrder(prev => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  const renderSortIcon = (field: LeaderboardSortField) => {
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
      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-white">
              Sales Representative Leaderboard
            </h2>
            <span className="px-2 py-0.5 text-[11px] font-semibold rounded-md bg-amber-950/60 text-amber-300 border border-amber-700/40">
              Q2 Quota Race
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Individual revenue contribution, target achievement, and conversion metrics
          </p>
        </div>

        <button
          onClick={() => exportLeaderboardCsv(sortedReps)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#090C13] hover:bg-[#161D2B] text-slate-200 border border-[#1C2333] text-xs font-semibold transition-all self-start sm:self-auto"
        >
          <Download className="w-3.5 h-3.5 text-slate-400" />
          <span>Export Leaderboard CSV</span>
        </button>
      </div>

      {/* TOP 3 PERFORMER CARDS */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-6">
        
        {/* #1 GOLD CHAMPION */}
        {top3[0] && (
          <div className="relative rounded-2xl p-5 border-2 border-amber-500/50 bg-[#0F131D] bento-sheen backdrop-blur-xl shadow-xl shadow-amber-950/20 group hover:scale-[1.01] transition-all duration-300">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <img
                    src={top3[0].avatar}
                    alt={top3[0].name}
                    className="w-12 h-12 rounded-full object-cover ring-2 ring-amber-400/80 shadow-md"
                  />
                  <span className="absolute -top-2 -right-2 text-lg">🥇</span>
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white tracking-tight flex items-center gap-1.5">
                    {top3[0].name}
                    <Crown className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                  </h4>
                  <p className="text-[11px] text-amber-300/80 font-medium">{top3[0].role}</p>
                </div>
              </div>

              <span className="px-2.5 py-1 rounded-full text-xs font-extrabold bg-amber-500/20 text-amber-300 border border-amber-500/40">
                #1 MTD
              </span>
            </div>

            {/* Metrics Breakdown */}
            <div className="grid grid-cols-2 gap-2.5 my-3">
              <div className="p-2.5 rounded-xl bg-[#090C13] border border-[#1C2333]">
                <span className="block text-[10px] text-slate-400 uppercase font-semibold">MTD Revenue</span>
                <span className="block text-sm font-extrabold text-amber-300 font-mono-nums mt-0.5">
                  {formatCurrency(top3[0].mtd_revenue)}
                </span>
                <span className="block text-[10px] text-slate-400">{top3[0].mtd_orders} closed deals</span>
              </div>

              <div className="p-2.5 rounded-xl bg-[#090C13] border border-[#1C2333]">
                <span className="block text-[10px] text-slate-400 uppercase font-semibold">Today's Sales</span>
                <span className="block text-sm font-extrabold text-emerald-400 font-mono-nums mt-0.5">
                  {formatCurrency(top3[0].today_revenue)}
                </span>
                <span className="block text-[10px] text-emerald-300/80 font-medium">+{top3[0].today_orders} orders today</span>
              </div>
            </div>

            {/* Target Progress Bar */}
            <div className="pt-2 border-t border-[#1C2333]">
              <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                <span>Quota Progress</span>
                <span className="text-amber-300 font-bold font-mono-nums">
                  {((top3[0].mtd_revenue / (top3[0].target_revenue || 150000)) * 100).toFixed(0)}% of Target
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-[#161D2B] overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 to-amber-300 rounded-full"
                  style={{ width: `${Math.min((top3[0].mtd_revenue / (top3[0].target_revenue || 150000)) * 100, 100)}%` }}
                />
              </div>
            </div>
          </div>
        )}

        {/* #2 SILVER RUNNER UP */}
        {top3[1] && (
          <div className="relative rounded-2xl p-5 border border-[#1C2333] bg-[#0F131D] bento-sheen backdrop-blur-xl shadow-xl group hover:scale-[1.01] transition-all duration-300">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <img
                    src={top3[1].avatar}
                    alt={top3[1].name}
                    className="w-12 h-12 rounded-full object-cover ring-2 ring-slate-300/80 shadow-md"
                  />
                  <span className="absolute -top-2 -right-2 text-lg">🥈</span>
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white tracking-tight">{top3[1].name}</h4>
                  <p className="text-[11px] text-slate-300 font-medium">{top3[1].role}</p>
                </div>
              </div>

              <span className="px-2.5 py-1 rounded-full text-xs font-extrabold bg-[#161D2B] text-slate-200 border border-[#1C2333]">
                #2 MTD
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 my-3">
              <div className="p-2.5 rounded-xl bg-[#090C13] border border-[#1C2333]">
                <span className="block text-[10px] text-slate-400 uppercase font-semibold">MTD Revenue</span>
                <span className="block text-sm font-extrabold text-slate-100 font-mono-nums mt-0.5">
                  {formatCurrency(top3[1].mtd_revenue)}
                </span>
                <span className="block text-[10px] text-slate-400">{top3[1].mtd_orders} closed deals</span>
              </div>

              <div className="p-2.5 rounded-xl bg-[#090C13] border border-[#1C2333]">
                <span className="block text-[10px] text-slate-400 uppercase font-semibold">Today's Sales</span>
                <span className="block text-sm font-extrabold text-emerald-400 font-mono-nums mt-0.5">
                  {formatCurrency(top3[1].today_revenue)}
                </span>
                <span className="block text-[10px] text-emerald-300/80 font-medium">+{top3[1].today_orders} orders today</span>
              </div>
            </div>

            <div className="pt-2 border-t border-[#1C2333]">
              <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                <span>Quota Progress</span>
                <span className="text-slate-200 font-bold font-mono-nums">
                  {((top3[1].mtd_revenue / (top3[1].target_revenue || 130000)) * 100).toFixed(0)}% of Target
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-[#161D2B] overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-slate-400 to-slate-200 rounded-full"
                  style={{ width: `${Math.min((top3[1].mtd_revenue / (top3[1].target_revenue || 130000)) * 100, 100)}%` }}
                />
              </div>
            </div>
          </div>
        )}

        {/* #3 BRONZE CONTENDER */}
        {top3[2] && (
          <div className="relative rounded-2xl p-5 border border-[#1C2333] bg-[#0F131D] bento-sheen backdrop-blur-xl shadow-xl group hover:scale-[1.01] transition-all duration-300">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <img
                    src={top3[2].avatar}
                    alt={top3[2].name}
                    className="w-12 h-12 rounded-full object-cover ring-2 ring-amber-700/80 shadow-md"
                  />
                  <span className="absolute -top-2 -right-2 text-lg">🥉</span>
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white tracking-tight">{top3[2].name}</h4>
                  <p className="text-[11px] text-amber-400/80 font-medium">{top3[2].role}</p>
                </div>
              </div>

              <span className="px-2.5 py-1 rounded-full text-xs font-extrabold bg-amber-900/30 text-amber-400 border border-amber-800/60">
                #3 MTD
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 my-3">
              <div className="p-2.5 rounded-xl bg-[#090C13] border border-[#1C2333]">
                <span className="block text-[10px] text-slate-400 uppercase font-semibold">MTD Revenue</span>
                <span className="block text-sm font-extrabold text-amber-200 font-mono-nums mt-0.5">
                  {formatCurrency(top3[2].mtd_revenue)}
                </span>
                <span className="block text-[10px] text-slate-400">{top3[2].mtd_orders} closed deals</span>
              </div>

              <div className="p-2.5 rounded-xl bg-[#090C13] border border-[#1C2333]">
                <span className="block text-[10px] text-slate-400 uppercase font-semibold">Today's Sales</span>
                <span className="block text-sm font-extrabold text-emerald-400 font-mono-nums mt-0.5">
                  {formatCurrency(top3[2].today_revenue)}
                </span>
                <span className="block text-[10px] text-emerald-300/80 font-medium">+{top3[2].today_orders} orders today</span>
              </div>
            </div>

            <div className="pt-2 border-t border-[#1C2333]">
              <div className="flex justify-between text-[11px] text-slate-400 mb-1">
                <span>Quota Progress</span>
                <span className="text-amber-400 font-bold font-mono-nums">
                  {((top3[2].mtd_revenue / (top3[2].target_revenue || 110000)) * 100).toFixed(0)}% of Target
                </span>
              </div>
              <div className="h-1.5 rounded-full bg-[#161D2B] overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-amber-700 to-amber-500 rounded-full"
                  style={{ width: `${Math.min((top3[2].mtd_revenue / (top3[2].target_revenue || 110000)) * 100, 100)}%` }}
                />
              </div>
            </div>
          </div>
        )}

      </div>

      {/* COMPLETE LEADERBOARD TABLE */}
      <div className="rounded-2xl border border-[#1C2333] bg-[#0F131D] bento-sheen shadow-xl p-5 sm:p-6">
        <div className="mb-4">
          <h3 className="text-base font-bold text-white tracking-tight">
            Representative Leaderboard Breakdown
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Full ranking by MTD revenue, deal sizing, and calculated pipeline contribution
          </p>
        </div>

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
                  className="py-3.5 px-4 cursor-pointer hover:text-white transition-colors group select-none min-w-[140px]"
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

                  {/* Representative Info */}
                  <td className="py-3.5 px-4 whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      <img
                        src={rep.avatar}
                        alt={rep.name}
                        className="w-8 h-8 rounded-full object-cover ring-1 ring-slate-700"
                      />
                      <div>
                        <span className="font-bold text-white block">{rep.name}</span>
                        <span className="text-[11px] text-slate-400 block">{rep.team}</span>
                      </div>
                    </div>
                  </td>

                  {/* MTD Revenue */}
                  <td className="py-3.5 px-4 text-right font-mono-nums font-bold text-cyan-300 whitespace-nowrap">
                    {formatCurrency(rep.mtd_revenue)}
                  </td>

                  {/* MTD Sales (Orders) */}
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

                  {/* Revenue Share Bar */}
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
