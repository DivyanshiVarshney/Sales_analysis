import React from 'react';
import { DailyPerformanceSection } from '../components/charts/DailyPerformanceSection';
import { MonthlyMetricsSection } from '../components/monthly/MonthlyMetricsSection';
import { DailyMetricsTable } from '../components/tables/DailyMetricsTable';
import { RevenueShareChart } from '../components/charts/RevenueShareChart';
import { LineChart, BarChart2 } from 'lucide-react';

export const AnalyticsPage: React.FC = () => {
  return (
    <div className="w-full">
      <div className="flex items-center gap-3 mb-6 pb-4 border-b border-[#1C2333]">
        <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
          <LineChart className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">
            Revenue & Volume Deep Analytics
          </h1>
          <p className="text-xs text-slate-400">
            Granular time-series trends, density heatmaps, and financial cadence
          </p>
        </div>
      </div>

      <DailyPerformanceSection />
      <MonthlyMetricsSection />
      <DailyMetricsTable />
    </div>
  );
};
