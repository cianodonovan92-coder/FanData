'use client';

import { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
  AreaChart,
  Area,
} from 'recharts';
import { Team, Strategy, FanSegmentation, SimulationResult } from '@/types';
import { runSimulation } from '@/lib/simulation';
import { generateInsights, getAdvisoryRecommendations } from '@/lib/insights';
import { formatCurrency, formatNumber, formatPercent } from '@/lib/format';

interface ResultsDashboardProps {
  team: Team;
  strategies: Strategy[];
  segmentation: FanSegmentation;
  onBack: () => void;
  onRestart: () => void;
}

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ name: string; value: number; color: string }>; label?: string }) => {
  if (!active || !payload) return null;
  return (
    <div className="bg-zinc-900 border border-zinc-700 rounded-lg px-4 py-3 shadow-xl">
      <p className="text-xs text-zinc-400 mb-2">{label}</p>
      {payload.map((entry, i) => (
        <p key={i} className="text-sm" style={{ color: entry.color }}>
          {entry.name}: {typeof entry.value === 'number' && entry.value > 10000
            ? formatCurrency(entry.value)
            : entry.value?.toLocaleString?.() ?? entry.value}
        </p>
      ))}
    </div>
  );
};

export default function ResultsDashboard({
  team,
  strategies,
  segmentation,
  onBack,
  onRestart,
}: ResultsDashboardProps) {
  const [advisoryMode, setAdvisoryMode] = useState(false);

  const result = useMemo(
    () => runSimulation(team, strategies, segmentation),
    [team, strategies, segmentation]
  );

  const insights = useMemo(
    () => generateInsights(team, strategies, segmentation, result),
    [team, strategies, segmentation, result]
  );

  const advisoryRecs = useMemo(
    () => getAdvisoryRecommendations(team, segmentation),
    [team, segmentation]
  );

  // Revenue comparison data for bar chart
  const revenueComparison = [
    { name: 'Ticketing', base: result.baseRevenue.ticketing, projected: result.projectedRevenue.ticketing },
    { name: 'Merchandise', base: result.baseRevenue.merchandise, projected: result.projectedRevenue.merchandise },
    { name: 'Sponsorship', base: result.baseRevenue.sponsorship, projected: result.projectedRevenue.sponsorship },
    { name: 'Broadcasting', base: result.baseRevenue.broadcasting, projected: result.projectedRevenue.broadcasting },
    { name: 'Matchday', base: result.baseRevenue.matchday, projected: result.projectedRevenue.matchday },
    { name: 'Digital', base: result.baseRevenue.digital, projected: result.projectedRevenue.digital },
  ];

  const isPositive = result.revenueChange >= 0;

  return (
    <div className="min-h-screen flex flex-col">
      {/* Header */}
      <div className="px-6 py-6 flex items-center justify-between border-b border-zinc-800">
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="flex items-center gap-2 text-zinc-400 hover:text-white transition-colors text-sm cursor-pointer"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back
          </button>
          <div className="h-4 w-px bg-zinc-700" />
          <div className="flex items-center gap-2 text-sm text-zinc-400">
            <span className="text-xl">{team.logo}</span>
            {team.name}
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Advisory Mode Toggle */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-zinc-400">Advisory Mode</span>
            <button
              onClick={() => setAdvisoryMode(!advisoryMode)}
              className={`relative w-11 h-6 rounded-full transition-colors cursor-pointer ${
                advisoryMode ? 'bg-cyan-600' : 'bg-zinc-700'
              }`}
            >
              <div
                className={`absolute top-0.5 w-5 h-5 rounded-full bg-white transition-transform ${
                  advisoryMode ? 'translate-x-5.5' : 'translate-x-0.5'
                }`}
              />
            </button>
          </div>

          <button
            onClick={onRestart}
            className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-sm rounded-lg transition-colors cursor-pointer"
          >
            New Simulation
          </button>
        </div>
      </div>

      <div className="flex-1 px-6 py-8 max-w-7xl mx-auto w-full">
        {/* KPI Cards */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8"
        >
          {[
            {
              label: 'Revenue Change',
              value: formatPercent(result.revenueChange),
              sub: `${formatCurrency(result.totalProjectedRevenue)} total`,
              positive: isPositive,
            },
            {
              label: 'Fan Growth',
              value: formatPercent(result.fanGrowth),
              sub: `${formatNumber(result.projectedFanBase)} projected`,
              positive: result.fanGrowth >= 0,
            },
            {
              label: 'Engagement Score',
              value: `${result.engagementScore}`,
              sub: `${result.engagementDelta >= 0 ? '+' : ''}${result.engagementDelta} pts`,
              positive: result.engagementDelta >= 0,
            },
            {
              label: 'Net ROI',
              value: `${result.roi}%`,
              sub: `${formatCurrency(result.netImpact)} net impact`,
              positive: result.roi > 0,
            },
          ].map((kpi, i) => (
            <motion.div
              key={kpi.label}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              className="bg-zinc-900 border border-zinc-800 rounded-xl p-5"
            >
              <p className="text-xs text-zinc-500 mb-2">{kpi.label}</p>
              <p
                className={`text-2xl font-bold ${
                  kpi.positive ? 'text-green-400' : 'text-red-400'
                }`}
              >
                {kpi.value}
              </p>
              <p className="text-xs text-zinc-500 mt-1">{kpi.sub}</p>
            </motion.div>
          ))}
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Revenue Timeline Chart */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="lg:col-span-2 bg-zinc-900 border border-zinc-800 rounded-xl p-5"
          >
            <h3 className="text-sm font-medium mb-4">12-Month Revenue Projection</h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={result.timelineProjection}>
                  <defs>
                    <linearGradient id="gradProjected" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                  <XAxis dataKey="month" tick={{ fill: '#71717a', fontSize: 12 }} />
                  <YAxis
                    tick={{ fill: '#71717a', fontSize: 12 }}
                    tickFormatter={(v) => `£${(v / 1_000_000).toFixed(0)}M`}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Legend />
                  <Area
                    type="monotone"
                    dataKey="baseRevenue"
                    stroke="#52525b"
                    fill="transparent"
                    strokeDasharray="5 5"
                    name="Base Revenue"
                  />
                  <Area
                    type="monotone"
                    dataKey="projectedRevenue"
                    stroke="#6366f1"
                    fill="url(#gradProjected)"
                    name="Projected Revenue"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </motion.div>

          {/* Engagement & Fan Growth */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="bg-zinc-900 border border-zinc-800 rounded-xl p-5"
          >
            <h3 className="text-sm font-medium mb-4">Fan Growth Trajectory</h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={result.timelineProjection}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                  <XAxis dataKey="month" tick={{ fill: '#71717a', fontSize: 11 }} />
                  <YAxis
                    tick={{ fill: '#71717a', fontSize: 11 }}
                    tickFormatter={(v) => formatNumber(v)}
                  />
                  <Tooltip content={<CustomTooltip />} />
                  <Line
                    type="monotone"
                    dataKey="fanCount"
                    stroke="#22c55e"
                    strokeWidth={2}
                    dot={false}
                    name="Fan Count"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </motion.div>
        </div>

        {/* Revenue Breakdown Bar Chart */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mt-6 bg-zinc-900 border border-zinc-800 rounded-xl p-5"
        >
          <h3 className="text-sm font-medium mb-4">Revenue by Category: Before vs After</h3>
          <div className="h-72">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={revenueComparison} barGap={4}>
                <CartesianGrid strokeDasharray="3 3" stroke="#27272a" />
                <XAxis dataKey="name" tick={{ fill: '#71717a', fontSize: 12 }} />
                <YAxis
                  tick={{ fill: '#71717a', fontSize: 12 }}
                  tickFormatter={(v) => `£${(v / 1_000_000).toFixed(0)}M`}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend />
                <Bar dataKey="base" name="Current" fill="#52525b" radius={[4, 4, 0, 0]} />
                <Bar dataKey="projected" name="Projected" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </motion.div>

        {/* Insights Panel */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mt-6"
        >
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <svg className="w-5 h-5 text-indigo-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
            Insights Engine
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {insights.map((insight, i) => (
              <motion.div
                key={insight.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.7 + i * 0.05 }}
                className={`bg-zinc-900 border rounded-xl p-5 ${
                  insight.type === 'warning'
                    ? 'border-amber-500/30'
                    : insight.type === 'opportunity'
                    ? 'border-green-500/30'
                    : insight.type === 'recommendation'
                    ? 'border-blue-500/30'
                    : 'border-zinc-800'
                }`}
              >
                <div className="flex items-start gap-3">
                  <span className="text-xl">{insight.icon}</span>
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-medium text-sm">{insight.title}</h4>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                          insight.impact === 'high'
                            ? 'bg-red-500/10 text-red-400'
                            : insight.impact === 'medium'
                            ? 'bg-yellow-500/10 text-yellow-400'
                            : 'bg-zinc-500/10 text-zinc-400'
                        }`}
                      >
                        {insight.impact} impact
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400 leading-relaxed">
                      {insight.description}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>

        {/* Advisory Mode */}
        {advisoryMode && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-8 bg-gradient-to-br from-cyan-900/20 to-indigo-900/20 border border-cyan-500/30 rounded-2xl p-6"
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-lg bg-cyan-500/10 flex items-center justify-center">
                <svg className="w-5 h-5 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <div>
                <h3 className="text-lg font-semibold text-cyan-50">Strategic Advisory</h3>
                <p className="text-sm text-cyan-300/60">
                  Data-driven recommendations based on your scenario
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {advisoryRecs.map((rec, i) => (
                <motion.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="bg-zinc-900/50 border border-cyan-500/10 rounded-xl p-4"
                >
                  <div className="flex items-center gap-2 mb-2">
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                        rec.priority === 'critical'
                          ? 'bg-red-500/10 text-red-400'
                          : rec.priority === 'high'
                          ? 'bg-amber-500/10 text-amber-400'
                          : 'bg-zinc-500/10 text-zinc-400'
                      }`}
                    >
                      {rec.priority}
                    </span>
                  </div>
                  <h4 className="font-medium text-sm text-cyan-50 mb-1">{rec.title}</h4>
                  <p className="text-xs text-zinc-400 leading-relaxed">{rec.description}</p>
                </motion.div>
              ))}
            </div>

            <div className="mt-6 p-4 bg-zinc-900/30 rounded-xl border border-cyan-500/10">
              <h4 className="text-sm font-medium text-cyan-200 mb-2">
                CRM & Fan Data Infrastructure
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-zinc-400">
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                  Single Customer View (SCV) platform
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                  Propensity modelling engine
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                  Automated fan journey orchestration
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                  Real-time engagement scoring
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                  Revenue attribution tracking
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full bg-cyan-400" />
                  First-party data enrichment
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Download Report Button */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.9 }}
          className="flex justify-center mt-10 gap-4"
        >
          <button
            onClick={() => downloadReport(team, strategies, result, insights)}
            className="px-6 py-3 bg-zinc-800 hover:bg-zinc-700 text-white text-sm font-medium rounded-xl transition-all cursor-pointer flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            Download Boardroom Report
          </button>
          <button
            onClick={onRestart}
            className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-medium rounded-xl transition-all cursor-pointer flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            Run New Simulation
          </button>
        </motion.div>
      </div>
    </div>
  );
}

