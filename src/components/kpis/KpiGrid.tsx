import React from 'react';
import { useDashboard } from '../../context/DashboardContext';
import { KpiCard } from './KpiCard';
import { KpiCardSkeleton } from '../common/SkeletonLoader';
import { 
  DollarSign, 
  ShoppingBag, 
  TrendingUp, 
  Zap, 
  Trophy, 
  Users 
} from 'lucide-react';
import { formatCurrency, formatNumber, formatPercentage } from '../../utils/formatters';

export const KpiGrid: React.FC = () => {
  const { metrics, isLoading } = useDashboard();

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
        {Array.from({ length: 6 }).map((_, i) => (
          <KpiCardSkeleton key={i} />
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 mb-8">
      
      {/* Card 1: TOTAL REVENUE (MTD) */}
      <KpiCard
        id="kpi-total-revenue"
        title="Total Revenue (MTD)"
        value={formatCurrency(metrics.totalRevenueMtd, 2)}
        icon={DollarSign}
        accentColor="cyan"
        trend={{
          value: formatPercentage(metrics.revenueGrowthVsLastMonth),
          label: 'vs last month',
          isPositive: metrics.revenueGrowthVsLastMonth >= 0,
        }}
      />

      {/* Card 2: TOTAL SALES (ORDERS) */}
      <KpiCard
        id="kpi-total-sales"
        title="Total Sales (Orders)"
        value={formatNumber(metrics.totalSalesOrders)}
        icon={ShoppingBag}
        accentColor="blue"
        trend={{
          value: `+${metrics.todayOrders}`,
          label: 'orders today',
          isPositive: true,
        }}
        badge={{
          text: '99.4% processed',
          type: 'positive',
        }}
      />

      {/* Card 3: AVG ORDER VALUE (AOV) */}
      <KpiCard
        id="kpi-avg-order-value"
        title="Avg Order Value (AOV)"
        value={formatCurrency(metrics.avgOrderValue, 2)}
        icon={TrendingUp}
        accentColor="emerald"
        badge={{
          text: metrics.aovStatus || 'Healthy Basket Size',
          type: 'accent',
        }}
      />

      {/* Card 4: GROWTH % (SAME DAY) */}
      <KpiCard
        id="kpi-growth-sameday"
        title="Growth % (Same Day)"
        value={formatPercentage(metrics.growthPctSameDay)}
        icon={Zap}
        accentColor="indigo"
        trend={{
          value: `+${metrics.growthPctVsPrevMonthSameDay}%`,
          label: 'vs prev month day',
          isPositive: true,
        }}
      />

      {/* Card 5: BEST SALES DAY */}
      <KpiCard
        id="kpi-best-sales-day"
        title="Best Sales Day"
        value={formatCurrency(metrics.bestSalesDayRevenue, 2)}
        icon={Trophy}
        accentColor="amber"
        badge={{
          text: metrics.bestSalesDayDate || 'Peak Daily Rev',
          type: 'warning',
        }}
      />

      {/* Card 6: ACTIVE REPRESENTATIVES */}
      <KpiCard
        id="kpi-active-reps"
        title="Active Reps"
        value={`${metrics.activeRepresentatives} / ${metrics.totalRepresentatives}`}
        icon={Users}
        accentColor="purple"
        badge={{
          text: 'Active Team',
          type: 'positive',
        }}
        subtitle="Sales Force Metric"
      />

    </div>
  );
};
