// ─── Core Types ────────────────────────────────────────────────────────────

export interface Team {
  id: string;
  name: string;
  league: string;
  sport: string;
  logo: string; // emoji for simplicity
  fanBase: number;
  marketSize: number;
  revenue: Revenue;
  engagement: EngagementMetrics;
  description: string;
}

export interface Revenue {
  ticketing: number;
  merchandise: number;
  sponsorship: number;
  broadcasting: number;
  matchday: number;
  digital: number;
}

export interface EngagementMetrics {
  socialFollowers: number;
  avgAttendance: number;
  stadiumCapacity: number;
  seasonTicketHolders: number;
  digitalEngagementRate: number; // 0-100
  fanSatisfaction: number; // 0-100
}

// ─── Fan Segmentation ──────────────────────────────────────────────────────

export interface FanSegmentation {
  casualVsHardcore: number; // 0-100 (0 = all casual, 100 = all hardcore)
  localVsInternational: number; // 0-100 (0 = all local, 100 = all international)
  ageDistribution: AgeDistribution;
  spendingPower: number; // 0-100
}

export interface AgeDistribution {
  under18: number;
  age18to24: number;
  age25to34: number;
  age35to49: number;
  age50plus: number;
}

export interface FanPersona {
  id: string;
  name: string;
  emoji: string;
  description: string;
  percentage: number;
  avgSpend: number;
  engagementLevel: 'Low' | 'Medium' | 'High' | 'Very High';
  preferredChannels: string[];
  traits: string[];
}

// ─── Strategies ────────────────────────────────────────────────────────────

export type StrategyId =
  | 'ticket_price'
  | 'streaming_platform'
  | 'star_signing'
  | 'market_expansion'
  | 'crm_personalization'
  | 'membership_tiers';

export interface Strategy {
  id: StrategyId;
  name: string;
  description: string;
  icon: string;
  enabled: boolean;
  intensity: number; // 0-100
  cost: number; // annual cost in millions
  impacts: StrategyImpact;
}

export interface StrategyImpact {
  ticketingMultiplier: number;
  merchandiseMultiplier: number;
  sponsorshipMultiplier: number;
  broadcastingMultiplier: number;
  matchdayMultiplier: number;
  digitalMultiplier: number;
  fanGrowthRate: number; // percentage
  engagementDelta: number; // -100 to 100
  socialGrowthRate: number; // percentage
  costMultiplier: number;
}

// ─── Simulation Results ────────────────────────────────────────────────────

export interface SimulationResult {
  baseRevenue: Revenue;
  projectedRevenue: Revenue;
  totalBaseRevenue: number;
  totalProjectedRevenue: number;
  revenueChange: number; // percentage
  fanGrowth: number; // percentage
  projectedFanBase: number;
  engagementScore: number; // 0-100
  engagementDelta: number;
  sponsorshipValue: number;
  sponsorshipChange: number;
  totalCost: number;
  netImpact: number;
  roi: number;
  timelineProjection: MonthlyProjection[];
}

export interface MonthlyProjection {
  month: string;
  baseRevenue: number;
  projectedRevenue: number;
  fanCount: number;
  engagement: number;
}

// ─── Insights ──────────────────────────────────────────────────────────────

export interface Insight {
  id: string;
  type: 'opportunity' | 'warning' | 'recommendation' | 'metric';
  title: string;
  description: string;
  impact: 'high' | 'medium' | 'low';
  icon: string;
}

// ─── App State ─────────────────────────────────────────────────────────────

export type AppStep = 'landing' | 'team' | 'segmentation' | 'strategy' | 'results';