function downloadReport(
  team: Team,
  strategies: Strategy[],
  result: SimulationResult,
  insights: ReturnType<typeof generateInsights>
) {
  const active = strategies.filter((s) => s.enabled);

  const lines = [
    '═══════════════════════════════════════════════════════════════',
    '                    FAN REVENUE ENGINE                        ',
    '                   BOARDROOM REPORT                           ',
    '═══════════════════════════════════════════════════════════════',
    '',
    `Team: ${team.name}`,
    `League: ${team.league}`,
    `Sport: ${team.sport}`,
    `Report Date: ${new Date().toLocaleDateString()}`,
    '',
    '───────────────────────────────────────────────────────────────',
    'EXECUTIVE SUMMARY',
    '───────────────────────────────────────────────────────────────',
    '',
    `Revenue Change: ${formatPercent(result.revenueChange)}`,
    `Total Projected Revenue: ${formatCurrency(result.totalProjectedRevenue)}`,
    `Fan Growth: ${formatPercent(result.fanGrowth)} (${formatNumber(result.projectedFanBase)} projected)`,
    `Engagement Score: ${result.engagementScore}/100 (${result.engagementDelta >= 0 ? '+' : ''}${result.engagementDelta} pts)`,
    `Net ROI: ${result.roi}%`,
    `Total Investment: ${formatCurrency(result.totalCost)}`,
    `Net Impact: ${formatCurrency(result.netImpact)}`,
    '',
    '───────────────────────────────────────────────────────────────',
    'ACTIVE STRATEGIES',
    '───────────────────────────────────────────────────────────────',
    '',
    ...active.map((s) => `  ${s.icon} ${s.name} (Intensity: ${s.intensity}%, Cost: ${formatCurrency(s.cost * 1_000_000)}/yr)`),
    '',
    '───────────────────────────────────────────────────────────────',
    'REVENUE BREAKDOWN',
    '───────────────────────────────────────────────────────────────',
    '',
    `  Ticketing:     ${formatCurrency(result.baseRevenue.ticketing)} → ${formatCurrency(result.projectedRevenue.ticketing)}`,
    `  Merchandise:   ${formatCurrency(result.baseRevenue.merchandise)} → ${formatCurrency(result.projectedRevenue.merchandise)}`,
    `  Sponsorship:   ${formatCurrency(result.baseRevenue.sponsorship)} → ${formatCurrency(result.projectedRevenue.sponsorship)}`,
    `  Broadcasting:  ${formatCurrency(result.baseRevenue.broadcasting)} → ${formatCurrency(result.projectedRevenue.broadcasting)}`,
    `  Matchday:      ${formatCurrency(result.baseRevenue.matchday)} → ${formatCurrency(result.projectedRevenue.matchday)}`,
    `  Digital:       ${formatCurrency(result.baseRevenue.digital)} → ${formatCurrency(result.projectedRevenue.digital)}`,
    '',
    '───────────────────────────────────────────────────────────────',
    'KEY INSIGHTS',
    '───────────────────────────────────────────────────────────────',
    '',
    ...insights.map(
      (ins) => `  ${ins.icon} [${ins.impact.toUpperCase()}] ${ins.title}\n     ${ins.description}\n`
    ),
    '',
    '═══════════════════════════════════════════════════════════════',
    'Generated by Fan Revenue Engine',
    '═══════════════════════════════════════════════════════════════',
  ];

  const blob = new Blob([lines.join('\n')], { type: 'text/plain' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${team.name.replace(/\s+/g, '_')}_Boardroom_Report.txt`;
  a.click();
  URL.revokeObjectURL(url);
}
