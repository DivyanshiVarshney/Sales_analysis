export type SupabaseConnectionStatus = 'connected' | 'offline_fallback' | 'connecting' | 'error';

export interface Representative {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: string;
  team: string;
  mtd_revenue: number;
  mtd_orders: number;
  today_revenue: number;
  today_orders: number;
  avg_deal_size: number;
  revenue_share: number;
  conversion_rate: number;
  target_revenue: number;
  status: 'active' | 'away' | 'offline';
  rank?: number;
}

export interface Sale {
  id: string;
  created_at: string;
  representative_id: string;
  representative_name: string;
  customer_name: string;
  deal_size: number;
  product_category: string;
  status: 'completed' | 'pending' | 'processing';
  region: string;
}

export interface DailyMetric {
  date: string;
  displayDate: string;
  orders: number;
  total_revenue: number;
  avg_order_value: number;
  performance_percentage: number;
  growth_rate?: number;
}

export interface MonthlyMetric {
  month: string;
  year: number;
  sales_volume: number;
  total_revenue: number;
  growth_pct: number;
  target: number;
}

export interface DashboardMetrics {
  totalRevenueMtd: number;
  revenueGrowthVsLastMonth: number;
  totalSalesOrders: number;
  todayOrders: number;
  ordersProcessedPercentage: number;
  avgOrderValue: number;
  aovStatus: string;
  growthPctSameDay: number;
  growthPctVsPrevMonthSameDay: number;
  bestSalesDayRevenue: number;
  bestSalesDayDate: string;
  activeRepresentatives: number;
  totalRepresentatives: number;
}

export type DateRangePreset = 'today' | 'yesterday' | '7d' | '30d' | 'this_month' | 'prev_month' | 'custom';

export interface FilterState {
  dateRange: DateRangePreset;
  startDate: string;
  endDate: string;
  representativeId: string;
  searchQuery: string;
}

export interface SupabaseConfig {
  url: string;
  anonKey: string;
  isCustom: boolean;
}
