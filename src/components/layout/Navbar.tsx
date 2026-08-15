import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { useDashboard } from '../../context/DashboardContext';
import { 
  Zap, 
  Search, 
  RotateCw, 
  Sun, 
  Moon, 
  Calendar, 
  ChevronDown, 
  Clock, 
  Database,
  LayoutDashboard,
  Trophy,
  BarChart3,
  Receipt,
  X
} from 'lucide-react';
import { DateRangePreset } from '../../types';

export const Navbar: React.FC = () => {
  const { 
    isDarkMode, 
    toggleDarkMode, 
    filters, 
    setDateRange, 
    setSearchQuery, 
    refreshData, 
    isSyncing,
    connectionStatus,
    setIsConfigModalOpen,
  } = useDashboard();

  const [time, setTime] = useState<string>('');
  const [isDateMenuOpen, setIsDateMenuOpen] = useState(false);
  const [localSearch, setLocalSearch] = useState(filters.searchQuery);
  const [isMobileSearchOpen, setIsMobileSearchOpen] = useState(false);

  // Live time ticker
  useEffect(() => {
    const update = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit', 
        second: '2-digit',
        hour12: true 
      }));
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchQuery(localSearch);
  };

  const datePresets: { key: DateRangePreset; label: string }[] = [
    { key: 'today', label: 'Today (May 15)' },
    { key: 'yesterday', label: 'Yesterday (May 14)' },
    { key: '7d', label: 'Last 7 Days' },
    { key: '30d', label: 'Last 30 Days' },
    { key: 'this_month', label: 'This Month (May 2026)' },
    { key: 'prev_month', label: 'Previous Month (Apr 2026)' },
  ];

  const currentPresetLabel = datePresets.find(p => p.key === filters.dateRange)?.label || 'Custom Range';

  const navLinks = [
    { to: '/', label: 'Overview', icon: LayoutDashboard },
    { to: '/leaderboard', label: 'Leaderboard', icon: Trophy },
    { to: '/analytics', label: 'Analytics', icon: BarChart3 },
    { to: '/transactions', label: 'Transactions', icon: Receipt },
    { to: '/supabase-setup', label: 'Database', icon: Database },
  ];

  return (
    <nav className="sticky top-0 z-40 w-full bg-[#0B0E14]/95 dark:bg-[#0B0E14]/95 backdrop-blur-xl border-b border-[#1C2333] transition-colors">
      <div className="max-w-[1720px] mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Top Navbar Row */}
        <div className="flex items-center justify-between h-16 gap-3">
          
          {/* LEFT: Logo & Brand */}
          <div className="flex items-center gap-3 shrink-0">
            <NavLink to="/" className="flex items-center gap-3 group">
              <div className="relative flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-br from-cyan-500 to-blue-600 shadow-md shadow-cyan-500/20 text-white font-bold group-hover:scale-105 transition-transform">
                <Zap className="w-5 h-5 fill-white text-white" />
                <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-cyan-400"></span>
                </span>
              </div>
              
              <div className="flex flex-col">
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-base tracking-tight text-white flex items-center gap-1.5">
                    Divyanshi <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-400 font-bold">Sales Intelligence</span>
                  </span>
                  <span className="px-1.5 py-0.5 text-[9px] font-bold tracking-wider rounded-md bg-cyan-950/80 text-cyan-400 border border-cyan-700/50 uppercase">
                    BENTO
                  </span>
                </div>
                <span className="text-[11px] text-slate-400 hidden sm:inline">Enterprise Analytics Engine</span>
              </div>
            </NavLink>
          </div>

          {/* MIDDLE: Bento Navigation Pills (Desktop) */}
          <div className="hidden xl:flex items-center gap-1 p-1 rounded-xl bg-[#090C13] border border-[#1C2333]">
            {navLinks.map((link) => {
              const Icon = link.icon;
              return (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={({ isActive }) =>
                    `flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                      isActive
                        ? 'bg-[#161D2B] text-cyan-400 border border-cyan-500/40 shadow-sm'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-[#121622]'
                    }`
                  }
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{link.label}</span>
                </NavLink>
              );
            })}
          </div>

          {/* Search Bar (Desktop) */}
          <div className="hidden md:flex items-center flex-1 max-w-xs mx-2">
            <form onSubmit={handleSearchSubmit} className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
              <input
                type="text"
                value={localSearch}
                onChange={(e) => {
                  setLocalSearch(e.target.value);
                  if (e.target.value === '') setSearchQuery('');
                }}
                placeholder="Search deals, reps, accounts..."
                className="w-full pl-8 pr-7 py-1.5 text-xs rounded-xl bg-[#090C13] border border-[#1C2333] focus:border-cyan-500 focus:outline-none focus:ring-1 focus:ring-cyan-500/40 text-slate-200 placeholder-slate-500 transition-all"
              />
              {localSearch && (
                <button
                  type="button"
                  onClick={() => {
                    setLocalSearch('');
                    setSearchQuery('');
                  }}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </form>
          </div>

          {/* RIGHT: Controls & Profile */}
          <div className="flex items-center gap-2 sm:gap-2.5">
            
            {/* Mobile Search Toggle */}
            <button
              onClick={() => setIsMobileSearchOpen(!isMobileSearchOpen)}
              className="md:hidden p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/60 border border-[#1C2333]"
            >
              <Search className="w-4 h-4" />
            </button>

            {/* Date Picker Dropdown */}
            <div className="relative">
              <button
                onClick={() => setIsDateMenuOpen(!isDateMenuOpen)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium text-slate-300 bg-[#0F131D] border border-[#1C2333] hover:border-cyan-500/40 hover:text-white transition-all shadow-sm"
              >
                <Calendar className="w-3.5 h-3.5 text-cyan-400" />
                <span className="hidden sm:inline">{currentPresetLabel}</span>
                <span className="sm:hidden">Date</span>
                <ChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${isDateMenuOpen ? 'rotate-180' : ''}`} />
              </button>

              {isDateMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-xl bg-[#0F131D] border border-[#1C2333] shadow-2xl p-1.5 z-50 animate-in fade-in zoom-in-95 duration-100">
                  <div className="px-2 py-1.5 text-[11px] font-semibold text-slate-400 uppercase tracking-wider border-b border-[#1C2333] mb-1">
                    Select Date Range
                  </div>
                  {datePresets.map((preset) => (
                    <button
                      key={preset.key}
                      onClick={() => {
                        setDateRange(preset.key);
                        setIsDateMenuOpen(false);
                      }}
                      className={`w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors flex items-center justify-between ${
                        filters.dateRange === preset.key
                          ? 'bg-cyan-500/10 text-cyan-400 font-semibold'
                          : 'text-slate-300 hover:bg-[#161D2B] hover:text-white'
                      }`}
                    >
                      {preset.label}
                      {filters.dateRange === preset.key && (
                        <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span>
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Refresh Button */}
            <button
              onClick={refreshData}
              disabled={isSyncing}
              title="Refresh sales data"
              className="p-2 rounded-xl text-slate-300 bg-[#0F131D] border border-[#1C2333] hover:border-cyan-500/50 hover:text-cyan-400 transition-all disabled:opacity-50"
            >
              <RotateCw className={`w-4 h-4 ${isSyncing ? 'animate-spin text-cyan-400' : ''}`} />
            </button>

            {/* Live Clock (Desktop) */}
            <div className="hidden 2xl:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#090C13] border border-[#1C2333] text-xs font-mono-nums text-slate-300">
              <Clock className="w-3.5 h-3.5 text-cyan-400" />
              <span>{time || '00:00:00 AM'}</span>
              <span className="text-[10px] text-slate-500 uppercase">UTC-7</span>
            </div>

            {/* Supabase Status Pill */}
            <button
              onClick={() => setIsConfigModalOpen(true)}
              className={`hidden sm:flex items-center gap-2 px-2.5 py-1.5 rounded-xl border text-xs font-medium transition-all ${
                connectionStatus === 'connected'
                  ? 'bg-emerald-950/40 border-emerald-800/60 text-emerald-300 hover:border-emerald-700'
                  : 'bg-amber-950/40 border-amber-800/60 text-amber-300 hover:border-amber-700'
              }`}
              title="Click to configure Supabase connection & schema"
            >
              <Database className="w-3.5 h-3.5" />
              <span className="flex h-2 w-2 relative">
                <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                  connectionStatus === 'connected' ? 'bg-emerald-400' : 'bg-amber-400'
                }`}></span>
                <span className={`relative inline-flex rounded-full h-2 w-2 ${
                  connectionStatus === 'connected' ? 'bg-emerald-500' : 'bg-amber-500'
                }`}></span>
              </span>
              <span className="text-[11px] font-medium hidden md:inline">
                {connectionStatus === 'connected' ? 'Supabase Live' : 'Fallback Dataset'}
              </span>
            </button>

            {/* Dark / Light Toggle */}
            <button
              onClick={toggleDarkMode}
              title={`Switch to ${isDarkMode ? 'light' : 'dark'} mode`}
              className="p-2 rounded-xl text-slate-300 bg-[#0F131D] border border-[#1C2333] hover:text-white transition-colors"
            >
              {isDarkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-indigo-400" />}
            </button>

            {/* User Profile Pill */}
            <div className="flex items-center gap-2.5 pl-2 sm:pl-3 sm:border-l border-[#1C2333]">
              <div className="relative">
                <img
                  src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80"
                  alt="Alex Morgan"
                  className="w-8 h-8 rounded-full ring-2 ring-cyan-500/40 object-cover"
                />
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-emerald-500 border-2 border-[#0B0E14]"></span>
              </div>
              <div className="hidden lg:flex flex-col text-left">
                <span className="text-xs font-bold text-white tracking-tight leading-tight">Alex Morgan</span>
                <span className="text-[10px] text-slate-400 leading-tight">Sales Ops Lead</span>
              </div>
            </div>

          </div>
        </div>

        {/* Mobile / Tablet Nav Row */}
        <div className="xl:hidden flex items-center justify-start gap-1 py-2 border-t border-[#1C2333]/80 overflow-x-auto scrollbar-none">
          {navLinks.map((link) => {
            const Icon = link.icon;
            return (
              <NavLink
                key={link.to}
                to={link.to}
                className={({ isActive }) =>
                  `flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                    isActive
                      ? 'bg-[#161D2B] text-cyan-400 border border-cyan-500/40 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-[#0F131D]'
                  }`
                }
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{link.label}</span>
              </NavLink>
            );
          })}
        </div>

        {/* Mobile Search Input Drawer */}
        {isMobileSearchOpen && (
          <div className="md:hidden pb-3 pt-1 border-t border-[#1C2333]">
            <form onSubmit={handleSearchSubmit} className="relative w-full">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={localSearch}
                onChange={(e) => {
                  setLocalSearch(e.target.value);
                  if (e.target.value === '') setSearchQuery('');
                }}
                placeholder="Search rep, date, customer, deal..."
                className="w-full pl-9 pr-8 py-2 text-xs rounded-xl bg-[#090C13] border border-[#1C2333] text-slate-200 placeholder-slate-400 focus:outline-none focus:border-cyan-500"
              />
            </form>
          </div>
        )}
      </div>
    </nav>
  );
};

