import React, { useState } from 'react';
import { useDashboard } from '../../context/DashboardContext';
import { 
  Database, 
  X, 
  CheckCircle2, 
  AlertTriangle, 
  Copy, 
  Check, 
  Terminal, 
  Key, 
  Globe, 
  RotateCw,
  ExternalLink
} from 'lucide-react';
import { getSupabaseCredentials, testSupabaseConnection } from '../../lib/supabase';

const SUPABASE_SCHEMA_SQL = `-- ==========================================
-- SUPABASE SALES INTELLIGENCE SCHEMA MIGRATION
-- Run this SQL in your Supabase SQL Editor
-- ==========================================

-- 1. Enable UUID Extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Sales Representatives Table
CREATE TABLE IF NOT EXISTS representatives (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  avatar TEXT,
  role TEXT NOT NULL,
  team TEXT NOT NULL,
  mtd_revenue NUMERIC(12, 2) DEFAULT 0.00,
  mtd_orders INT DEFAULT 0,
  today_revenue NUMERIC(12, 2) DEFAULT 0.00,
  today_orders INT DEFAULT 0,
  avg_deal_size NUMERIC(12, 2) DEFAULT 0.00,
  revenue_share NUMERIC(5, 2) DEFAULT 0.00,
  conversion_rate NUMERIC(5, 2) DEFAULT 0.00,
  target_revenue NUMERIC(12, 2) DEFAULT 100000.00,
  status TEXT DEFAULT 'active'
);

-- 3. Sales / Transactions Table
CREATE TABLE IF NOT EXISTS sales (
  id TEXT PRIMARY KEY,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  representative_id TEXT REFERENCES representatives(id) ON DELETE SET NULL,
  representative_name TEXT NOT NULL,
  customer_name TEXT NOT NULL,
  deal_size NUMERIC(12, 2) NOT NULL,
  product_category TEXT NOT NULL,
  status TEXT DEFAULT 'completed',
  region TEXT DEFAULT 'North America'
);

-- 4. Daily Aggregated Metrics
CREATE TABLE IF NOT EXISTS daily_metrics (
  date DATE PRIMARY KEY,
  display_date TEXT,
  orders INT NOT NULL DEFAULT 0,
  total_revenue NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
  avg_order_value NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
  performance_percentage INT NOT NULL DEFAULT 100,
  growth_rate NUMERIC(5, 2)
);

-- 5. Monthly Aggregated Metrics
CREATE TABLE IF NOT EXISTS monthly_metrics (
  month TEXT NOT NULL,
  year INT NOT NULL,
  sales_volume INT NOT NULL,
  total_revenue NUMERIC(12, 2) NOT NULL,
  growth_pct NUMERIC(5, 2),
  target INT DEFAULT 500,
  PRIMARY KEY (month, year)
);

-- 6. Enable Realtime Publications
ALTER PUBLICATION supabase_realtime ADD TABLE sales;
ALTER PUBLICATION supabase_realtime ADD TABLE daily_metrics;

-- 7. Seed Initial Top Representatives
INSERT INTO representatives (id, name, email, avatar, role, team, mtd_revenue, mtd_orders, today_revenue, today_orders, avg_deal_size, revenue_share, conversion_rate, target_revenue)
VALUES
  ('rep-1', 'Sarah Jenkins', 'sarah.j@enterprise-sales.io', 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150', 'Senior Enterprise AE', 'North America Enterprise', 142850.00, 86, 14250.00, 6, 1661.05, 26.4, 34.8, 150000.00),
  ('rep-2', 'Marcus Vance', 'marcus.v@enterprise-sales.io', 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150', 'Strategic Accounts Lead', 'EMEA Enterprise', 118420.50, 72, 9800.00, 4, 1644.73, 21.9, 31.2, 130000.00),
  ('rep-3', 'Elena Rostova', 'elena.r@enterprise-sales.io', 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150', 'Global Expansion Dir', 'APAC & Emerging Markets', 96740.00, 64, 8450.00, 3, 1511.56, 17.9, 29.5, 110000.00)
ON CONFLICT (id) DO NOTHING;
`;

