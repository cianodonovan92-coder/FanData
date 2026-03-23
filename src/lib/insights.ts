import { Insight, Team, Strategy, FanSegmentation, SimulationResult } from '@/types';

export function generateInsights(
  team: Team,
  strategies: Strategy[],
  segmentation: FanSegmentation,
  result: SimulationResult
): Insight[] {
  const insights: Insight[] = [];
  const active = strategies.filter((s) => s.enabled);
  const activeIds = new Set(active.map((s) => s.id));

  // Revenue analysis
  if (result.revenueChange > 20) {
    insights.push({
      id: 'strong-growth',
      type: 'metric',
      title: `${result.revenueChange.toFixed(1)}% revenue uplift projected`,
      description: `Your strategy combination is projected to drive significant growth. The primary drivers are ${getTopDrivers(result)}.`,
      impact: 'high',
      icon: '📈',
    });
  }

  // International opportunity
  if (segmentation.localVsInternational < 30 && !activeIds.has('market_expansion')) {
    insights.push({
      id: 'intl-opportunity',
      type: 'opportunity',
      title: 'Untapped international fanbase',
      description: `Only ${segmentation.localVsInternational}% of your fanbase is international. Market expansion could unlock significant merchandise and digital revenue from global audiences.`,
      impact: 'high',
      icon: '🌍',
    });
  }

  // Digital monetization gap
  const digitalShare = (team.revenue.digital / Object.values(team.revenue).reduce((a, b) => a + b, 0)) * 100;
  if (digitalShare < 5) {
    insights.push({
      id: 'digital-gap',
      type: 'opportunity',
      title: 'Digital revenue is undermonetized',
      description: `Digital accounts for only ${digitalShare.toFixed(1)}% of total revenue. Industry leaders generate 8-15%. A streaming platform or CRM strategy could close this gap.`,
      impact: 'high',
      icon: '💻',
    });
  }

  // Ticket pricing warning
  if (activeIds.has('ticket_price')) {
    const ticketStrategy = active.find((s) => s.id === 'ticket_price')!;
    if (ticketStrategy.intensity > 70) {
      insights.push({
        id: 'ticket-warning',
        type: 'warning',
        title: 'Aggressive ticket pricing risks fan churn',
        description: `A ${ticketStrategy.intensity}% intensity price increase may drive short-term revenue but risks alienating casual fans. Consider pairing with a membership tier program to soften the impact.`,
        impact: 'high',
        icon: '⚠️',
      });
    }
  }

  // CRM recommendation
  if (!activeIds.has('crm_personalization') && active.length > 0) {
    insights.push({
      id: 'crm-rec',
      type: 'recommendation',
      title: 'Add CRM personalization to amplify results',
      description:
        'First-party data and personalized fan journeys typically increase strategy ROI by 15-25%. Every other strategy performs better when paired with strong CRM.',
      impact: 'medium',
      icon: '🎯',
    });
  }

  // Star signing + merchandise synergy
  if (activeIds.has('star_signing') && activeIds.has('membership_tiers')) {
    insights.push({
      id: 'signing-membership-synergy',
      type: 'metric',
      title: 'Star signing + membership synergy detected',
      description:
        'Combining a marquee signing with tiered membership creates powerful conversion funnels. New fans attracted by the signing can be immediately captured in your membership program.',
      impact: 'high',
      icon: '🔗',
    });
  }

  // Low engagement warning
  if (result.engagementScore < 40) {
    insights.push({
      id: 'low-engagement',
      type: 'warning',
      title: 'Engagement score remains critically low',
      description:
        'An engagement score below 40 indicates fans are disconnecting. Prioritize CRM personalization and content strategies before revenue-focused moves.',
      impact: 'high',
      icon: '📉',
    });
  }

  // ROI analysis
  if (result.roi > 0 && result.roi < 50) {
    insights.push({
      id: 'low-roi',
      type: 'warning',
      title: 'ROI is positive but modest',
      description: `Current strategy mix yields ${result.roi}% ROI. Consider reducing high-cost strategies or increasing their intensity to improve returns.`,
      impact: 'medium',
      icon: '💰',
    });
  } else if (result.roi > 200) {
    insights.push({
      id: 'strong-roi',
      type: 'metric',
      title: `Exceptional ${result.roi}% ROI projected`,
      description:
        'This strategy combination delivers strong returns relative to investment. High-confidence recommendation to proceed.',
      impact: 'high',
      icon: '🚀',
    });
  }

  // Young audience opportunity
  const youngFans = segmentation.ageDistribution.under18 + segmentation.ageDistribution.age18to24;
  if (youngFans > 40 && !activeIds.has('streaming_platform')) {
    insights.push({
      id: 'young-audience',
      type: 'opportunity',
      title: 'Young fanbase craves digital content',
      description: `${youngFans}% of your fans are under 25. This demographic expects streaming, social-first content, and digital-native experiences. A content platform would resonate strongly.`,
      impact: 'medium',
      icon: '📱',
    });
  }

  // High spending power optimization
  if (segmentation.spendingPower > 70 && !activeIds.has('membership_tiers')) {
    insights.push({
      id: 'spending-tiers',
      type: 'recommendation',
      title: 'High spending power — add premium tiers',
      description:
        'Your fanbase has above-average spending capacity. Tiered memberships with premium hospitality could significantly increase per-fan revenue.',
      impact: 'medium',
      icon: '👑',
    });
  }

  // Net negative warning
  if (result.netImpact < 0) {
    insights.push({
      id: 'net-negative',
      type: 'warning',
      title: 'Strategy costs exceed projected revenue gains',
      description: `Current strategies cost £${(result.totalCost / 1_000_000).toFixed(1)}M but only generate £${((result.totalProjectedRevenue - result.totalBaseRevenue) / 1_000_000).toFixed(1)}M in additional revenue. Reconsider the mix.`,
      impact: 'high',
      icon: '🔴',
    });
  }

  // Ensure we always have at least 3 insights
  if (insights.length < 3) {
    insights.push({
      id: 'fan-growth-note',
      type: 'metric',
      title: `Fan base projected at ${(result.projectedFanBase / 1_000_000).toFixed(2)}M`,
      description: `A ${result.fanGrowth.toFixed(1)}% growth in fanbase creates compounding revenue opportunities across all channels in years 2-5.`,
      impact: 'medium',
      icon: '👥',
    });
  }

  return insights.slice(0, 8);
}

