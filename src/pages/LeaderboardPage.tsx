import React from 'react';
import { LeaderboardSection } from '../components/leaderboard/LeaderboardSection';
import { MultiMetricRadar } from '../components/charts/MultiMetricRadar';
import { RevenueShareChart } from '../components/charts/RevenueShareChart';
import { RepresentativeRankings } from '../components/tables/RepresentativeRankings';
import { Users, Trophy } from 'lucide-react';

export const LeaderboardPage: React.FC = () => {
  return (
    <div className="w-full">
      <div className="flex items-center gap-3 mb-6 pb-4 border-b border-[#1C2333]">
        <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400">
          <Trophy className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">
            Sales Leaderboards & Quota Attainment
          </h1>
          <p className="text-xs text-slate-400">
            Real-time individual performance rankings, deal pipeline velocity, and multi-dimensional analysis
          </p>
        </div>
      </div>

      <LeaderboardSection />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <MultiMetricRadar />
        <RevenueShareChart />
      </div>

      <RepresentativeRankings />
    </div>
  );
};
