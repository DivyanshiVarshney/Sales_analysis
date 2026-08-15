import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { 
  DailyMetric, 
  DashboardMetrics, 
  FilterState, 
  MonthlyMetric, 
  Representative, 
  Sale, 
  SupabaseConnectionStatus, 
  DateRangePreset 
} from '../types';
import { salesService } from '../services/salesService';
import { INITIAL_DASHBOARD_METRICS } from '../data/fallbackData';
import { 
  getSupabaseCredentials, 
  setCustomSupabaseCredentials as saveCustomCredentials,
  testSupabaseConnection 
} from '../lib/supabase';

interface ToastMessage {
  id: string;
  type: 'success' | 'info' | 'warning' | 'error';
  title: string;
  message: string;
}

interface DashboardContextType {
  // Theme
  isDarkMode: boolean;
  toggleDarkMode: () => void;

  // Connection
  connectionStatus: SupabaseConnectionStatus;
  statusMessage: string;
  isSyncing: boolean;
  lastUpdated: Date;
  retrySync: () => Promise<void>;
  updateSupabaseCredentials: (url: string, key: string) => Promise<boolean>;

  // Data
  metrics: DashboardMetrics;
  representatives: Representative[];
  dailyMetrics: DailyMetric[];
  monthlyMetrics: MonthlyMetric[];
  recentSales: Sale[];
  isLoading: boolean;

  // Filters
  filters: FilterState;
  setDateRange: (preset: DateRangePreset, customStart?: string, customEnd?: string) => void;
  setRepresentativeFilter: (repId: string) => void;
  setSearchQuery: (query: string) => void;
  resetFilters: () => void;

  // Actions
  refreshData: () => Promise<void>;
  addNewSale: (sale: Omit<Sale, 'id' | 'created_at'>) => Promise<Sale>;
  simulateLiveSale: () => Promise<Sale>;

  // Toasts
  toasts: ToastMessage[];
  addToast: (type: ToastMessage['type'], title: string, message: string) => void;
  removeToast: (id: string) => void;

  // Modals state
  isConfigModalOpen: boolean;
  setIsConfigModalOpen: (open: boolean) => void;
  isNewSaleModalOpen: boolean;
  setIsNewSaleModalOpen: (open: boolean) => void;
  isSchemaModalOpen: boolean;
  setIsSchemaModalOpen: (open: boolean) => void;
}

const DashboardContext = createContext<DashboardContextType | null>(null);

