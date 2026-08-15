import React, { useState, useMemo } from 'react';
import { useDashboard } from '../../context/DashboardContext';
import { 
  ArrowUpDown, 
  ArrowUp, 
  ArrowDown, 
  Download, 
  Search, 
  ChevronLeft, 
  ChevronRight, 
  Calendar,
  Layers,
  DollarSign
} from 'lucide-react';
import { DailyMetric } from '../../types';
import { formatCurrency, exportDailyMetricsCsv } from '../../utils/formatters';
import { TableSkeleton } from '../common/SkeletonLoader';

type SortField = 'date' | 'orders' | 'total_revenue' | 'avg_order_value' | 'performance_percentage';
type SortOrder = 'asc' | 'desc';

export const DailyMetricsTable: React.FC = () => {
  const { dailyMetrics, isLoading } = useDashboard();

  const [sortField, setSortField] = useState<SortField>('date');
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc');
  const [searchFilter, setSearchFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(prev => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  // Filtered and sorted rows
  const processedData = useMemo(() => {
    let result = [...dailyMetrics];

    if (searchFilter.trim()) {
      const q = searchFilter.toLowerCase();
      result = result.filter(
        item =>
          item.displayDate?.toLowerCase().includes(q) ||
          item.date.includes(q) ||
          item.orders.toString().includes(q) ||
          item.total_revenue.toString().includes(q)
      );
    }

    result.sort((a, b) => {
      let valA = a[sortField];
      let valB = b[sortField];

      if (typeof valA === 'string') {
        return sortOrder === 'asc' 
          ? (valA as string).localeCompare(valB as string) 
          : (valB as string).localeCompare(valA as string);
      }

      return sortOrder === 'asc' 
        ? (Number(valA) - Number(valB)) 
        : (Number(valB) - Number(valA));
    });

    return result;
  }, [dailyMetrics, sortField, sortOrder, searchFilter]);

  // Pagination slice
  const totalPages = Math.ceil(processedData.length / pageSize) || 1;
  const paginatedData = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return processedData.slice(start, start + pageSize);
  }, [processedData, currentPage, pageSize]);

  if (isLoading) {
    return <TableSkeleton rows={7} />;
  }

  const renderSortIcon = (field: SortField) => {
    if (sortField !== field) {
      return <ArrowUpDown className="w-3.5 h-3.5 text-slate-500 opacity-40 group-hover:opacity-100" />;
    }
    return sortOrder === 'asc' ? (
      <ArrowUp className="w-3.5 h-3.5 text-cyan-400" />
    ) : (
      <ArrowDown className="w-3.5 h-3.5 text-cyan-400" />
    );
  };

  return (
    <section className="mb-8">
      <div className="rounded-2xl border border-[#1C2333] bg-[#0F131D] bento-sheen shadow-xl p-5 sm:p-6">
        
        {/* Header & Controls */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">
                Daily Metrics Breakdown
              </h3>
              <span className="px-2 py-0.5 text-[10px] font-bold rounded-md bg-cyan-950/60 text-cyan-400 border border-cyan-700/40 uppercase">
                {processedData.length} records
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Granular daily order count and revenue details
            </p>
          </div>

          <div className="flex items-center flex-wrap gap-2.5">
            {/* Search Filter */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
              <input
                type="text"
                placeholder="Filter by date or value..."
                value={searchFilter}
                onChange={(e) => {
                  setSearchFilter(e.target.value);
                  setCurrentPage(1);
                }}
                className="pl-8 pr-3 py-1.5 text-xs rounded-xl bg-[#090C13] border border-[#1C2333] text-slate-200 placeholder-slate-500 focus:border-cyan-500 focus:outline-none w-48 sm:w-56"
              />
            </div>

            {/* Page Size Selector */}
            <div className="flex items-center gap-1.5 text-xs text-slate-400 bg-[#090C13] px-2.5 py-1.5 rounded-xl border border-[#1C2333]">
              <span>Rows:</span>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="bg-transparent text-slate-200 font-semibold focus:outline-none cursor-pointer"
              >
                <option value={5} className="bg-[#0F131D]">5</option>
                <option value={10} className="bg-[#0F131D]">10</option>
                <option value={20} className="bg-[#0F131D]">20</option>
                <option value={50} className="bg-[#0F131D]">50</option>
              </select>
            </div>

            {/* Export CSV */}
            <button
              onClick={() => exportDailyMetricsCsv(processedData)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#090C13] hover:bg-[#161D2B] text-slate-200 border border-[#1C2333] text-xs font-semibold transition-all"
              title="Export filtered table as CSV"
            >
              <Download className="w-3.5 h-3.5 text-slate-400" />
              <span className="hidden sm:inline">Export</span>
            </button>
          </div>
        </div>

        {/* Responsive Table Container */}
        <div className="overflow-x-auto rounded-xl border border-[#1C2333] bg-[#090C13]">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-[#1C2333] bg-[#121622] text-slate-400 font-semibold tracking-wider uppercase text-[11px]">
                <th
                  onClick={() => handleSort('date')}
                  className="py-3.5 px-4 cursor-pointer hover:text-white transition-colors group select-none"
                >
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Date</span>
                    {renderSortIcon('date')}
                  </div>
                </th>

                <th
                  onClick={() => handleSort('orders')}
                  className="py-3.5 px-4 cursor-pointer hover:text-white transition-colors group select-none text-right"
                >
                  <div className="flex items-center justify-end gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-blue-400" />
                    <span>Orders</span>
                    {renderSortIcon('orders')}
                  </div>
                </th>

                <th
                  onClick={() => handleSort('total_revenue')}
                  className="py-3.5 px-4 cursor-pointer hover:text-white transition-colors group select-none text-right"
                >
                  <div className="flex items-center justify-end gap-1.5">
                    <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Total Revenue</span>
                    {renderSortIcon('total_revenue')}
                  </div>
                </th>

                <th
                  onClick={() => handleSort('avg_order_value')}
                  className="py-3.5 px-4 cursor-pointer hover:text-white transition-colors group select-none text-right"
                >
                  <div className="flex items-center justify-end gap-1.5">
                    <span>Avg Order Value</span>
                    {renderSortIcon('avg_order_value')}
                  </div>
                </th>

                <th
                  onClick={() => handleSort('performance_percentage')}
                  className="py-3.5 px-4 cursor-pointer hover:text-white transition-colors group select-none min-w-[180px]"
                >
                  <div className="flex items-center justify-between gap-1.5">
                    <span>Performance Target</span>
                    {renderSortIcon('performance_percentage')}
                  </div>
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-800/60 font-medium">
              {paginatedData.length === 0 ? (
                <tr>
                  <td colSpan={5} className="py-8 text-center text-slate-500">
                    No daily records found matching "{searchFilter}"
                  </td>
                </tr>
              ) : (
                paginatedData.map((row, idx) => {
                  const isPeakDay = row.total_revenue >= 38000;
                  return (
                    <tr
                      key={row.date || idx}
                      className={`hover:bg-slate-800/40 transition-colors ${
                        isPeakDay ? 'bg-cyan-950/20' : ''
                      }`}
                    >
                      {/* Date */}
                      <td className="py-3.5 px-4 text-slate-200 font-semibold whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <span>{row.displayDate || row.date}</span>
                          {isPeakDay && (
                            <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-500/10 text-amber-300 border border-amber-500/30">
                              PEAK
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Orders */}
                      <td className="py-3.5 px-4 text-right font-mono-nums text-slate-200">
                        <span className="inline-flex items-center px-2 py-0.5 rounded-md bg-slate-900 border border-slate-800 font-bold">
                          {row.orders}
                        </span>
                      </td>

                      {/* Total Revenue */}
                      <td className="py-3.5 px-4 text-right font-mono-nums font-bold text-white whitespace-nowrap">
                        <span className={isPeakDay ? 'text-cyan-300 font-extrabold' : 'text-slate-100'}>
                          {formatCurrency(row.total_revenue)}
                        </span>
                      </td>

                      {/* Avg Order Value */}
                      <td className="py-3.5 px-4 text-right font-mono-nums text-emerald-400 whitespace-nowrap">
                        {formatCurrency(row.avg_order_value)}
                      </td>

                      {/* Performance Progress Bar */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="flex-1 h-2 rounded-full bg-slate-800 overflow-hidden relative">
                            <div
                              className={`h-full rounded-full transition-all duration-500 ${
                                row.performance_percentage >= 95
                                  ? 'bg-gradient-to-r from-cyan-500 to-emerald-400'
                                  : row.performance_percentage >= 80
                                  ? 'bg-gradient-to-r from-blue-500 to-cyan-400'
                                  : 'bg-gradient-to-r from-slate-600 to-slate-400'
                              }`}
                              style={{ width: `${Math.min(row.performance_percentage, 100)}%` }}
                            />
                          </div>
                          <span className="text-[11px] font-mono-nums font-bold text-slate-300 w-9 text-right">
                            {row.performance_percentage}%
                          </span>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between gap-4 mt-4 pt-3 border-t border-slate-800/80 text-xs text-slate-400">
            <div>
              Showing <span className="text-white font-semibold font-mono-nums">{(currentPage - 1) * pageSize + 1}</span> to{' '}
              <span className="text-white font-semibold font-mono-nums">
                {Math.min(currentPage * pageSize, processedData.length)}
              </span>{' '}
              of <span className="text-white font-semibold font-mono-nums">{processedData.length}</span> daily entries
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                disabled={currentPage === 1}
                className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              {Array.from({ length: totalPages }).map((_, idx) => (
                <button
                  key={idx + 1}
                  onClick={() => setCurrentPage(idx + 1)}
                  className={`w-7 h-7 rounded-lg text-xs font-semibold transition-all ${
                    currentPage === idx + 1
                      ? 'bg-cyan-500 text-slate-950 font-bold'
                      : 'bg-slate-900 border border-slate-800 text-slate-300 hover:bg-slate-800'
                  }`}
                >
                  {idx + 1}
                </button>
              ))}

              <button
                onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                disabled={currentPage === totalPages}
                className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-300 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

      </div>
    </section>
  );
};
