import React, { useState } from 'react';
import { useDashboard } from '../context/DashboardContext';
import { 
  Receipt, 
  Search, 
  Download, 
  Plus, 
  Sparkles, 
  Building2, 
  Tag, 
  MapPin, 
  CheckCircle2,
  Calendar
} from 'lucide-react';
import { formatCurrency, formatDate, downloadCsv } from '../utils/formatters';

export const TransactionsPage: React.FC = () => {
  const { 
    recentSales, 
    setIsNewSaleModalOpen, 
    simulateLiveSale,
    addToast 
  } = useDashboard();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const filteredSales = recentSales.filter(sale => {
    const matchesSearch = 
      sale.customer_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sale.representative_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sale.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      sale.product_category.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesCat = selectedCategory === 'all' || sale.product_category === selectedCategory;

    return matchesSearch && matchesCat;
  });

  const handleExportCsv = () => {
    const headers = ['Order ID', 'Date', 'Representative', 'Customer', 'Product Category', 'Deal Size ($)', 'Region', 'Status'];
    const rows = filteredSales.map(s => [
      s.id,
      s.created_at,
      s.representative_name,
      s.customer_name,
      s.product_category,
      s.deal_size.toFixed(2),
      s.region,
      s.status,
    ]);

    const csv = [
      headers.join(','),
      ...rows.map(r => r.map(c => `"${c}"`).join(',')),
    ].join('\n');

    downloadCsv(`sales_transactions_${new Date().toISOString().split('T')[0]}.csv`, csv);
    addToast('success', 'Export Complete', 'Transactions ledger CSV exported.');
  };

  const categories = Array.from(new Set(recentSales.map(s => s.product_category)));

  return (
    <div className="w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6 pb-4 border-b border-[#1C2333]">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
            <Receipt className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-white tracking-tight">
              Live Sales Transactions Ledger
            </h1>
            <p className="text-xs text-slate-400">
              Granular closed contracts, line-item valuations, and order history
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => simulateLiveSale()}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#090C13] border border-[#1C2333] text-cyan-300 text-xs font-semibold hover:bg-[#161D2B] transition-all"
          >
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>Simulate Sale</span>
          </button>

          <button
            onClick={() => setIsNewSaleModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white text-xs font-bold transition-all shadow-md shadow-cyan-500/20"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Log Sale</span>
          </button>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="rounded-2xl border border-[#1C2333] bg-[#0F131D] bento-sheen p-5 mb-6 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-4">
          
          <div className="flex items-center flex-wrap gap-2.5 flex-1">
            {/* Search */}
            <div className="relative flex-1 min-w-[200px] max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search by customer, rep, ID, category..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#090C13] border border-[#1C2333] text-xs text-slate-200 placeholder-slate-500 focus:border-cyan-500 focus:outline-none"
              />
            </div>

            {/* Category Dropdown */}
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="px-3 py-2 rounded-xl bg-[#090C13] border border-[#1C2333] text-xs text-slate-200 focus:border-cyan-500 focus:outline-none cursor-pointer"
            >
              <option value="all">All Product Categories</option>
              {categories.map(cat => (
                <option key={cat} value={cat}>{cat}</option>
              ))}
            </select>
          </div>

          <button
            onClick={handleExportCsv}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#090C13] hover:bg-[#161D2B] text-slate-200 border border-[#1C2333] text-xs font-semibold transition-all self-start md:self-auto"
          >
            <Download className="w-3.5 h-3.5 text-slate-400" />
            <span>Export Transactions</span>
          </button>
        </div>

        {/* Transactions Table */}
        <div className="overflow-x-auto rounded-xl border border-[#1C2333] bg-[#090C13]">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#1C2333] bg-[#121622] text-slate-400 font-semibold tracking-wider uppercase text-[11px]">
                <th className="py-3.5 px-4">Order ID</th>
                <th className="py-3.5 px-4">Date</th>
                <th className="py-3.5 px-4">Customer Account</th>
                <th className="py-3.5 px-4">Representative</th>
                <th className="py-3.5 px-4">Product Category</th>
                <th className="py-3.5 px-4 text-right">Deal Size</th>
                <th className="py-3.5 px-4 text-center">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-800/60 font-medium">
              {filteredSales.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500">
                    No transactions found matching your criteria.
                  </td>
                </tr>
              ) : (
                filteredSales.map((sale) => (
                  <tr key={sale.id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="py-3.5 px-4 font-mono-nums font-bold text-cyan-400">
                      {sale.id}
                    </td>

                    <td className="py-3.5 px-4 text-slate-400 whitespace-nowrap">
                      {formatDate(sale.created_at)}
                    </td>

                    <td className="py-3.5 px-4 text-white font-bold whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <Building2 className="w-3.5 h-3.5 text-slate-500" />
                        <span>{sale.customer_name}</span>
                      </div>
                    </td>

                    <td className="py-3.5 px-4 text-slate-300 whitespace-nowrap">
                      {sale.representative_name}
                    </td>

                    <td className="py-3.5 px-4 text-slate-400 whitespace-nowrap">
                      <span className="px-2 py-0.5 rounded-md bg-slate-900 border border-slate-800 text-[11px]">
                        {sale.product_category}
                      </span>
                    </td>

                    <td className="py-3.5 px-4 text-right font-mono-nums font-extrabold text-emerald-400 whitespace-nowrap">
                      {formatCurrency(sale.deal_size)}
                    </td>

                    <td className="py-3.5 px-4 text-center">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-950/60 text-emerald-400 border border-emerald-800/40 uppercase">
                        <CheckCircle2 className="w-3 h-3" />
                        {sale.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
