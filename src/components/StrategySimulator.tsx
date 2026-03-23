'use client';

import { motion } from 'framer-motion';
import { Team, Strategy } from '@/types';
import { formatCurrency } from '@/lib/format';

interface StrategySimulatorProps {
  team: Team;
  strategies: Strategy[];
  onUpdate: (strategies: Strategy[]) => void;
  onSimulate: () => void;
  onBack: () => void;
}

export default function StrategySimulator({
  team,
  strategies,
  onUpdate,
  onSimulate,
  onBack,
}: StrategySimulatorProps) {
  const toggleStrategy = (id: string) => {
    onUpdate(
      strategies.map((s) =>
        s.id === id ? { ...s, enabled: !s.enabled } : s
      )
    );
  };

  const updateIntensity = (id: string, intensity: number) => {
    onUpdate(
      strategies.map((s) =>
        s.id === id ? { ...s, intensity } : s
      )
    );
  };

  const activeCount = strategies.filter((s) => s.enabled).length;
  const totalCost = strategies
    .filter((s) => s.enabled)
    .reduce((sum, s) => sum + s.cost * (s.intensity / 100), 0);

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <div className="px-6 py-6 flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors text-sm cursor-pointer"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back
        </button>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 text-sm text-zinc-400">
            <span className="text-xl">{team.logo}</span>
            {team.name}
          </div>
          <div className="h-4 w-px bg-zinc-700" />
          <div className="text-sm">
            <span className="text-zinc-400">Est. Cost: </span>
            <span className={totalCost > 0 ? 'text-amber-400 font-medium' : 'text-zinc-500'}>
              {formatCurrency(totalCost * 1_000_000)}/yr
            </span>
          </div>
        </div>
      </div>

      <div className="flex-1 px-6 pb-12 max-w-5xl mx-auto w-full">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-10"
        >
          <h2 className="text-3xl font-bold mb-2">Strategy Simulator</h2>
          <p className="text-zinc-400">
            Toggle strategies and adjust intensity to see projected impact
          </p>
        </motion.div>

        {/* Strategy Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {strategies.map((strategy, i) => (
            <motion.div
              key={strategy.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
              className={`bg-zinc-900 border rounded-xl p-5 transition-all duration-300 ${
                strategy.enabled
                  ? 'border-indigo-500/50 shadow-lg shadow-indigo-500/5'
                  : 'border-zinc-800 opacity-70'
              }`}
            >
              {/* Toggle Row */}
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">{strategy.icon}</span>
                  <div>
                    <h3 className="font-semibold text-sm">{strategy.name}</h3>
                    <p className="text-xs text-zinc-500 mt-0.5">
                      Cost: {formatCurrency(strategy.cost * 1_000_000)}/yr at 100%
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => toggleStrategy(strategy.id)}
                  className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer ${
                    strategy.enabled ? 'bg-indigo-600' : 'bg-zinc-700'
                  }`}
                >
                  <div
                    className={`absolute top-0.5 w-5 h-5 rounded-full bg-white transition-transform ${
                      strategy.enabled ? 'translate-x-5.5' : 'translate-x-0.5'
                    }`}
                  />
                </button>
              </div>

              {/* Description */}
              <p className="text-xs text-zinc-400 mb-4 leading-relaxed">
                {strategy.description}
              </p>

              {/* Intensity Slider */}
              {strategy.enabled && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                >
                  <div className="flex justify-between mb-2">
                    <span className="text-xs text-zinc-500">Intensity</span>
                    <span className="text-xs text-indigo-400 font-medium">
                      {strategy.intensity}%
                    </span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={100}
                    value={strategy.intensity}
                    onChange={(e) =>
                      updateIntensity(strategy.id, Number(e.target.value))
                    }
                    className="w-full"
                  />
                  <div className="flex justify-between mt-1 text-[10px] text-zinc-600">
                    <span>Conservative</span>
                    <span>Moderate</span>
                    <span>Aggressive</span>
                  </div>

                  {/* Impact Preview */}
                  <div className="mt-3 flex flex-wrap gap-2">
                    {strategy.impacts.fanGrowthRate > 0 && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-green-500/10 text-green-400">
                        +{Math.round(strategy.impacts.fanGrowthRate * (strategy.intensity / 100))}% fans
                      </span>
                    )}
                    {strategy.impacts.engagementDelta > 5 && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-400">
                        +{Math.round(strategy.impacts.engagementDelta * (strategy.intensity / 100))} engagement
                      </span>
                    )}
                    {strategy.impacts.engagementDelta < -3 && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-red-500/10 text-red-400">
                        {Math.round(strategy.impacts.engagementDelta * (strategy.intensity / 100))} engagement
                      </span>
                    )}
                    {strategy.impacts.merchandiseMultiplier > 1.1 && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-500/10 text-purple-400">
                        +{Math.round((strategy.impacts.merchandiseMultiplier - 1) * (strategy.intensity / 100) * 100)}% merch
                      </span>
                    )}
                  </div>
                </motion.div>
              )}
            </motion.div>
          ))}
        </div>

        {/* Run Simulation Button */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4 }}
          className="flex flex-col items-center mt-10 gap-3"
        >
          <button
            onClick={onSimulate}
            disabled={activeCount === 0}
            className={`px-10 py-4 font-semibold rounded-xl text-lg transition-all cursor-pointer flex items-center gap-3 ${
              activeCount > 0
                ? 'bg-indigo-600 hover:bg-indigo-500 text-white hover:shadow-lg hover:shadow-indigo-500/25'
                : 'bg-zinc-800 text-zinc-500 cursor-not-allowed'
            }`}
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
            Run Simulation
          </button>
          {activeCount === 0 && (
            <p className="text-sm text-zinc-500">Enable at least one strategy to continue</p>
          )}
          {activeCount > 0 && (
            <p className="text-sm text-zinc-500">
              {activeCount} {activeCount === 1 ? 'strategy' : 'strategies'} active
            </p>
          )}
        </motion.div>
      </div>
    </div>
  );
}
