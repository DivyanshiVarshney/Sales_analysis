import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { DashboardProvider, useDashboard } from './context/DashboardContext';
import { Navbar } from './components/layout/Navbar';
import { ToastContainer } from './components/common/Toast';
import { SupabaseConfigModal } from './components/modals/SupabaseConfigModal';
import { NewSaleModal } from './components/modals/NewSaleModal';

// Pages
import { DashboardPage } from './pages/DashboardPage';
import { LeaderboardPage } from './pages/LeaderboardPage';
import { AnalyticsPage } from './pages/AnalyticsPage';
import { TransactionsPage } from './pages/TransactionsPage';
import { SupabaseSetupPage } from './pages/SupabaseSetupPage';

const AppContent: React.FC = () => {
  const { isDarkMode } = useDashboard();

  return (
    <div className={`min-h-screen ${isDarkMode ? 'bg-[#0B0E14] text-slate-100 dark' : 'bg-slate-50 text-slate-900'} font-sans antialiased selection:bg-cyan-500 selection:text-slate-950 transition-colors duration-300`}>
      {/* Background Decorative Subtle Ambient Bento Grid Sheen */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute -top-40 left-1/4 w-[600px] h-[600px] bg-cyan-500/5 rounded-full blur-[140px]" />
        <div className="absolute top-1/3 -right-40 w-[500px] h-[500px] bg-blue-600/5 rounded-full blur-[140px]" />
        <div className="absolute -bottom-40 left-1/3 w-[600px] h-[600px] bg-indigo-600/5 rounded-full blur-[140px]" />
      </div>

      {/* Main App Container */}
      <div className="relative z-10 flex flex-col min-h-screen">
        {/* Navigation Bar */}
        <Navbar />

        {/* Dynamic Page Views */}
        <main className="flex-1 max-w-[1720px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <Routes>
            <Route path="/" element={<DashboardPage />} />
            <Route path="/leaderboard" element={<LeaderboardPage />} />
            <Route path="/analytics" element={<AnalyticsPage />} />
            <Route path="/transactions" element={<TransactionsPage />} />
            <Route path="/supabase-setup" element={<SupabaseSetupPage />} />
            <Route path="*" element={<DashboardPage />} />
          </Routes>
        </main>

        {/* Global Modals & Toast Manager */}
        <SupabaseConfigModal />
        <NewSaleModal />
        <ToastContainer />

        {/* Minimal Footer */}
        <footer className="border-t border-[#1C2333] py-6 text-center text-xs text-slate-500 bg-[#090C13]/60">
          <div className="max-w-[1720px] mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-2">
            <span className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-cyan-400"></span>
              Enterprise Sales Intelligence • Bento Grid Modular Performance Engine
            </span>
            <span className="font-mono-nums text-[11px] text-slate-400">
              Q2 2026 Active Cycle • Supabase Realtime Connected
            </span>
          </div>
        </footer>
      </div>
    </div>
  );
};

export function App() {
  return (
    <BrowserRouter>
      <DashboardProvider>
        <AppContent />
      </DashboardProvider>
    </BrowserRouter>
  );
}

export default App;
