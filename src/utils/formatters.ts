import { toPng } from 'html-to-image';
import { DailyMetric, DashboardMetrics, Representative, Sale } from '../types';

export function formatCurrency(amount: number | string | undefined | null, maximumFractionDigits = 2): string {
  const val = Number(amount) || 0;
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: maximumFractionDigits > 0 ? 2 : 0,
    maximumFractionDigits,
  }).format(val);
}

export function formatCompactCurrency(amount: number): string {
  if (Math.abs(amount) >= 1_000_000) {
    return `$${(amount / 1_000_000).toFixed(2)}M`;
  }
  if (Math.abs(amount) >= 1_000) {
    return `$${(amount / 1_000).toFixed(1)}k`;
  }
  return formatCurrency(amount);
}

export function formatNumber(val: number | string | undefined | null): string {
  const num = Number(val) || 0;
  return new Intl.NumberFormat('en-US').format(num);
}

export function formatPercentage(val: number | string | undefined | null, showSign = true): string {
  const num = Number(val) || 0;
  const sign = showSign && num > 0 ? '+' : '';
  return `${sign}${num.toFixed(1)}%`;
}

export function formatDate(dateStr: string): string {
  if (!dateStr) return '';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return dateStr;
  }
}

/**
 * Downloads data formatted as a CSV file
 */
export function downloadCsv(filename: string, csvContent: string): void {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename.endsWith('.csv') ? filename : `${filename}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

/**
 * Generates and downloads Daily Metrics CSV
 */
export function exportDailyMetricsCsv(daily: DailyMetric[]): void {
  const headers = ['Date', 'Orders', 'Total Revenue ($)', 'Avg Order Value ($)', 'Performance (%)', 'Growth Rate (%)'];
  const rows = daily.map(d => [
    d.displayDate || d.date,
    d.orders,
    d.total_revenue.toFixed(2),
    d.avg_order_value.toFixed(2),
    `${d.performance_percentage}%`,
    d.growth_rate !== undefined ? `${d.growth_rate}%` : 'N/A',
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map(r => r.map(cell => `"${cell}"`).join(',')),
  ].join('\n');

  downloadCsv(`daily_metrics_${new Date().toISOString().split('T')[0]}.csv`, csvContent);
}

/**
 * Generates and downloads Leaderboard CSV
 */
export function exportLeaderboardCsv(reps: Representative[]): void {
  const headers = [
    'Rank',
    'Representative',
    'Role',
    'Team',
    'MTD Revenue ($)',
    'MTD Orders',
    'Today Sales',
    'Today Revenue ($)',
    'Avg Deal Size ($)',
    'Revenue Share (%)',
    'Target ($)',
    'Status'
  ];

  const rows = reps.map(r => [
    r.rank || '',
    r.name,
    r.role,
    r.team,
    r.mtd_revenue.toFixed(2),
    r.mtd_orders,
    r.today_orders,
    r.today_revenue.toFixed(2),
    r.avg_deal_size.toFixed(2),
    `${r.revenue_share}%`,
    r.target_revenue.toFixed(2),
    r.status,
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map(r => r.map(cell => `"${cell}"`).join(',')),
  ].join('\n');

  downloadCsv(`sales_leaderboard_${new Date().toISOString().split('T')[0]}.csv`, csvContent);
}

/**
 * Generates comprehensive dashboard summary CSV
 */
export function exportDashboardCsv(metrics: DashboardMetrics, reps: Representative[], daily: DailyMetric[]): void {
  const lines: string[] = [];
  lines.push('=== SALES ANALYTICS EXECUTIVE SUMMARY ===');
  lines.push(`Generated At,${new Date().toLocaleString()}`);
  lines.push(`Total Revenue (MTD),$${metrics.totalRevenueMtd.toFixed(2)}`);
  lines.push(`Revenue Growth (vs Last Month),${metrics.revenueGrowthVsLastMonth}%`);
  lines.push(`Total Orders,${metrics.totalSalesOrders}`);
  lines.push(`Today Orders,${metrics.todayOrders}`);
  lines.push(`Average Order Value,$${metrics.avgOrderValue.toFixed(2)}`);
  lines.push(`Growth % (Same Day),${metrics.growthPctSameDay}%`);
  lines.push(`Best Sales Day Revenue,$${metrics.bestSalesDayRevenue.toFixed(2)}`);
  lines.push(`Best Sales Day Date,${metrics.bestSalesDayDate}`);
  lines.push(`Active Representatives,${metrics.activeRepresentatives}/${metrics.totalRepresentatives}`);
  lines.push('');
  lines.push('=== TOP REPRESENTATIVES ===');
  lines.push('Rank,Representative,MTD Revenue,Orders,Today Revenue,Revenue Share');
  reps.forEach(r => {
    lines.push(`"${r.rank}","${r.name}","$${r.mtd_revenue.toFixed(2)}","${r.mtd_orders}","$${r.today_revenue.toFixed(2)}","${r.revenue_share}%"`);
  });
  lines.push('');
  lines.push('=== DAILY PERFORMANCE ===');
  lines.push('Date,Orders,Total Revenue,Avg Order Value,Performance');
  daily.forEach(d => {
    lines.push(`"${d.displayDate || d.date}","${d.orders}","$${d.total_revenue.toFixed(2)}","$${d.avg_order_value.toFixed(2)}","${d.performance_percentage}%"`);
  });

  downloadCsv(`sales_intelligence_report_${new Date().toISOString().split('T')[0]}.csv`, lines.join('\n'));
}

/**
 * Exports any DOM card / chart as a high-resolution PNG
 */
export async function exportChartAsPng(elementId: string, filename: string): Promise<boolean> {
  const node = document.getElementById(elementId);
  if (!node) {
    console.error(`Element #${elementId} not found for PNG export.`);
    return false;
  }

  try {
    const dataUrl = await toPng(node, {
      quality: 0.98,
      pixelRatio: 2,
      backgroundColor: '#0f172a',
      filter: (domNode: HTMLElement) => {
        // Exclude export buttons themselves from snapshot if tagged
        return !domNode?.classList?.contains?.('no-export');
      },
    });

    const link = document.createElement('a');
    link.download = filename.endsWith('.png') ? filename : `${filename}.png`;
    link.href = dataUrl;
    link.click();
    return true;
  } catch (error) {
    console.error('Failed to export chart image:', error);
    return false;
  }
}
