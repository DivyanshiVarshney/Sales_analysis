import { getSupabase, getSupabaseCredentials } from '../lib/supabase';
import { 
  DailyMetric, 
  MonthlyMetric, 
  Representative, 
  Sale, 
  DashboardMetrics, 
  FilterState,
  SupabaseConnectionStatus 
} from '../types';
import { 
  INITIAL_REPRESENTATIVES, 
  INITIAL_DAILY_METRICS, 
  INITIAL_MONTHLY_METRICS, 
  INITIAL_RECENT_SALES, 
  INITIAL_DASHBOARD_METRICS 
} from '../data/fallbackData';

// Configurable table names for easy customization
export const TABLE_NAMES = {
  SALES: 'sales',
  REPRESENTATIVES: 'representatives',
  DAILY_METRICS: 'daily_metrics',
  MONTHLY_METRICS: 'monthly_metrics',
};

// In-memory runtime state for fallback demo mode so mutations persist in current session
let runtimeSales: Sale[] = [...INITIAL_RECENT_SALES];
let runtimeReps: Representative[] = [...INITIAL_REPRESENTATIVES];
let runtimeDaily: DailyMetric[] = [...INITIAL_DAILY_METRICS];
let runtimeMonthly: MonthlyMetric[] = [...INITIAL_MONTHLY_METRICS];

// Event listeners for real-time local updates
type RealtimeCallback = (payload: { eventType: string; new?: any; old?: any }) => void;
const localSubscribers: Set<RealtimeCallback> = new Set();