export const SupabaseConfigModal: React.FC = () => {
  const { 
    isConfigModalOpen, 
    setIsConfigModalOpen, 
    updateSupabaseCredentials,
    connectionStatus,
    statusMessage,
    addToast
  } = useDashboard();

  const [activeTab, setActiveTab] = useState<'config' | 'schema'>('config');
  const credentials = getSupabaseCredentials();

  const [url, setUrl] = useState(credentials.url || '');
  const [anonKey, setAnonKey] = useState(credentials.anonKey || '');
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);
  const [copied, setCopied] = useState(false);

  if (!isConfigModalOpen) return null;

  const handleSaveAndTest = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsTesting(true);
    setTestResult(null);

    const success = await updateSupabaseCredentials(url, anonKey);
    const test = await testSupabaseConnection();
    setTestResult(test);
    setIsTesting(false);
  };

  const handleCopySql = () => {
    navigator.clipboard.writeText(SUPABASE_SCHEMA_SQL);
    setCopied(true);
    addToast('success', 'SQL Copied', 'Schema migration script copied to clipboard.');
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl rounded-2xl bg-[#0F131D] border border-[#1C2333] bento-sheen shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between p-5 border-b border-[#1C2333] bg-[#090C13]">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
              <Database className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white tracking-tight">
                Supabase Integration & Database Schema
              </h3>
              <p className="text-xs text-slate-400">
                Connect your live project or copy the complete SQL schema
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsConfigModalOpen(false)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-[#161D2B]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selector */}
        <div className="flex border-b border-[#1C2333] bg-[#090C13] px-5 pt-2 gap-4">
          <button
            onClick={() => setActiveTab('config')}
            className={`pb-3 text-xs font-bold border-b-2 transition-all flex items-center gap-2 ${
              activeTab === 'config'
                ? 'border-cyan-500 text-cyan-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Globe className="w-3.5 h-3.5" />
            <span>Connection Settings</span>
          </button>

          <button
            onClick={() => setActiveTab('schema')}
            className={`pb-3 text-xs font-bold border-b-2 transition-all flex items-center gap-2 ${
              activeTab === 'schema'
                ? 'border-cyan-500 text-cyan-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            <Terminal className="w-3.5 h-3.5" />
            <span>SQL Schema Migration</span>
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 overflow-y-auto flex-1 space-y-4 text-xs">
          
          {activeTab === 'config' ? (
            <form onSubmit={handleSaveAndTest} className="space-y-4">
              
              {/* Current Status Pill */}
              <div className={`p-3 rounded-xl border flex items-center justify-between ${
                connectionStatus === 'connected'
                  ? 'bg-emerald-950/30 border-emerald-800/60 text-emerald-300'
                  : 'bg-amber-950/30 border-amber-800/60 text-amber-300'
              }`}>
                <div className="flex items-center gap-2">
                  {connectionStatus === 'connected' ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-amber-400" />
                  )}
                  <span className="font-semibold">{statusMessage}</span>
                </div>
                <span className="text-[10px] uppercase font-bold px-2 py-0.5 rounded bg-[#090C13]">
                  {connectionStatus === 'connected' ? 'LIVE' : 'DEMO MODE'}
                </span>
              </div>

              {/* URL Input */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Supabase Project URL (VITE_SUPABASE_URL)
                </label>
                <div className="relative">
                  <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type="url"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://your-project-id.supabase.co"
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#090C13] border border-[#1C2333] text-slate-100 placeholder-slate-600 focus:border-cyan-500 focus:outline-none"
                  />
                </div>
                <p className="text-[11px] text-slate-500 mt-1">
                  Found in your Supabase Dashboard under Project Settings &gt; API
                </p>
              </div>

              {/* Anon Key Input */}
              <div>
                <label className="block text-slate-300 font-semibold mb-1">
                  Supabase Anon Public API Key (VITE_SUPABASE_ANON_KEY)
                </label>
                <div className="relative">
                  <Key className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                  <input
                    type="password"
                    value={anonKey}
                    onChange={(e) => setAnonKey(e.target.value)}
                    placeholder="eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#090C13] border border-[#1C2333] text-slate-100 placeholder-slate-600 focus:border-cyan-500 focus:outline-none font-mono"
                  />
                </div>
              </div>

              {/* Test Result Feedback */}
              {testResult && (
                <div className={`p-3 rounded-xl border flex items-start gap-2.5 ${
                  testResult.success 
                    ? 'bg-emerald-950/40 border-emerald-700/60 text-emerald-200' 
                    : 'bg-rose-950/40 border-rose-700/60 text-rose-200'
                }`}>
                  {testResult.success ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                  )}
                  <div>
                    <span className="font-bold block">{testResult.success ? 'Connection Verified' : 'Connection Check Warning'}</span>
                    <span className="text-[11px] leading-tight">{testResult.message}</span>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#1C2333]">
                <button
                  type="button"
                  onClick={() => setIsConfigModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-[#161D2B] hover:bg-[#1C2333] text-slate-300 font-semibold border border-[#1C2333]"
                >
                  Close
                </button>

                <button
                  type="submit"
                  disabled={isTesting}
                  className="flex items-center gap-2 px-5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold transition-all shadow-lg shadow-cyan-500/20 disabled:opacity-50"
                >
                  <RotateCw className={`w-3.5 h-3.5 ${isTesting ? 'animate-spin' : ''}`} />
                  <span>{isTesting ? 'Connecting...' : 'Save & Connect'}</span>
                </button>
              </div>

            </form>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-slate-300">
                  Run this SQL in your Supabase project to automatically bootstrap the tables:
                </p>
                <button
                  onClick={handleCopySql}
                  className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-bold hover:bg-cyan-500/30 transition-all"
                >
                  {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copied ? 'Copied!' : 'Copy SQL'}</span>
                </button>
              </div>

              <div className="rounded-xl border border-[#1C2333] bg-[#090C13] p-3 font-mono text-[11px] text-slate-300 overflow-x-auto max-h-72 leading-relaxed">
                <pre>{SUPABASE_SCHEMA_SQL}</pre>
              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
};