function getTopDrivers(result: SimulationResult): string {
  const changes = [
    { name: 'ticketing', delta: result.projectedRevenue.ticketing - result.baseRevenue.ticketing },
    { name: 'merchandise', delta: result.projectedRevenue.merchandise - result.baseRevenue.merchandise },
    { name: 'sponsorship', delta: result.projectedRevenue.sponsorship - result.baseRevenue.sponsorship },
    { name: 'digital', delta: result.projectedRevenue.digital - result.baseRevenue.digital },
    { name: 'broadcasting', delta: result.projectedRevenue.broadcasting - result.baseRevenue.broadcasting },
  ];
  changes.sort((a, b) => b.delta - a.delta);
  return changes
    .slice(0, 2)
    .map((c) => c.name)
    .join(' and ');
}

// Strategic advisory recommendations
export function getAdvisoryRecommendations(
  team: Team,
  segmentation: FanSegmentation
): { title: string; description: string; priority: 'critical' | 'high' | 'medium' }[] {
  const recs = [];

  recs.push({
    title: 'Build a Single Fan View',
    description:
      'Unify data from ticketing, retail, digital, and social into a single customer data platform. This is the foundation of all data-driven commercial decisions.',
    priority: 'critical' as const,
  });

  if (team.engagement.digitalEngagementRate < 50) {
    recs.push({
      title: 'Activate Your Addressable Fanbase',
      description: `Only ${team.engagement.digitalEngagementRate}% digital engagement rate suggests most fans are unknown. Deploy progressive profiling, social login, and gated content to grow your addressable audience.`,
      priority: 'critical' as const,
    });
  }

  recs.push({
    title: 'Implement Propensity Modelling',
    description:
      'Use fan behaviour data to predict purchase likelihood across ticketing, merchandise, and content. Target each segment with the right offer at the right time.',
    priority: 'high' as const,
  });

  if (segmentation.localVsInternational < 40) {
    recs.push({
      title: 'Develop an International Digital Strategy',
      description:
        'Create localized content and partnerships in key growth markets. Focus on digital-first monetization: e-commerce, content subscriptions, and regional sponsorship.',
      priority: 'high' as const,
    });
  }

  recs.push({
    title: 'Revenue Diversification Analysis',
    description:
      'Reduce dependency on broadcasting rights by growing earned revenue streams: D2C content, membership, and first-party data-driven sponsorship packages.',
    priority: 'medium' as const,
  });

  recs.push({
    title: 'Fan Lifetime Value Optimization',
    description:
      'Map the fan journey from casual to committed. Identify conversion triggers and design automated engagement sequences that move fans up the value ladder.',
    priority: 'high' as const,
  });

  return recs;
}