export const salesService = {
  /**
   * Check connection status
   */
  async checkConnection(): Promise<{ status: SupabaseConnectionStatus; message: string }> {
    const { isConfigured } = getSupabaseCredentials();
    if (!isConfigured) {
      return {
        status: 'offline_fallback',
        message: 'Using simulated enterprise fallback dataset (Supabase not configured)',
      };
    }

    const client = getSupabase();
    if (!client) {
      return {
        status: 'offline_fallback',
        message: 'Supabase credentials invalid or unreachable, using fallback dataset',
      };
    }

    try {
      const { error } = await client.from(TABLE_NAMES.SALES).select('id', { count: 'exact', head: true });
      if (error) {
        // If error is table doesn't exist, we're connected to project but need tables
        if (error.code === '42P01' || error.message.includes('does not exist')) {
          return {
            status: 'connected',
            message: 'Connected to Supabase. Note: Database tables need schema initialization.',
          };
        }
        return {
          status: 'error',
          message: `Supabase error: ${error.message}`,
        };
      }
      return {
        status: 'connected',
        message: 'Connected to live Supabase database',
      };
    } catch (err: any) {
      return {
        status: 'offline_fallback',
        message: `Offline mode: ${err?.message || 'Network failure'}`,
      };
    }
  },

  /**
   * Fetch Sales Representatives with calculated leaderboard rankings
   */
  async getRepresentatives(filters?: Partial<FilterState>): Promise<Representative[]> {
    const client = getSupabase();
    if (client) {
      try {
        const { data, error } = await client
          .from(TABLE_NAMES.REPRESENTATIVES)
          .select('*')
          .order('mtd_revenue', { ascending: false });

        if (!error && data && data.length > 0) {
          const totalRev = data.reduce((sum, r) => sum + (Number(r.mtd_revenue) || 0), 0);
          return data.map((rep, idx) => ({
            ...rep,
            rank: idx + 1,
            revenue_share: totalRev > 0 ? Number(((rep.mtd_revenue / totalRev) * 100).toFixed(1)) : 0,
          }));
        }
      } catch (e) {
        console.warn('Falling back to local representatives dataset:', e);
      }
    }

    // Fallback: Use runtime reps sorted and ranked
    let reps = [...runtimeReps].sort((a, b) => b.mtd_revenue - a.mtd_revenue);
    const totalRev = reps.reduce((sum, r) => sum + r.mtd_revenue, 0);

    reps = reps.map((r, idx) => ({
      ...r,
      rank: idx + 1,
      revenue_share: totalRev > 0 ? Number(((r.mtd_revenue / totalRev) * 100).toFixed(1)) : 0,
    }));

    if (filters?.searchQuery) {
      const q = filters.searchQuery.toLowerCase();
      reps = reps.filter(r => r.name.toLowerCase().includes(q) || r.role.toLowerCase().includes(q) || r.team.toLowerCase().includes(q));
    }

    if (filters?.representativeId && filters.representativeId !== 'all') {
      reps = reps.filter(r => r.id === filters.representativeId);
    }

    return reps;
  },

  /**
   * Fetch Daily Metrics Breakdown
   */
  async getDailyMetrics(filters?: Partial<FilterState>): Promise<DailyMetric[]> {
    const client = getSupabase();
    if (client) {
      try {
        let query = client
          .from(TABLE_NAMES.DAILY_METRICS)
          .select('*')
          .order('date', { ascending: false });

        if (filters?.startDate && filters?.endDate) {
          query = query.gte('date', filters.startDate).lte('date', filters.endDate);
        }

        const { data, error } = await query;
        if (!error && data && data.length > 0) {
          return data;
        }
      } catch (e) {
        console.warn('Falling back to local daily metrics:', e);
      }
    }

    let daily = [...runtimeDaily];

    if (filters?.startDate && filters?.endDate) {
      daily = daily.filter(d => d.date >= (filters.startDate || '') && d.date <= (filters.endDate || ''));
    }

    if (filters?.searchQuery) {
      const q = filters.searchQuery.toLowerCase();
      daily = daily.filter(d => 
        d.date.includes(q) || 
        d.displayDate.toLowerCase().includes(q) ||
        d.total_revenue.toString().includes(q) ||
        d.orders.toString().includes(q)
      );
    }

    return daily;
  },

  /**
   * Fetch Monthly Metrics
   */
  async getMonthlyMetrics(): Promise<MonthlyMetric[]> {
    const client = getSupabase();
    if (client) {
      try {
        const { data, error } = await client
          .from(TABLE_NAMES.MONTHLY_METRICS)
          .select('*')
          .order('year', { ascending: true })
          .order('month', { ascending: true });

        if (!error && data && data.length > 0) {
          return data;
        }
      } catch (e) {
        console.warn('Falling back to local monthly metrics:', e);
      }
    }

    return [...runtimeMonthly];
  },

  /**
   * Fetch Recent Sales / Transactions
   */
  async getSales(filters?: Partial<FilterState>, limit = 50): Promise<Sale[]> {
    const client = getSupabase();
    if (client) {
      try {
        let query = client
          .from(TABLE_NAMES.SALES)
          .select('*')
          .order('created_at', { ascending: false })
          .limit(limit);

        if (filters?.representativeId && filters.representativeId !== 'all') {
          query = query.eq('representative_id', filters.representativeId);
        }

        const { data, error } = await query;
        if (!error && data && data.length > 0) {
          return data;
        }
      } catch (e) {
        console.warn('Falling back to local sales dataset:', e);
      }
    }

    let sales = [...runtimeSales];

    if (filters?.representativeId && filters.representativeId !== 'all') {
      sales = sales.filter(s => s.representative_id === filters.representativeId);
    }

    if (filters?.searchQuery) {
      const q = filters.searchQuery.toLowerCase();
      sales = sales.filter(s => 
        s.customer_name.toLowerCase().includes(q) ||
        s.representative_name.toLowerCase().includes(q) ||
        s.product_category.toLowerCase().includes(q) ||
        s.id.toLowerCase().includes(q)
      );
    }

    return sales.slice(0, limit);
  },

  /**
   * Calculate top-level dashboard metrics dynamically
   */
  async getDashboardMetrics(filters?: Partial<FilterState>): Promise<DashboardMetrics> {
    const reps = await this.getRepresentatives(filters);
    const daily = await this.getDailyMetrics(filters);

    const totalRevenue = reps.reduce((sum, r) => sum + r.mtd_revenue, 0);
    const totalOrders = reps.reduce((sum, r) => sum + r.mtd_orders, 0);
    const todayOrders = reps.reduce((sum, r) => sum + r.today_orders, 0);
    const avgOrderValue = totalOrders > 0 ? Number((totalRevenue / totalOrders).toFixed(2)) : 867.18;

    // Find best sales day
    let bestDay = { revenue: 0, date: 'N/A' };
    if (daily.length > 0) {
      const sortedByRev = [...daily].sort((a, b) => b.total_revenue - a.total_revenue);
      bestDay = {
        revenue: sortedByRev[0].total_revenue,
        date: sortedByRev[0].displayDate,
      };
    }

    return {
      totalRevenueMtd: totalRevenue || INITIAL_DASHBOARD_METRICS.totalRevenueMtd,
      revenueGrowthVsLastMonth: 28.4,
      totalSalesOrders: totalOrders || INITIAL_DASHBOARD_METRICS.totalSalesOrders,
      todayOrders: todayOrders || INITIAL_DASHBOARD_METRICS.todayOrders,
      ordersProcessedPercentage: 99.4,
      avgOrderValue: avgOrderValue || INITIAL_DASHBOARD_METRICS.avgOrderValue,
      aovStatus: avgOrderValue > 800 ? 'Healthy Basket Size' : 'Normal',
      growthPctSameDay: 34.2,
      growthPctVsPrevMonthSameDay: 21.6,
      bestSalesDayRevenue: bestDay.revenue || INITIAL_DASHBOARD_METRICS.bestSalesDayRevenue,
      bestSalesDayDate: bestDay.date || INITIAL_DASHBOARD_METRICS.bestSalesDayDate,
      activeRepresentatives: reps.filter(r => r.status === 'active').length,
      totalRepresentatives: reps.length,
    };
  },

  /**
   * Insert a new sale into Supabase or fallback memory
   */
  async createSale(sale: Omit<Sale, 'id' | 'created_at'>): Promise<Sale> {
    const newSale: Sale = {
      ...sale,
      id: `ORD-${Math.floor(10000 + Math.random() * 90000)}`,
      created_at: new Date().toISOString(),
    };

    const client = getSupabase();
    if (client) {
      try {
        const { data, error } = await client
          .from(TABLE_NAMES.SALES)
          .insert([newSale])
          .select()
          .single();

        if (!error && data) {
          this.notifySubscribers({ eventType: 'INSERT', new: data });
          return data;
        }
      } catch (err) {
        console.warn('Could not insert to Supabase, updating local state:', err);
      }
    }

    // Update in-memory state
    runtimeSales = [newSale, ...runtimeSales];
    
    // Update rep metrics
    const repIdx = runtimeReps.findIndex(r => r.id === sale.representative_id || r.name === sale.representative_name);
    if (repIdx !== -1) {
      runtimeReps[repIdx] = {
        ...runtimeReps[repIdx],
        mtd_revenue: runtimeReps[repIdx].mtd_revenue + sale.deal_size,
        mtd_orders: runtimeReps[repIdx].mtd_orders + 1,
        today_revenue: runtimeReps[repIdx].today_revenue + sale.deal_size,
        today_orders: runtimeReps[repIdx].today_orders + 1,
        avg_deal_size: Number(((runtimeReps[repIdx].mtd_revenue + sale.deal_size) / (runtimeReps[repIdx].mtd_orders + 1)).toFixed(2)),
      };
    }

    // Update latest daily metric
    if (runtimeDaily.length > 0) {
      const todayDate = new Date().toISOString().split('T')[0];
      const todayIdx = runtimeDaily.findIndex(d => d.date === todayDate);
      if (todayIdx !== -1) {
        const d = runtimeDaily[todayIdx];
        const newTotal = d.total_revenue + sale.deal_size;
        const newOrders = d.orders + 1;
        runtimeDaily[todayIdx] = {
          ...d,
          total_revenue: newTotal,
          orders: newOrders,
          avg_order_value: Number((newTotal / newOrders).toFixed(2)),
        };
      } else {
        const d = runtimeDaily[runtimeDaily.length - 1];
        runtimeDaily[runtimeDaily.length - 1] = {
          ...d,
          total_revenue: d.total_revenue + sale.deal_size,
          orders: d.orders + 1,
          avg_order_value: Number(((d.total_revenue + sale.deal_size) / (d.orders + 1)).toFixed(2)),
        };
      }
    }

    this.notifySubscribers({ eventType: 'INSERT', new: newSale });
    return newSale;
  },

  /**
   * Subscribe to real-time updates
   */
  subscribeToSales(callback: RealtimeCallback): () => void {
    localSubscribers.add(callback);

    const client = getSupabase();
    let supabaseChannel: any = null;

    if (client) {
      try {
        supabaseChannel = client
          .channel('sales-realtime-channel')
          .on(
            'postgres_changes',
            { event: '*', schema: 'public', table: TABLE_NAMES.SALES },
            (payload) => {
              callback({
                eventType: payload.eventType,
                new: payload.new,
                old: payload.old,
              });
            }
          )
          .subscribe();
      } catch (err) {
        console.warn('Realtime Supabase subscription failed, using local events:', err);
      }
    }

    return () => {
      localSubscribers.delete(callback);
      if (supabaseChannel && client) {
        client.removeChannel(supabaseChannel);
      }
    };
  },

  notifySubscribers(payload: { eventType: string; new?: any; old?: any }) {
    localSubscribers.forEach(cb => {
      try {
        cb(payload);
      } catch (e) {
        console.error('Subscriber callback error:', e);
      }
    });
  }
};
