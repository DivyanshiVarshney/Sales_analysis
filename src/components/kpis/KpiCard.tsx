import React from 'react';
import { motion } from 'motion/react';
import { LucideIcon } from 'lucide-react';

interface KpiCardProps {
  id: string;
  title: string;
  value: string;
  subtitle?: string;
  icon: LucideIcon;
  badge?: {
    text: string;
    type: 'positive' | 'neutral' | 'accent' | 'warning';
  };
  trend?: {
    value: string;
    label: string;
    isPositive?: boolean;
  };
  accentColor?: 'cyan' | 'blue' | 'emerald' | 'amber' | 'indigo' | 'purple';
}

export const KpiCard: React.FC<KpiCardProps> = ({
  id,
  title,
  value,
  subtitle,
  icon: Icon,
  badge,
  trend,
  accentColor = 'cyan',
}) => {
  const accentGlow = {
    cyan: 'hover:border-cyan-500/50 hover:shadow-[0_4px_25px_-5px_rgba(6,182,212,0.2)] group-hover:text-cyan-400',
    blue: 'hover:border-blue-500/50 hover:shadow-[0_4px_25px_-5px_rgba(59,130,246,0.2)] group-hover:text-blue-400',
    emerald: 'hover:border-emerald-500/50 hover:shadow-[0_4px_25px_-5px_rgba(16,185,129,0.2)] group-hover:text-emerald-400',
    amber: 'hover:border-amber-500/50 hover:shadow-[0_4px_25px_-5px_rgba(245,158,11,0.2)] group-hover:text-amber-400',
    indigo: 'hover:border-indigo-500/50 hover:shadow-[0_4px_25px_-5px_rgba(99,102,241,0.2)] group-hover:text-indigo-400',
    purple: 'hover:border-purple-500/50 hover:shadow-[0_4px_25px_-5px_rgba(168,85,247,0.2)] group-hover:text-purple-400',
  }[accentColor];

  const iconBg = {
    cyan: 'bg-cyan-500/10 border-cyan-500/30 text-cyan-400',
    blue: 'bg-blue-500/10 border-blue-500/30 text-blue-400',
    emerald: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400',
    amber: 'bg-amber-500/10 border-amber-500/30 text-amber-400',
    indigo: 'bg-indigo-500/10 border-indigo-500/30 text-indigo-400',
    purple: 'bg-purple-500/10 border-purple-500/30 text-purple-400',
  }[accentColor];

  return (
    <motion.div
      id={id}
      whileHover={{ y: -3, transition: { duration: 0.2 } }}
      className={`group relative rounded-2xl p-5 border border-[#1C2333] bg-[#0F131D] bento-sheen shadow-lg transition-all duration-300 ${accentGlow}`}
    >
      {/* Top row: Label & Icon */}
      <div className="flex items-center justify-between gap-2 mb-3">
        <span className="text-[11px] font-bold tracking-wider text-slate-400 uppercase">
          {title}
        </span>
        <div className={`p-2 rounded-xl border transition-transform duration-300 group-hover:scale-110 ${iconBg}`}>
          <Icon className="w-4 h-4" />
        </div>
      </div>

      {/* Main Metric Value */}
      <div className="flex items-baseline gap-2 mb-2">
        <h3 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white font-mono-nums">
          {value}
        </h3>
      </div>

      {/* Subtitle & Badges */}
      <div className="flex items-center justify-between flex-wrap gap-2 text-xs pt-1">
        {trend && (
          <div className="flex items-center gap-1.5 font-medium">
            <span
              className={`inline-flex items-center px-1.5 py-0.5 rounded text-[11px] font-bold ${
                trend.isPositive !== false
                  ? 'bg-emerald-950/60 text-emerald-400 border border-emerald-800/40'
                  : 'bg-rose-950/60 text-rose-400 border border-rose-800/40'
              }`}
            >
              {trend.value}
            </span>
            <span className="text-slate-400 text-[11px]">{trend.label}</span>
          </div>
        )}

        {badge && (
          <span
            className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
              badge.type === 'positive'
                ? 'bg-emerald-950/60 text-emerald-300 border-emerald-700/40'
                : badge.type === 'accent'
                ? 'bg-cyan-950/60 text-cyan-300 border-cyan-700/40'
                : badge.type === 'warning'
                ? 'bg-amber-950/60 text-amber-300 border-amber-700/40'
                : 'bg-[#161D2B] text-slate-300 border-[#1C2333]'
            }`}
          >
            {badge.text}
          </span>
        )}

        {subtitle && !trend && !badge && (
          <span className="text-slate-400 text-xs">{subtitle}</span>
        )}
      </div>

      {/* Subtle bottom gradient line */}
      <div className="absolute inset-x-4 bottom-0 h-[1px] bg-gradient-to-r from-transparent via-cyan-500/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
    </motion.div>
  );
};
