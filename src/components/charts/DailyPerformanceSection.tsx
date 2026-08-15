import React, { useState } from 'react';
import { useDashboard } from '../../context/DashboardContext';
import { 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  BarChart,
  Bar,
  ReferenceLine
} from 'recharts';
import { 
  TrendingUp, 
  Layers, 
  Download, 
  Image as ImageIcon, 
  Maximize2,
  Calendar
} from 'lucide-react';
import { formatCurrency, formatCompactCurrency, exportDailyMetricsCsv, exportChartAsPng } from '../../utils/formatters';
import { ChartCardSkeleton } from '../common/SkeletonLoader';

export const DailyPerformanceSection: React.FC = () => {
  const { dailyMetrics, isLoading, addToast } = useDashboard();
  const [activeTab, setActiveTab] = useState<'both' | 'revenue' | 'volume'>('both');
  const [isExportingPng, setIsExportingPng] = useState(false);

  if (isLoading) {
    return (
      <div className="mb-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ChartCardSkeleton />
          <ChartCardSkeleton />
        </div>
      </div>
    );
  }

  // Calculate average daily revenue for benchmark reference line
  const avgDailyRevenue = dailyMetrics.length > 0 
    ? dailyMetrics.reduce((sum, d) => sum + d.total_revenue, 0) / dailyMetrics.length
    : 0;

  const handleDownloadPng = async (elementId: string, name: string) => {
    setIsExportingPng(true);
    const success = await exportChartAsPng(elementId, name);
    setIsExportingPng(false);
    if (success) {
      addToast('success', 'Chart Exported', `${name}.png saved successfully.`);
    } else {
      addToast('error', 'Export Failed', 'Could not generate chart snapshot.');
    }
  };

  // Custom Dark Tooltip for Revenue Chart
  const CustomRevenueTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="p-3.5 rounded-xl bg-slate-900/95 border border-slate-700 shadow-2xl backdrop-blur-md text-xs">
          <p className="font-bold text-white mb-1.5 flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-cyan-400" />
            {data.displayDate || label}
          </p>
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-4">
              <span className="text-slate-400">Total Revenue:</span>
              <span className="font-extrabold text-cyan-400 font-mono-nums">
                {formatCurrency(data.total_revenue)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-slate-400">Orders Processed:</span>
              <span className="font-semibold text-white font-mono-nums">{data.orders} orders</span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-slate-400">Avg Order Value:</span>
              <span className="font-semibold text-emerald-400 font-mono-nums">
                {formatCurrency(data.avg_order_value)}
              </span>
            </div>
            {data.growth_rate !== undefined && (
              <div className="flex items-center justify-between gap-4 pt-1 border-t border-slate-800">
                <span className="text-slate-400">Day-over-Day:</span>
                <span className={`font-semibold font-mono-nums ${data.growth_rate >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                  {data.growth_rate >= 0 ? `+${data.growth_rate}%` : `${data.growth_rate}%`}
                </span>
              </div>
            )}
          </div>
        </div>
      );
    }
    return null;
  };

  // Custom Dark Tooltip for Orders Volume Chart
  const CustomVolumeTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="p-3.5 rounded-xl bg-slate-900/95 border border-slate-700 shadow-2xl backdrop-blur-md text-xs">
          <p className="font-bold text-white mb-1.5 flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-blue-400" />
            {data.displayDate || label}
          </p>
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-4">
              <span className="text-slate-400">Transaction Volume:</span>
              <span className="font-extrabold text-blue-400 font-mono-nums">
                {data.orders} Orders
              </span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-slate-400">Generated Revenue:</span>
              <span className="font-semibold text-slate-200 font-mono-nums">
                {formatCurrency(data.total_revenue)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-slate-400">Capacity Target:</span>
              <span className="font-semibold text-emerald-400 font-mono-nums">
                {data.performance_percentage}%
              </span>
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
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-5">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg sm:text-xl font-bold tracking-tight text-white">
              Daily Performance Metrics
            </h2>
            <span className="px-2 py-0.5 text-[11px] font-semibold rounded-md bg-slate-800 text-slate-300 border border-slate-700">
              {dailyMetrics.length} Days Tracked
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Daily revenue trends and transaction volume
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center flex-wrap gap-2">
          {/* View Mode Toggle */}
          <div className="flex items-center p-1 rounded-xl bg-slate-900/90 border border-slate-800 text-xs">
            <button
              onClick={() => setActiveTab('both')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
                activeTab === 'both'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Split View
            </button>
            <button
              onClick={() => setActiveTab('revenue')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
                activeTab === 'revenue'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Revenue Chart
            </button>
            <button
              onClick={() => setActiveTab('volume')}
              className={`px-3 py-1.5 rounded-lg font-medium transition-all ${
                activeTab === 'volume'
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Sales Chart
            </button>
          </div>

          {/* Export CSV */}
          <button
            onClick={() => exportDailyMetricsCsv(dailyMetrics)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900/90 hover:bg-slate-800 text-slate-200 border border-slate-800 text-xs font-semibold transition-all"
            title="Export Daily Metrics CSV"
          >
            <Download className="w-3.5 h-3.5 text-slate-400" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Charts Grid */}
      <div className={`grid gap-6 ${
        activeTab === 'both' ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'
      }`}>
        
        {/* LEFT: Revenue Trend (Daily) AreaChart */}
        {(activeTab === 'both' || activeTab === 'revenue') && (
          <div
            id="chart-revenue-trend"
            className="relative rounded-2xl p-5 sm:p-6 border border-[#1C2333] bg-[#0F131D] bento-sheen shadow-xl flex flex-col justify-between"
          >
            {/* Card Header */}
            <div className="flex items-start justify-between gap-4 mb-6">
              <div>
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
                    <TrendingUp className="w-4 h-4" />
                  </div>
                  <h3 className="text-base font-bold text-white tracking-tight">
                    Revenue Trend (Daily)
                  </h3>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  Daily generated revenue trajectory & moving baseline
                </p>
              </div>

              {/* Action */}
              <button
                onClick={() => handleDownloadPng('chart-revenue-trend', 'revenue_trend_daily')}
                disabled={isExportingPng}
                className="no-export p-2 rounded-xl text-slate-400 hover:text-cyan-400 hover:bg-[#161D2B] border border-[#1C2333] transition-all text-xs"
                title="Download Chart as PNG"
              >
                <ImageIcon className="w-4 h-4" />
              </button>
            </div>

            {/* Area Chart Container */}
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={dailyMetrics}
                  margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.45} />
                      <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>

                  <CartesianGrid strokeDasharray="3 3" stroke="#1c2333" vertical={false} />
                  
                  <XAxis
                    dataKey="displayDate"
                    tickFormatter={(val) => {
                      if (!val) return '';
                      const parts = val.split(',');
                      return parts[0] || val;
                    }}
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
                    tickFormatter={(val) => formatCompactCurrency(val)}
                  />

                  <Tooltip content={<CustomRevenueTooltip />} />

                  {/* Benchmark Average Line */}
                  {avgDailyRevenue > 0 && (
                    <ReferenceLine
                      y={avgDailyRevenue}
                      stroke="#0284c7"
                      strokeDasharray="4 4"
                      label={{
                        value: `Avg: ${formatCompactCurrency(avgDailyRevenue)}`,
                        fill: '#38bdf8',
                        fontSize: 10,
                        position: 'insideTopRight',
                      }}
                    />
                  )}

                  <Area
                    type="monotone"
                    dataKey="total_revenue"
                    stroke="#06b6d4"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#revenueGradient)"
                    activeDot={{
                      r: 6,
                      fill: '#06b6d4',
                      stroke: '#ffffff',
                      strokeWidth: 2,
                    }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Bottom Chart Footer */}
            <div className="flex items-center justify-between text-xs pt-4 mt-2 border-t border-[#1C2333] text-slate-400">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 inline-block"></span>
                <span>Actual Daily Gross</span>
              </span>
              <span className="font-mono-nums text-slate-300">
                Peak: <strong className="text-white">{formatCurrency(Math.max(...dailyMetrics.map(d => d.total_revenue), 0))}</strong>
              </span>
            </div>
          </div>
        )}

        {/* RIGHT: Sales Volume Distribution Area/Bar Chart */}
        {(activeTab === 'both' || activeTab === 'volume') && (
          <div
            id="chart-volume-distribution"
            className="relative rounded-2xl p-5 sm:p-6 border border-[#1C2333] bg-[#0F131D] bento-sheen shadow-xl flex flex-col justify-between"
          >
            {/* Card Header */}
            <div className="flex items-start justify-between gap-4 mb-6">
              <div>
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded-lg bg-blue-500/10 border border-blue-500/30 text-blue-400">
                    <Layers className="w-4 h-4" />
                  </div>
                  <h3 className="text-base font-bold text-white tracking-tight">
                    Sales Volume Distribution
                  </h3>
                </div>
                <p className="text-xs text-slate-400 mt-1">
                  Daily closed transactions & operational order cadence
                </p>
              </div>

              {/* Action */}
              <button
                onClick={() => handleDownloadPng('chart-volume-distribution', 'sales_volume_distribution')}
                disabled={isExportingPng}
                className="no-export p-2 rounded-xl text-slate-400 hover:text-blue-400 hover:bg-[#161D2B] border border-[#1C2333] transition-all text-xs"
                title="Download Chart as PNG"
              >
                <ImageIcon className="w-4 h-4" />
              </button>
            </div>

            {/* Area / Bar Chart Container */}
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={dailyMetrics}
                  margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="volumeGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.45} />
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>

                  <CartesianGrid strokeDasharray="3 3" stroke="#1c2333" vertical={false} />
                  
                  <XAxis
                    dataKey="displayDate"
                    tickFormatter={(val) => {
                      if (!val) return '';
                      const parts = val.split(',');
                      return parts[0] || val;
                    }}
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

                  <Tooltip content={<CustomVolumeTooltip />} />

                  <Area
                    type="monotone"
                    dataKey="orders"
                    stroke="#3b82f6"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#volumeGradient)"
                    activeDot={{
                      r: 6,
                      fill: '#3b82f6',
                      stroke: '#ffffff',
                      strokeWidth: 2,
                    }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            {/* Bottom Chart Footer */}
            <div className="flex items-center justify-between text-xs pt-4 mt-2 border-t border-[#1C2333] text-slate-400">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-blue-400 inline-block"></span>
                <span>Closed Deals / Day</span>
              </span>
              <span className="font-mono-nums text-slate-300">
                Total Period: <strong className="text-white">{dailyMetrics.reduce((sum, d) => sum + d.orders, 0)} Deals</strong>
              </span>
            </div>
          </div>
        )}

      </div>
    </section>
  );
};
