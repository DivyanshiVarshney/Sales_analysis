import React from 'react';

export const KpiCardSkeleton: React.FC = () => {
  return (
    <div className="rounded-2xl p-5 border border-slate-800/80 bg-slate-900/50 backdrop-blur-sm animate-pulse">
      <div className="flex justify-between items-center mb-3">
        <div className="h-3.5 bg-slate-800 rounded w-28"></div>
        <div className="w-8 h-8 rounded-lg bg-slate-800"></div>
      </div>
      <div className="h-8 bg-slate-800 rounded w-36 mb-3"></div>
      <div className="h-4 bg-slate-800/60 rounded w-24"></div>
    </div>
  );
};

export const ChartCardSkeleton: React.FC<{ height?: string }> = ({ height = 'h-80' }) => {
  return (
    <div className={`rounded-2xl p-6 border border-slate-800/80 bg-slate-900/50 backdrop-blur-sm animate-pulse ${height} flex flex-col justify-between`}>
      <div className="flex justify-between items-center mb-4">
        <div>
          <div className="h-5 bg-slate-800 rounded w-40 mb-2"></div>
          <div className="h-3 bg-slate-800/60 rounded w-56"></div>
        </div>
        <div className="h-8 bg-slate-800 rounded w-24"></div>
      </div>
      <div className="flex-1 bg-slate-800/30 rounded-xl flex items-end p-4 gap-2">
        <div className="w-1/12 bg-slate-800/60 h-1/3 rounded-t"></div>
        <div className="w-1/12 bg-slate-800/60 h-1/2 rounded-t"></div>
        <div className="w-1/12 bg-slate-800/60 h-2/3 rounded-t"></div>
        <div className="w-1/12 bg-slate-800/60 h-1/2 rounded-t"></div>
        <div className="w-1/12 bg-slate-800/60 h-4/5 rounded-t"></div>
        <div className="w-1/12 bg-slate-800/60 h-3/4 rounded-t"></div>
        <div className="w-1/12 bg-slate-800/60 h-full rounded-t"></div>
        <div className="w-1/12 bg-slate-800/60 h-4/5 rounded-t"></div>
        <div className="w-1/12 bg-slate-800/60 h-2/3 rounded-t"></div>
        <div className="w-1/12 bg-slate-800/60 h-3/4 rounded-t"></div>
        <div className="w-1/12 bg-slate-800/60 h-5/6 rounded-t"></div>
        <div className="w-1/12 bg-slate-800/60 h-full rounded-t"></div>
      </div>
    </div>
  );
};

export const TableSkeleton: React.FC<{ rows?: number }> = ({ rows = 5 }) => {
  return (
    <div className="rounded-2xl border border-slate-800/80 bg-slate-900/50 backdrop-blur-sm p-5 animate-pulse">
      <div className="flex justify-between items-center mb-6">
        <div>
          <div className="h-5 bg-slate-800 rounded w-48 mb-2"></div>
          <div className="h-3 bg-slate-800/60 rounded w-64"></div>
        </div>
        <div className="h-9 bg-slate-800 rounded w-32"></div>
      </div>
      <div className="space-y-3">
        {Array.from({ length: rows }).map((_, i) => (
          <div key={i} className="h-12 bg-slate-800/40 rounded-xl flex items-center px-4 justify-between">
            <div className="h-4 bg-slate-700/60 rounded w-24"></div>
            <div className="h-4 bg-slate-700/60 rounded w-16"></div>
            <div className="h-4 bg-slate-700/60 rounded w-28"></div>
            <div className="h-4 bg-slate-700/60 rounded w-20"></div>
            <div className="h-3 bg-slate-700/60 rounded w-36"></div>
          </div>
        ))}
      </div>
    </div>
  );
};
