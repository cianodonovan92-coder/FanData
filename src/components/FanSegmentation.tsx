'use client';

import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { Team, FanSegmentation as FanSegType } from '@/types';
import { generatePersonas } from '@/data/personas';

interface FanSegmentationProps {
  team: Team;
  segmentation: FanSegType;
  onUpdate: (seg: FanSegType) => void;
  onNext: () => void;
  onBack: () => void;
}

const COLORS = ['#6366f1', '#8b5cf6', '#a78bfa', '#c084fc', '#e879f9'];

export default function FanSegmentation({
  team,
  segmentation,
  onUpdate,
  onNext,
  onBack,
}: FanSegmentationProps) {
  const personas = useMemo(() => generatePersonas(segmentation), [segmentation]);

  const updateField = <K extends keyof FanSegType>(key: K, value: FanSegType[K]) => {
    onUpdate({ ...segmentation, [key]: value });
  };

  const updateAge = (key: string, value: number) => {
    const newAge = { ...segmentation.ageDistribution, [key]: value };
    // Normalize
    const total = Object.values(newAge).reduce((a, b) => a + b, 0);
    if (total > 0) {
      const normalized = Object.fromEntries(
        Object.entries(newAge).map(([k, v]) => [k, Math.round((v / total) * 100)])
      );
      // Fix rounding
      const diff = 100 - Object.values(normalized).reduce((a, b) => a + b, 0);
      normalized[key] += diff;
      onUpdate({
        ...segmentation,
        ageDistribution: normalized as unknown as FanSegType['ageDistribution'],
      });
    }
  };

  const pieData = personas.map((p) => ({
    name: p.name,
    value: p.percentage,
  }));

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
        <div className="flex items-center gap-2 text-sm text-zinc-400">
          <span className="text-xl">{team.logo}</span>
          {team.name}
        </div>
      </div>

      <div className="flex-1 px-6 pb-12 max-w-6xl mx-auto w-full">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-10"
        >
          <h2 className="text-3xl font-bold mb-2">Fan Segmentation Engine</h2>
          <p className="text-zinc-400">Define your fanbase composition to generate targeted personas</p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Left: Controls */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
            className="space-y-6"
          >
            {/* Casual vs Hardcore */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
              <div className="flex justify-between mb-3">
                <label className="text-sm font-medium">Fan Intensity</label>
                <span className="text-sm text-indigo-400">{segmentation.casualVsHardcore}% Hardcore</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={segmentation.casualVsHardcore}
                onChange={(e) => updateField('casualVsHardcore', Number(e.target.value))}
                className="w-full"
              />
              <div className="flex justify-between mt-1 text-xs text-zinc-500">
                <span>Casual</span>
                <span>Hardcore</span>
              </div>
            </div>

            {/* Local vs International */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
              <div className="flex justify-between mb-3">
                <label className="text-sm font-medium">Geographic Split</label>
                <span className="text-sm text-indigo-400">{segmentation.localVsInternational}% International</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={segmentation.localVsInternational}
                onChange={(e) => updateField('localVsInternational', Number(e.target.value))}
                className="w-full"
              />
              <div className="flex justify-between mt-1 text-xs text-zinc-500">
                <span>Local</span>
                <span>International</span>
              </div>
            </div>

            {/* Spending Power */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
              <div className="flex justify-between mb-3">
                <label className="text-sm font-medium">Spending Power</label>
                <span className="text-sm text-indigo-400">{segmentation.spendingPower}%</span>
              </div>
              <input
                type="range"
                min={0}
                max={100}
                value={segmentation.spendingPower}
                onChange={(e) => updateField('spendingPower', Number(e.target.value))}
                className="w-full"
              />
              <div className="flex justify-between mt-1 text-xs text-zinc-500">
                <span>Budget</span>
                <span>Premium</span>
              </div>
            </div>

            {/* Age Distribution */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
              <label className="text-sm font-medium mb-4 block">Age Distribution</label>
              <div className="space-y-3">
                {[
                  { key: 'under18', label: 'Under 18' },
                  { key: 'age18to24', label: '18-24' },
                  { key: 'age25to34', label: '25-34' },
                  { key: 'age35to49', label: '35-49' },
                  { key: 'age50plus', label: '50+' },
                ].map(({ key, label }) => (
                  <div key={key} className="flex items-center gap-3">
                    <span className="text-xs text-zinc-400 w-14">{label}</span>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={(segmentation.ageDistribution as unknown as Record<string, number>)[key]}
                      onChange={(e) => updateAge(key, Number(e.target.value))}
                      className="flex-1"
                    />
                    <span className="text-xs text-zinc-400 w-8 text-right">
                      {(segmentation.ageDistribution as unknown as Record<string, number>)[key]}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Right: Personas & Chart */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="space-y-6"
          >
            {/* Pie Chart */}
            <div className="bg-zinc-900 border border-zinc-800 rounded-xl p-5">
              <h3 className="text-sm font-medium mb-4">Fan Distribution</h3>
              <div className="h-52">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={55}
                      outerRadius={85}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {pieData.map((_, index) => (
                        <Cell key={index} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        background: '#18181b',
                        border: '1px solid #27272a',
                        borderRadius: '8px',
                        fontSize: '13px',
                      }}
                      formatter={(value) => [`${value}%`, 'Share']}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="flex flex-wrap gap-3 justify-center mt-2">
                {personas.map((p, i) => (
                  <div key={p.id} className="flex items-center gap-1.5 text-xs text-zinc-400">
                    <div
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ background: COLORS[i % COLORS.length] }}
                    />
                    {p.name}
                  </div>
                ))}
              </div>
            </div>

            {/* Persona Cards */}
            <div className="space-y-3">
              {personas.map((persona, i) => (
                <motion.div
                  key={persona.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + i * 0.05 }}
                  className="bg-zinc-900 border border-zinc-800 rounded-xl p-4"
                >
                  <div className="flex items-start gap-3">
                    <span className="text-2xl">{persona.emoji}</span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between mb-1">
                        <h4 className="font-medium text-sm">{persona.name}</h4>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-indigo-400 font-medium">
                            {persona.percentage}%
                          </span>
                          <span
                            className={`text-xs px-2 py-0.5 rounded-full ${
                              persona.engagementLevel === 'Very High'
                                ? 'bg-green-500/10 text-green-400'
                                : persona.engagementLevel === 'High'
                                ? 'bg-blue-500/10 text-blue-400'
                                : persona.engagementLevel === 'Medium'
                                ? 'bg-yellow-500/10 text-yellow-400'
                                : 'bg-zinc-500/10 text-zinc-400'
                            }`}
                          >
                            {persona.engagementLevel}
                          </span>
                        </div>
                      </div>
                      <p className="text-xs text-zinc-500 mb-2 line-clamp-2">
                        {persona.description}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {persona.traits.slice(0, 3).map((trait) => (
                          <span
                            key={trait}
                            className="text-[10px] px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-400"
                          >
                            {trait}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Next button */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="flex justify-center mt-10"
        >
          <button
            onClick={onNext}
            className="px-8 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold rounded-xl transition-all cursor-pointer flex items-center gap-2"
          >
            Configure Strategies
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </button>
        </motion.div>
      </div>
    </div>
  );
}
