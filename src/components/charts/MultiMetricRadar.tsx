import React, { useState } from 'react';
import { useDashboard } from '../../context/DashboardContext';
import { 
  Radar, 
  RadarChart, 
  PolarGrid, 
  PolarAngleAxis, 
  PolarRadiusAxis, 
  ResponsiveContainer, 
  Tooltip 
} from 'recharts';
import { Compass, Check, Users, Image as ImageIcon } from 'lucide-react';
import { formatCurrency, exportChartAsPng } from '../../utils/formatters';

export const MultiMetricRadar: React.FC = () => {
  const { representatives, isLoading, addToast } = useDashboard();
  
  // Reps selected for comparison (default top 2)
  const [selectedRepIds, setSelectedRepIds] = useState<string[]>(['rep-1', 'rep-2']);
  const [isExporting, setIsExporting] = useState(false);

  if (isLoading || representatives.length === 0) return null;

  const toggleRep = (id: string) => {
    if (selectedRepIds.includes(id)) {
      if (selectedRepIds.length > 1) {
        setSelectedRepIds(prev => prev.filter(r => r !== id));
      }
    } else {
      if (selectedRepIds.length < 3) {
        setSelectedRepIds(prev => [...prev, id]);
      } else {
        // Swap last
        setSelectedRepIds(prev => [prev[0], prev[1], id]);
      }
    }
  };

  // Find max values for normalization
  const maxRevenue = Math.max(...representatives.map(r => r.mtd_revenue), 1);
  const maxOrders = Math.max(...representatives.map(r => r.mtd_orders), 1);
  const maxTodayRev = Math.max(...representatives.map(r => r.today_revenue), 1);
  const maxDealSize = Math.max(...representatives.map(r => r.avg_deal_size), 1);
  const maxConversion = Math.max(...representatives.map(r => r.conversion_rate || 35), 1);

  // 5 dimensions
  const metricsKeys = [
    { key: 'MTD Revenue', fullKey: 'mtd_revenue', max: maxRevenue, format: (v: number) => formatCurrency(v) },
    { key: 'MTD Orders', fullKey: 'mtd_orders', max: maxOrders, format: (v: number) => `${v} deals` },
    { key: 'Today Rev', fullKey: 'today_revenue', max: maxTodayRev, format: (v: number) => formatCurrency(v) },
    { key: 'Avg Deal Size', fullKey: 'avg_deal_size', max: maxDealSize, format: (v: number) => formatCurrency(v) },
    { key: 'Win Rate %', fullKey: 'conversion_rate', max: maxConversion, format: (v: number) => `${v}%` },
  ];

  const radarData = metricsKeys.map(metric => {
    const row: any = { metric: metric.key };
    representatives.forEach(rep => {
      const rawValue = (rep as any)[metric.fullKey] || 0;
      // Normalize to scale 0 - 100 for proper radar polygon rendering
      const normalized = Math.min(Math.round((rawValue / metric.max) * 100), 100);
      row[rep.id] = normalized;
      row[`${rep.id}_raw`] = rawValue;
      row[`${rep.id}_format`] = metric.format(rawValue);
    });
    return row;
  });

  const repColors = [
    { stroke: '#06b6d4', fill: '#06b6d4', opacity: 0.35, label: 'Cyan' },
    { stroke: '#3b82f6', fill: '#3b82f6', opacity: 0.3, label: 'Blue' },
    { stroke: '#f59e0b', fill: '#f59e0b', opacity: 0.25, label: 'Amber' },
  ];

  const handleDownloadPng = async () => {
    setIsExporting(true);
    const success = await exportChartAsPng('chart-multi-radar', 'multi_metric_radar_comparison');
    setIsExporting(false);
    if (success) {
      addToast('success', 'Chart Exported', 'multi_metric_radar_comparison.png downloaded.');
    }
  };

  const CustomRadarTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="p-3.5 rounded-xl bg-slate-900/95 border border-slate-700 shadow-2xl backdrop-blur-md text-xs">
          <p className="font-bold text-white mb-2 pb-1 border-b border-slate-800">
            {data.metric}
          </p>
          <div className="space-y-1.5">
            {selectedRepIds.map((repId, idx) => {
              const rep = representatives.find(r => r.id === repId);
              if (!rep) return null;
              return (
                <div key={repId} className="flex items-center justify-between gap-4">
                  <span className="flex items-center gap-1.5 text-slate-300">
                    <span
                      className="w-2.5 h-2.5 rounded-full inline-block"
                      style={{ backgroundColor: repColors[idx]?.stroke }}
                    />
                    {rep.name}:
                  </span>
                  <span className="font-bold text-white font-mono-nums">
                    {data[`${repId}_format`]}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div
      id="chart-multi-radar"
      className="relative rounded-2xl p-5 sm:p-6 border border-[#1C2333] bg-[#0F131D] bento-sheen shadow-xl flex flex-col justify-between"
    >
      {/* Header */}
      <div className="flex items-start justify-between gap-4 mb-3">
        <div>
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-lg bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
              <Compass className="w-4 h-4" />
            </div>
            <h3 className="text-base font-bold text-white tracking-tight">
              Multi-Metric Radar
            </h3>
          </div>
          <p className="text-xs text-slate-400 mt-1">
            Comparative performance across 5 key revenue vectors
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

      {/* Rep Toggle Chips */}
      <div className="flex items-center gap-1.5 flex-wrap my-2">
        <span className="text-[11px] text-slate-400 font-semibold mr-1">Compare (max 3):</span>
        {representatives.map(rep => {
          const isSelected = selectedRepIds.includes(rep.id);
          const colorIdx = selectedRepIds.indexOf(rep.id);
          const color = colorIdx !== -1 ? repColors[colorIdx]?.stroke : '#64748b';

          return (
            <button
              key={rep.id}
              onClick={() => toggleRep(rep.id)}
              className={`px-2.5 py-1 rounded-lg text-xs font-semibold flex items-center gap-1.5 border transition-all ${
                isSelected
                  ? 'bg-[#161D2B] text-white shadow-sm'
                  : 'bg-[#090C13] text-slate-400 border-[#1C2333] hover:text-slate-200'
              }`}
              style={{
                borderColor: isSelected ? color : undefined,
              }}
            >
              <span
                className="w-2 h-2 rounded-full inline-block"
                style={{ backgroundColor: color }}
              />
              <span>{rep.name}</span>
              {isSelected && <Check className="w-3 h-3 text-cyan-400 ml-0.5" />}
            </button>
          );
        })}
      </div>

      {/* Radar Chart Container */}
      <div className="h-72 w-full my-2">
        <ResponsiveContainer width="100%" height="100%">
          <RadarChart cx="50%" cy="50%" outerRadius="75%" data={radarData}>
            <PolarGrid stroke="#1c2333" />
            <PolarAngleAxis
              dataKey="metric"
              stroke="#94a3b8"
              tick={{ fill: '#94a3b8', fontSize: 11, fontWeight: 600 }}
            />
            <PolarRadiusAxis
              angle={30}
              domain={[0, 100]}
              stroke="#1c2333"
              tick={false}
              axisLine={false}
            />
            <Tooltip content={<CustomRadarTooltip />} />

            {selectedRepIds.map((repId, idx) => {
              const rep = representatives.find(r => r.id === repId);
              if (!rep) return null;
              const style = repColors[idx] || repColors[0];

              return (
                <Radar
                  key={repId}
                  name={rep.name}
                  dataKey={repId}
                  stroke={style.stroke}
                  fill={style.fill}
                  fillOpacity={style.opacity}
                  strokeWidth={2}
                />
              );
            })}
          </RadarChart>
        </ResponsiveContainer>
      </div>

      {/* Selected Reps Legend */}
      <div className="flex items-center justify-center gap-4 pt-3 border-t border-[#1C2333] text-xs text-slate-400">
        {selectedRepIds.map((repId, idx) => {
          const rep = representatives.find(r => r.id === repId);
          if (!rep) return null;
          return (
            <div key={repId} className="flex items-center gap-1.5">
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: repColors[idx]?.stroke }}
              />
              <span className="text-white font-medium">{rep.name}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