export const DashboardProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Theme setup with localStorage persistence
  const [isDarkMode, setIsDarkMode] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('theme_preference');
      if (saved) return saved === 'dark';
      return true; // Default dark
    }
    return true;
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isDarkMode) {
      root.classList.add('dark');
      localStorage.setItem('theme_preference', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('theme_preference', 'light');
    }
  }, [isDarkMode]);

  const toggleDarkMode = () => setIsDarkMode(prev => !prev);

  // Filters state
  const [filters, setFilters] = useState<FilterState>({
    dateRange: 'this_month',
    startDate: '2026-05-01',
    endDate: '2026-05-31',
    representativeId: 'all',
    searchQuery: '',
  });

  // Data states
  const [metrics, setMetrics] = useState<DashboardMetrics>(INITIAL_DASHBOARD_METRICS);
  const [representatives, setRepresentatives] = useState<Representative[]>([]);
  const [dailyMetrics, setDailyMetrics] = useState<DailyMetric[]>([]);
  const [monthlyMetrics, setMonthlyMetrics] = useState<MonthlyMetric[]>([]);
  const [recentSales, setRecentSales] = useState<Sale[]>([]);

  // Loading & sync status
  const [isLoading, setIsLoading] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<SupabaseConnectionStatus>('connecting');
  const [statusMessage, setStatusMessage] = useState<string>('Initializing sales intelligence connection...');
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date());

  // Modal triggers
  const [isConfigModalOpen, setIsConfigModalOpen] = useState(false);
  const [isNewSaleModalOpen, setIsNewSaleModalOpen] = useState(false);
  const [isSchemaModalOpen, setIsSchemaModalOpen] = useState(false);

  // Toast notifications
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const addToast = useCallback((type: ToastMessage['type'], title: string, message: string) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts(prev => [...prev.slice(-3), { id, type, title, message }]);
    setTimeout(() => {
      removeToast(id);
    }, 4500);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  // Fetch all dashboard data
  const fetchData = useCallback(async (showSyncIndicator = false) => {
    if (showSyncIndicator) setIsSyncing(true);
    try {
      // 1. Check connection status
      const conn = await salesService.checkConnection();
      setConnectionStatus(conn.status);
      setStatusMessage(conn.message);

      // 2. Fetch all collections in parallel
      const [repsData, dailyData, monthlyData, salesData, dashMetrics] = await Promise.all([
        salesService.getRepresentatives(filters),
        salesService.getDailyMetrics(filters),
        salesService.getMonthlyMetrics(),
        salesService.getSales(filters, 25),
        salesService.getDashboardMetrics(filters),
      ]);

      setRepresentatives(repsData);
      setDailyMetrics(dailyData);
      setMonthlyMetrics(monthlyData);
      setRecentSales(salesData);
      setMetrics(dashMetrics);
      setLastUpdated(new Date());
    } catch (err: any) {
      console.error('Error in fetchData:', err);
      setConnectionStatus('offline_fallback');
      setStatusMessage('Using fallback enterprise sales dataset');
    } finally {
      setIsLoading(false);
      setIsSyncing(false);
    }
  }, [filters]);

  // Initial load
  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Real-time updates subscription
  useEffect(() => {
    const unsubscribe = salesService.subscribeToSales((payload) => {
      addToast(
        'success',
        'Live Transaction Received',
        `New ${payload.new?.product_category || 'deal'} recorded for ${payload.new?.representative_name || 'rep'} ($${payload.new?.deal_size?.toLocaleString() || 0})`
      );
      fetchData(true);
    });

    return () => {
      unsubscribe();
    };
  }, [fetchData, addToast]);

  const refreshData = async () => {
    setIsSyncing(true);
    await fetchData(true);
    addToast('info', 'Dashboard Refreshed', 'Latest metrics and leaderboards synchronized.');
  };

  const retrySync = async () => {
    setIsSyncing(true);
    const test = await testSupabaseConnection();
    if (test.success) {
      addToast('success', 'Supabase Connected', test.message);
    } else {
      addToast('warning', 'Offline Mode Active', test.message);
    }
    await fetchData(true);
  };

  const updateSupabaseCredentials = async (url: string, key: string): Promise<boolean> => {
    saveCustomCredentials(url, key);
    const test = await testSupabaseConnection();
    if (test.success) {
      addToast('success', 'Supabase Connected', test.message);
      setConnectionStatus('connected');
      setStatusMessage('Connected to live Supabase database');
      await fetchData(true);
      return true;
    } else {
      addToast('warning', 'Connection Warning', test.message);
      await fetchData(true);
      return false;
    }
  };

  const setDateRange = (preset: DateRangePreset, customStart?: string, customEnd?: string) => {
    let start = '2026-05-01';
    let end = '2026-05-31';

    const todayStr = '2026-05-15';
    switch (preset) {
      case 'today':
        start = todayStr;
        end = todayStr;
        break;
      case 'yesterday':
        start = '2026-05-14';
        end = '2026-05-14';
        break;
      case '7d':
        start = '2026-05-08';
        end = todayStr;
        break;
      case '30d':
        start = '2026-04-15';
        end = todayStr;
        break;
      case 'this_month':
        start = '2026-05-01';
        end = '2026-05-31';
        break;
      case 'prev_month':
        start = '2026-04-01';
        end = '2026-04-30';
        break;
      case 'custom':
        if (customStart && customEnd) {
          start = customStart;
          end = customEnd;
        }
        break;
    }

    setFilters(prev => ({
      ...prev,
      dateRange: preset,
      startDate: start,
      endDate: end,
    }));
  };

  const setRepresentativeFilter = (repId: string) => {
    setFilters(prev => ({ ...prev, representativeId: repId }));
  };

  const setSearchQuery = (query: string) => {
    setFilters(prev => ({ ...prev, searchQuery: query }));
  };

  const resetFilters = () => {
    setFilters({
      dateRange: 'this_month',
      startDate: '2026-05-01',
      endDate: '2026-05-31',
      representativeId: 'all',
      searchQuery: '',
    });
  };

  const addNewSale = async (sale: Omit<Sale, 'id' | 'created_at'>): Promise<Sale> => {
    const created = await salesService.createSale(sale);
    await fetchData(true);
    addToast('success', 'Sale Logged', `Recorded $${sale.deal_size.toLocaleString()} deal for ${sale.customer_name}`);
    return created;
  };

  const simulateLiveSale = async (): Promise<Sale> => {
    const sampleCustomers = [
      'Vertex AI Systems',
      'Quantum FinTech Group',
      'Starlight Health',
      'AeroSpace Dynamics',
      'Solaris Energy Global',
      'Pulse Security Systems',
      'HyperScale Logistics',
    ];
    const sampleCategories = [
      'Enterprise Annual License',
      'Cloud Capacity Upgrade',
      'Custom SLA & Support',
      'AI Analytics Add-On',
      'Security Hardening Tier 3',
    ];
    const sampleRegions = ['North America', 'EMEA', 'APAC', 'Latin America'];

    const randomRep = representatives[Math.floor(Math.random() * representatives.length)] || {
      id: 'rep-1',
      name: 'Sarah Jenkins',
    };
    const randomCustomer = sampleCustomers[Math.floor(Math.random() * sampleCustomers.length)];
    const randomCategory = sampleCategories[Math.floor(Math.random() * sampleCategories.length)];
    const randomRegion = sampleRegions[Math.floor(Math.random() * sampleRegions.length)];
    const randomDeal = Math.floor(1500 + Math.random() * 8500);

    return addNewSale({
      representative_id: randomRep.id,
      representative_name: randomRep.name,
      customer_name: randomCustomer,
      deal_size: randomDeal,
      product_category: randomCategory,
      status: 'completed',
      region: randomRegion,
    });
  };

  return (
    <DashboardContext.Provider
      value={{
        isDarkMode,
        toggleDarkMode,
        connectionStatus,
        statusMessage,
        isSyncing,
        lastUpdated,
        retrySync,
        updateSupabaseCredentials,
        metrics,
        representatives,
        dailyMetrics,
        monthlyMetrics,
        recentSales,
        isLoading,
        filters,
        setDateRange,
        setRepresentativeFilter,
        setSearchQuery,
        resetFilters,
        refreshData,
        addNewSale,
        simulateLiveSale,
        toasts,
        addToast,
        removeToast,
        isConfigModalOpen,
        setIsConfigModalOpen,
        isNewSaleModalOpen,
        setIsNewSaleModalOpen,
        isSchemaModalOpen,
        setIsSchemaModalOpen,
      }}
    >
      {children}
    </DashboardContext.Provider>
  );
};

export const useDashboard = (): DashboardContextType => {
  const context = useContext(DashboardContext);
  if (!context) {
    throw new Error('useDashboard must be used within a DashboardProvider');
  }
  return context;
};
