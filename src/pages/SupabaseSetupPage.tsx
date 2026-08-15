import React, { useState } from 'react';
import { useDashboard } from '../context/DashboardContext';
import { 
  Database, 
  Terminal, 
  Key, 
  Globe, 
  CheckCircle2, 
  AlertTriangle, 
  Copy, 
  Check, 
  RotateCw,
  ExternalLink,
  ShieldCheck,
  Zap
} from 'lucide-react';
import { getSupabaseCredentials, testSupabaseConnection } from '../lib/supabase';

export const SupabaseSetupPage: React.FC = () => {
  const { 
    updateSupabaseCredentials, 
    connectionStatus, 
    statusMessage, 
    addToast 
  } = useDashboard();

  const credentials = getSupabaseCredentials();
  const [url, setUrl] = useState(credentials.url || '');
  const [anonKey, setAnonKey] = useState(credentials.anonKey || '');
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);
  const [copied, setCopied] = useState(false);

  const SQL_SCRIPT = `-- SUPABASE TABLE SCHEMA & SEED DATA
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

CREATE TABLE IF NOT EXISTS daily_metrics (
  date DATE PRIMARY KEY,
  display_date TEXT,
  orders INT NOT NULL DEFAULT 0,
  total_revenue NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
  avg_order_value NUMERIC(12, 2) NOT NULL DEFAULT 0.00,
  performance_percentage INT NOT NULL DEFAULT 100,
  growth_rate NUMERIC(5, 2)
);

CREATE TABLE IF NOT EXISTS monthly_metrics (
  month TEXT NOT NULL,
  year INT NOT NULL,
  sales_volume INT NOT NULL,
  total_revenue NUMERIC(12, 2) NOT NULL,
  growth_pct NUMERIC(5, 2),
  target INT DEFAULT 500,
  PRIMARY KEY (month, year)
);

ALTER PUBLICATION supabase_realtime ADD TABLE sales;`;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsTesting(true);
    await updateSupabaseCredentials(url, anonKey);
    const test = await testSupabaseConnection();
    setTestResult(test);
    setIsTesting(false);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(SQL_SCRIPT);
    setCopied(true);
    addToast('success', 'SQL Copied', 'Schema migration code copied to clipboard.');
    setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3 pb-4 border-b border-[#1C2333]">
        <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
          <Database className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">
            Supabase Cloud Database Integration
          </h1>
          <p className="text-xs text-slate-400">
            Configure real-time PostgreSQL database credentials and run schema migrations
          </p>
        </div>
      </div>

      {/* Grid: Credentials Form & Schema */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Credentials Form (5 cols) */}
        <div className="lg:col-span-5 rounded-2xl border border-[#1C2333] bg-[#0F131D] bento-sheen p-5 shadow-xl space-y-4">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Key className="w-4 h-4 text-cyan-400" />
            Connection Configuration
          </h3>

          <div className={`p-3 rounded-xl border text-xs flex items-center gap-2.5 ${
            connectionStatus === 'connected'
              ? 'bg-emerald-950/30 border-emerald-800 text-emerald-300'
              : 'bg-amber-950/30 border-amber-800 text-amber-300'
          }`}>
            {connectionStatus === 'connected' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            )}
            <span className="font-semibold">{statusMessage}</span>
          </div>

          <form onSubmit={handleSave} className="space-y-3.5 text-xs">
            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Supabase Project URL
              </label>
              <div className="relative">
                <Globe className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://xyzcompany.supabase.co"
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#090C13] border border-[#1C2333] text-slate-100 placeholder-slate-600 focus:border-cyan-500 focus:outline-none font-mono text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-slate-300 font-semibold mb-1">
                Supabase Anon Public API Key
              </label>
              <div className="relative">
                <ShieldCheck className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
                <input
                  type="password"
                  value={anonKey}
                  onChange={(e) => setAnonKey(e.target.value)}
                  placeholder="eyJhbGciOi..."
                  className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#090C13] border border-[#1C2333] text-slate-100 placeholder-slate-600 focus:border-cyan-500 focus:outline-none font-mono text-xs"
                />
              </div>
            </div>

            {testResult && (
              <div className={`p-3 rounded-xl border text-xs ${
                testResult.success ? 'bg-emerald-950/40 border-emerald-700 text-emerald-200' : 'bg-rose-950/40 border-rose-700 text-rose-200'
              }`}>
                {testResult.message}
              </div>
            )}

            <button
              type="submit"
              disabled={isTesting}
              className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs shadow-lg shadow-cyan-500/20 disabled:opacity-50 transition-all"
            >
              <RotateCw className={`w-3.5 h-3.5 ${isTesting ? 'animate-spin' : ''}`} />
              <span>{isTesting ? 'Verifying...' : 'Save & Verify Connection'}</span>
            </button>
          </form>
        </div>

        {/* Schema Migration (7 cols) */}
        <div className="lg:col-span-7 rounded-2xl border border-[#1C2333] bg-[#0F131D] bento-sheen p-5 shadow-xl space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Terminal className="w-4 h-4 text-cyan-400" />
              Ready-to-Run SQL Migration
            </h3>
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-bold hover:bg-cyan-500/30 text-xs transition-all"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Copied' : 'Copy Script'}</span>
            </button>
          </div>

          <p className="text-xs text-slate-400">
            Paste this snippet directly into your Supabase Dashboard &gt; SQL Editor to generate required tables with indices and realtime feeds:
          </p>

          <div className="rounded-xl border border-[#1C2333] bg-[#090C13] p-3 font-mono text-[11px] text-slate-300 overflow-x-auto max-h-80 leading-relaxed">
            <pre>{SQL_SCRIPT}</pre>
          </div>
        </div>

      </div>
    </div>
  );
};
