import React from 'react';
import { StatusBanner } from '../components/common/StatusBanner';
import { Header } from '../components/layout/Header';
import { KpiGrid } from '../components/kpis/KpiGrid';
import { DailyPerformanceSection } from '../components/charts/DailyPerformanceSection';
import { DailyMetricsTable } from '../components/tables/DailyMetricsTable';
import { MonthlyMetricsSection } from '../components/monthly/MonthlyMetricsSection';
import { LeaderboardSection } from '../components/leaderboard/LeaderboardSection';
import { RevenueShareChart } from '../components/charts/RevenueShareChart';
import { MultiMetricRadar } from '../components/charts/MultiMetricRadar';
import { RepresentativeRankings } from '../components/tables/RepresentativeRankings';

export const DashboardPage: React.FC = () => {
  return (
    <div className="w-full">
      {/* Offline / Demo status banner */}
      <StatusBanner />

      {/* Main Header */}
      <Header />

      {/* 6 KPI Cards */}
      <KpiGrid />

      {/* Daily Performance Section (Revenue & Volume AreaCharts) */}
      <DailyPerformanceSection />

      {/* Daily Metrics Breakdown Table */}
      <DailyMetricsTable />

      {/* Monthly Metrics & Sales Density Matrix */}
      <MonthlyMetricsSection />

      {/* Representative Leaderboard (Top 3 Cards + Table) */}
      <LeaderboardSection />

      {/* Revenue Share Distribution & Multi-Metric Radar Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <RevenueShareChart />
        <MultiMetricRadar />
      </div>

      {/* Full Representative Rankings Analysis */}
      <RepresentativeRankings />
    </div>
  );
};
