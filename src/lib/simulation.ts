import {
  Team,
  Strategy,
  FanSegmentation,
  SimulationResult,
  Revenue,
  MonthlyProjection,
} from '@/types';

function lerp(base: number, target: number, t: number): number {
  return base + (target - base) * t;
}

export function runSimulation(
  team: Team,
  strategies: Strategy[],
  segmentation: FanSegmentation
): SimulationResult {
  const activeStrategies = strategies.filter((s) => s.enabled);
  const intensity = (s: Strategy) => s.intensity / 100;

  // Calculate revenue multipliers by combining all active strategies
  const multipliers = {
    ticketing: 1,
    merchandise: 1,
    sponsorship: 1,
    broadcasting: 1,
    matchday: 1,
    digital: 1,
  };

  let totalFanGrowth = 0;
  let totalEngagementDelta = 0;
  let totalSocialGrowth = 0;
  let totalCost = 0;

  for (const strategy of activeStrategies) {
    const t = intensity(strategy);

    multipliers.ticketing *= lerp(1, strategy.impacts.ticketingMultiplier, t);
    multipliers.merchandise *= lerp(1, strategy.impacts.merchandiseMultiplier, t);
    multipliers.sponsorship *= lerp(1, strategy.impacts.sponsorshipMultiplier, t);
    multipliers.broadcasting *= lerp(1, strategy.impacts.broadcastingMultiplier, t);
    multipliers.matchday *= lerp(1, strategy.impacts.matchdayMultiplier, t);
    multipliers.digital *= lerp(1, strategy.impacts.digitalMultiplier, t);

    totalFanGrowth += strategy.impacts.fanGrowthRate * t;
    totalEngagementDelta += strategy.impacts.engagementDelta * t;
    totalSocialGrowth += strategy.impacts.socialGrowthRate * t;
    totalCost += strategy.cost * t;
  }

  // Segmentation modifiers
  const hardcoreFactor = segmentation.casualVsHardcore / 100;
  const internationalFactor = segmentation.localVsInternational / 100;
  const spendingFactor = segmentation.spendingPower / 100;

  // Hardcore fans spend more on tickets + matchday
  multipliers.ticketing *= 0.9 + hardcoreFactor * 0.2;
  multipliers.matchday *= 0.9 + hardcoreFactor * 0.2;

  // International fans boost merchandise + digital
  multipliers.merchandise *= 0.95 + internationalFactor * 0.15;
  multipliers.digital *= 0.9 + internationalFactor * 0.25;
  multipliers.broadcasting *= 0.95 + internationalFactor * 0.15;

  // Spending power affects all revenue
  const spendMod = 0.85 + spendingFactor * 0.3;
  multipliers.ticketing *= spendMod;
  multipliers.merchandise *= spendMod;
  multipliers.matchday *= spendMod;

  // Calculate projected revenue
  const projectedRevenue: Revenue = {
    ticketing: Math.round(team.revenue.ticketing * multipliers.ticketing),
    merchandise: Math.round(team.revenue.merchandise * multipliers.merchandise),
    sponsorship: Math.round(team.revenue.sponsorship * multipliers.sponsorship),
    broadcasting: Math.round(team.revenue.broadcasting * multipliers.broadcasting),
    matchday: Math.round(team.revenue.matchday * multipliers.matchday),
    digital: Math.round(team.revenue.digital * multipliers.digital),
  };

  const totalBase = Object.values(team.revenue).reduce((a, b) => a + b, 0);
  const totalProjected = Object.values(projectedRevenue).reduce((a, b) => a + b, 0);

  const projectedFanBase = Math.round(team.fanBase * (1 + totalFanGrowth / 100));

  const baseEngagement =
    (team.engagement.digitalEngagementRate + team.engagement.fanSatisfaction) / 2;
  const engagementScore = Math.min(
    100,
    Math.max(0, baseEngagement + totalEngagementDelta * 0.5)
  );

  const sponsorshipValue = projectedRevenue.sponsorship;
  const sponsorshipChange =
    ((sponsorshipValue - team.revenue.sponsorship) / team.revenue.sponsorship) * 100;

  const netImpact = totalProjected - totalBase - totalCost * 1_000_000;
  const roi =
    totalCost > 0 ? ((totalProjected - totalBase) / (totalCost * 1_000_000)) * 100 : 0;

  // Generate 12-month timeline
  const months = [
    'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
    'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
  ];

  const timelineProjection: MonthlyProjection[] = months.map((month, i) => {
    const progress = (i + 1) / 12;
    const rampUp = 1 - Math.pow(1 - progress, 2); // ease-out curve

    const monthlyBase = totalBase / 12;
    const monthlyProjected = lerp(monthlyBase, totalProjected / 12, rampUp);
    const fanCount = Math.round(lerp(team.fanBase, projectedFanBase, rampUp));
    const engagement = lerp(baseEngagement, engagementScore, rampUp);

    return {
      month,
      baseRevenue: Math.round(monthlyBase),
      projectedRevenue: Math.round(monthlyProjected),
      fanCount,
      engagement: Math.round(engagement * 10) / 10,
    };
  });

  return {
    baseRevenue: { ...team.revenue },
    projectedRevenue,
    totalBaseRevenue: totalBase,
    totalProjectedRevenue: totalProjected,
    revenueChange: ((totalProjected - totalBase) / totalBase) * 100,
    fanGrowth: totalFanGrowth,
    projectedFanBase,
    engagementScore: Math.round(engagementScore * 10) / 10,
    engagementDelta: Math.round((engagementScore - baseEngagement) * 10) / 10,
    sponsorshipValue,
    sponsorshipChange: Math.round(sponsorshipChange * 10) / 10,
    totalCost: totalCost * 1_000_000,
    netImpact,
    roi: Math.round(roi),
    timelineProjection,
  };
}
