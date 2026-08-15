import React from 'react';
import { useDashboard } from '../../context/DashboardContext';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Cell,
  ReferenceLine
} from 'recharts';
import { 
  BarChart3, 
  Flame, 
  TrendingUp, 
  Sparkles, 
  Calendar, 
  Layers,
  Award
} from 'lucide-react';
import { formatCompactCurrency, formatCurrency, formatNumber } from '../../utils/formatters';

export const MonthlyMetricsSection: React.FC = () => {
  const { monthlyMetrics, isLoading } = useDashboard();

  if (isLoading || monthlyMetrics.length === 0) return null;

  // Dynamic calculations
  const ytdTotalSales = monthlyMetrics.reduce((sum, m) => sum + m.sales_volume, 0);
  const ytdTotalRevenue = monthlyMetrics.reduce((sum, m) => sum + m.total_revenue, 0);
  const monthlyAverage = ytdTotalSales / monthlyMetrics.length;

  const peakMonth = [...monthlyMetrics].sort((a, b) => b.sales_volume - a.sales_volume)[0] || {
    month: 'May 2026',
    sales_volume: 970,
  };

  // Custom Dark Tooltip
  const CustomBarTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="p-3.5 rounded-xl bg-slate-900/95 border border-slate-700 shadow-2xl backdrop-blur-md text-xs">
          <p className="font-bold text-white mb-1.5 flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-cyan-400" />
            {data.month}
          </p>
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-4">
              <span className="text-slate-400">Monthly Volume:</span>
              <span className="font-bold text-cyan-400 font-mono-nums">{formatNumber(data.sales_volume)} Orders</span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-slate-400">Total Revenue:</span>
              <span className="font-bold text-white font-mono-nums">{formatCurrency(data.total_revenue, 0)}</span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-slate-400">MoM Growth:</span>
              <span className="font-bold text-emerald-400 font-mono-nums">+{data.growth_pct}%</span>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <section className="mb-8">
      {/* Section Header */}
      <div className="mb-5">
        <div className="flex items-center gap-2">
          <h2 className="text-lg sm:text-xl font-bold tracking-tight text-white">
            Monthly Metrics & Comparison
          </h2>
          <span className="px-2 py-0.5 text-[11px] font-semibold rounded-md bg-indigo-950/60 text-indigo-400 border border-indigo-700/40">
            2026 YTD
          </span>
        </div>
        <p className="text-xs text-slate-400 mt-0.5">
          Historical sales volume and month-over-month trajectory
        </p>
      </div>

      {/* Grid: BarChart Card + Sales Density Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* LEFT: Monthly Sales Volume Bar Chart (7 cols) */}
        <div className="lg:col-span-7 rounded-2xl p-5 sm:p-6 border border-[#1C2333] bg-[#0F131D] bento-sheen shadow-xl flex flex-col justify-between">
          <div className="flex items-start justify-between gap-4 mb-4">
            <div>
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-indigo-500/10 border border-indigo-500/30 text-indigo-400">
                  <BarChart3 className="w-4 h-4" />
                </div>
                <h3 className="text-base font-bold text-white tracking-tight">
                  Monthly Sales Volume
                </h3>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Month-over-month order progression & volume scaling
              </p>
            </div>

            <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-950/60 text-emerald-400 border border-emerald-800/40">
              +44.1% MoM Peak
            </span>
          </div>

          {/* Bar Chart */}
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={monthlyMetrics}
                margin={{ top: 20, right: 10, left: -10, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#1c2333" vertical={false} />
                
                <XAxis
                  dataKey="month"
                  stroke="#64748b"
                  fontSize={11}
                  tickLine={false}
                  axisLine={{ stroke: '#1c2333' }}
                />

                <YAxis
                  stroke="#64748b"
                  fontSize={11}
                  tickLine={false}
                  axisLine={{ stroke: '#1c2333' }}
                />

                <Tooltip content={<CustomBarTooltip />} />

                <Bar dataKey="sales_volume" radius={[6, 6, 0, 0]}>
                  {monthlyMetrics.map((entry, index) => {
                    const isHighest = entry.sales_volume === peakMonth.sales_volume;
                    return (
                      <Cell
                        key={`cell-${index}`}
                        fill={isHighest ? '#06b6d4' : '#3b82f6'}
                        fillOpacity={isHighest ? 1 : 0.75}
                      />
                    );
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="flex items-center justify-between text-xs pt-3 mt-1 border-t border-[#1C2333] text-slate-400">
            <span className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-400"></span>
              <span>Peak Month (May: 970)</span>
            </span>
            <span className="font-mono-nums text-slate-300">
              Target Pace: <strong className="text-emerald-400">114% Achieved</strong>
            </span>
          </div>
        </div>

        {/* RIGHT: Sales Density Matrix Heatmap (5 cols) */}
        <div className="lg:col-span-5 rounded-2xl p-5 sm:p-6 border border-[#1C2333] bg-[#0F131D] bento-sheen shadow-xl flex flex-col justify-between">
          <div className="mb-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-1.5 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
                  <Flame className="w-4 h-4" />
                </div>
                <h3 className="text-base font-bold text-white tracking-tight">
                  Sales Density Matrix
                </h3>
              </div>
              <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
                HEATMAP
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Monthly density distribution & velocity intensity
            </p>
          </div>

          {/* Monthly Density Cards Grid */}
          <div className="grid grid-cols-5 gap-2 my-2">
            {monthlyMetrics.map((item) => {
              // Calculate density intensity percentage
              const intensityRatio = item.sales_volume / (peakMonth.sales_volume || 1);
              const isPeak = item.sales_volume === peakMonth.sales_volume;

              return (
                <div
                  key={item.month}
                  className={`group relative rounded-xl p-3 text-center border transition-all duration-300 hover:scale-105 ${
                    isPeak
                      ? 'bg-gradient-to-b from-cyan-500/25 to-blue-600/30 border-cyan-400/60 shadow-lg shadow-cyan-500/20'
                      : intensityRatio > 0.6
                      ? 'bg-gradient-to-b from-blue-500/20 to-[#090C13] border-blue-500/40'
                      : 'bg-[#090C13] border-[#1C2333]'
                  }`}
                >
                  <span className="block text-[11px] font-semibold text-slate-400 group-hover:text-slate-200">
                    {item.month.split(' ')[0]}
                  </span>
                  <span className="block text-lg font-black text-white font-mono-nums my-0.5">
                    {item.sales_volume}
                  </span>
                  <span
                    className={`inline-block text-[9px] font-bold px-1 rounded ${
                      item.growth_pct >= 30
                        ? 'text-cyan-300 bg-cyan-950/80'
                        : 'text-slate-400 bg-[#161D2B]'
                    }`}
                  >
                    +{item.growth_pct}%
                  </span>
                </div>
              );
            })}
          </div>

          {/* Dynamic Summary Stats Below */}
          <div className="grid grid-cols-3 gap-2.5 pt-4 mt-2 border-t border-[#1C2333]">
            <div className="p-2.5 rounded-xl bg-[#090C13] border border-[#1C2333] text-center">
              <span className="block text-[10px] text-slate-400 uppercase font-semibold">Peak Month</span>
              <span className="block text-xs font-bold text-cyan-400 mt-0.5 font-mono-nums">
                {peakMonth.month.split(' ')[0]} ({peakMonth.sales_volume})
              </span>
            </div>

            <div className="p-2.5 rounded-xl bg-[#090C13] border border-[#1C2333] text-center">
              <span className="block text-[10px] text-slate-400 uppercase font-semibold">Monthly Avg</span>
              <span className="block text-xs font-bold text-white mt-0.5 font-mono-nums">
                {monthlyAverage.toFixed(0)} Orders
              </span>
            </div>

            <div className="p-2.5 rounded-xl bg-[#090C13] border border-[#1C2333] text-center">
              <span className="block text-[10px] text-slate-400 uppercase font-semibold">YTD Total</span>
              <span className="block text-xs font-bold text-emerald-400 mt-0.5 font-mono-nums">
                {formatNumber(ytdTotalSales)} ({formatCompactCurrency(ytdTotalRevenue)})
              </span>
            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
