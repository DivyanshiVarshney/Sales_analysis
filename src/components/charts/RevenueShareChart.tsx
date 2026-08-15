import React, { useState } from 'react';
import { useDashboard } from '../../context/DashboardContext';
import { 
  PieChart, 
  Pie, 
  Cell, 
  Tooltip, 
  ResponsiveContainer, 
  Legend 
} from 'recharts';
import { PieChart as PieIcon, Download, Image as ImageIcon, Sparkles } from 'lucide-react';
import { formatCurrency, formatCompactCurrency, exportChartAsPng } from '../../utils/formatters';

const CHART_COLORS = [
  '#06b6d4', // Cyan
  '#3b82f6', // Blue
  '#8b5cf6', // Purple
  '#10b981', // Emerald
  '#f59e0b', // Amber
  '#ec4899', // Pink
  '#6366f1', // Indigo
  '#14b8a6', // Teal
];

export const RevenueShareChart: React.FC = () => {
  const { representatives, isLoading, addToast } = useDashboard();
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  if (isLoading || representatives.length === 0) return null;

  const totalRevenue = representatives.reduce((sum, r) => sum + r.mtd_revenue, 0);

  const pieData = representatives.map(r => ({
    name: r.name,
    value: r.mtd_revenue,
    share: r.revenue_share,
    orders: r.mtd_orders,
    repId: r.id,
  }));

  const handleDownloadPng = async () => {
    setIsExporting(true);
    const success = await exportChartAsPng('chart-revenue-share', 'revenue_share_distribution');
    setIsExporting(false);
    if (success) {
      addToast('success', 'Chart Exported', 'revenue_share_distribution.png downloaded.');
    } else {
      addToast('error', 'Export Failed', 'Could not export chart.');
    }
  };

  const CustomPieTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="p-3.5 rounded-xl bg-slate-900/95 border border-slate-700 shadow-2xl backdrop-blur-md text-xs">
          <p className="font-bold text-white mb-1.5 flex items-center gap-2">
            <span
              className="w-2.5 h-2.5 rounded-full inline-block"
              style={{ backgroundColor: payload[0].color }}
            />
            {data.name}
          </p>
          <div className="space-y-1">
            <div className="flex items-center justify-between gap-4">
              <span className="text-slate-400">MTD Contribution:</span>
              <span className="font-bold text-cyan-400 font-mono-nums">
                {formatCurrency(data.value)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-slate-400">Revenue Share:</span>
              <span className="font-bold text-white font-mono-nums">{data.share}%</span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-slate-400">Total Deals:</span>
              <span className="font-bold text-slate-200 font-mono-nums">{data.orders} deals</span>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div
      id="chart-revenue-share"
      className="relative rounded-2xl p-5 sm:p-6 border border-[#1C2333] bg-[#0F131D] bento-sheen shadow-xl flex flex-col justify-between"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-4 mb-3">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
              <PieIcon className="w-4 h-4" />
            </div>
            <h3 className="text-base font-bold text-white tracking-tight">
              Revenue Share Distribution
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Proportional revenue generated per active representative
          </p>
        </div>

        <button
          onClick={handleDownloadPng}
          disabled={isExporting}
          className="no-export p-2 rounded-xl text-slate-400 hover:text-cyan-400 hover:bg-[#161D2B] border border-[#1C2333] transition-all text-xs"
          title="Download Chart as PNG"
        >
          <ImageIcon className="w-4 h-4" />
        </button>
      </div>

      {/* Donut Chart Container */}
      <div className="relative h-72 w-full flex items-center justify-center my-2">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Tooltip content={<CustomPieTooltip />} />
            <Pie
              data={pieData}
              cx="50%"
              cy="50%"
              innerRadius={70}
              outerRadius={105}
              paddingAngle={3}
              dataKey="value"
              onMouseEnter={(_, index) => setActiveIndex(index)}
              onMouseLeave={() => setActiveIndex(null)}
            >
              {pieData.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={CHART_COLORS[index % CHART_COLORS.length]}
                  stroke="#090c13"
                  strokeWidth={2}
                  style={{
                    filter: activeIndex === index ? 'drop-shadow(0px 0px 8px rgba(6,182,212,0.6))' : 'none',
                    transition: 'all 0.3s ease',
                  }}
                />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>

        {/* Center Donut Label */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
          <span className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">
            Total MTD
          </span>
          <span className="text-xl font-black text-white font-mono-nums">
            {formatCompactCurrency(totalRevenue)}
          </span>
          <span className="text-[10px] text-cyan-400 font-semibold">
            {representatives.length} Reps
          </span>
        </div>
      </div>

      {/* Interactive Legend Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-4 border-t border-[#1C2333]">
        {pieData.map((item, idx) => (
          <div
            key={item.name}
            className={`p-2 rounded-xl border transition-all text-xs flex items-center gap-2 ${
              activeIndex === idx
                ? 'bg-[#161D2B] border-cyan-500/50 shadow-sm'
                : 'bg-[#090C13] border-[#1C2333]'
            }`}
          >
            <span
              className="w-2.5 h-2.5 rounded-full shrink-0"
              style={{ backgroundColor: CHART_COLORS[idx % CHART_COLORS.length] }}
            />
            <div className="truncate flex-1">
              <span className="font-semibold text-slate-200 block truncate">{item.name}</span>
              <span className="text-[11px] font-mono-nums text-slate-400">
                {item.share}% ({formatCompactCurrency(item.value)})
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
