'use client';

import { motion } from 'framer-motion';
import { Team } from '@/types';
import { teams } from '@/data/teams';
import { formatCurrency, formatNumber } from '@/lib/format';

interface TeamSelectorProps {
  onSelect: (team: Team) => void;
  onBack: () => void;
}

export default function TeamSelector({ onSelect, onBack }: TeamSelectorProps) {
  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <div className="px-6 py-6">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors text-sm cursor-pointer"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back
        </button>
      </div>

      <div className="flex-1 flex flex-col items-center px-6 pb-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12"
        >
          <h2 className="text-3xl sm:text-4xl font-bold mb-3">Choose Your Team</h2>
          <p className="text-zinc-400 text-lg">Select a scenario to begin your simulation</p>
        </motion.div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl w-full">
          {teams.map((team, i) => (
            <motion.button
              key={team.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              onClick={() => onSelect(team)}
              className="group relative bg-zinc-900 border border-zinc-800 rounded-2xl p-6 text-left hover:border-indigo-500/50 hover:bg-zinc-800/50 transition-all duration-300 cursor-pointer"
            >
              <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-indigo-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />

              <div className="relative">
                {/* Top row */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{team.logo}</span>
                    <div>
                      <h3 className="text-lg font-semibold text-white">{team.name}</h3>
                      <p className="text-sm text-zinc-400">{team.league} &middot; {team.sport}</p>
                    </div>
                  </div>
                  <svg className="w-5 h-5 text-zinc-600 group-hover:text-indigo-400 transition-colors" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>

                {/* Description */}
                <p className="text-sm text-zinc-500 mb-5 leading-relaxed">{team.description}</p>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-3">
                  <div className="bg-zinc-800/50 rounded-lg px-3 py-2">
                    <div className="text-xs text-zinc-500 mb-0.5">Fans</div>
                    <div className="text-sm font-semibold">{formatNumber(team.fanBase)}</div>
                  </div>
                  <div className="bg-zinc-800/50 rounded-lg px-3 py-2">
                    <div className="text-xs text-zinc-500 mb-0.5">Revenue</div>
                    <div className="text-sm font-semibold">
                      {formatCurrency(Object.values(team.revenue).reduce((a, b) => a + b, 0))}
                    </div>
                  </div>
                  <div className="bg-zinc-800/50 rounded-lg px-3 py-2">
                    <div className="text-xs text-zinc-500 mb-0.5">Engagement</div>
                    <div className="text-sm font-semibold">{team.engagement.digitalEngagementRate}%</div>
                  </div>
                </div>
              </div>
            </motion.button>
          ))}
        </div>
      </div>
    </div>
  );
}
