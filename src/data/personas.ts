import { FanPersona, FanSegmentation } from '@/types';

export function generatePersonas(segmentation: FanSegmentation): FanPersona[] {
  const { casualVsHardcore, localVsInternational, spendingPower } = segmentation;
  const { under18, age18to24, age25to34, age35to49, age50plus } = segmentation.ageDistribution;

  const personas: FanPersona[] = [];

  // Die-Hard Local
  const diehardPct = Math.round(
    (casualVsHardcore / 100) * ((100 - localVsInternational) / 100) * 40 + 5
  );
  personas.push({
    id: 'diehard-local',
    name: 'The Die-Hard',
    emoji: '🔥',
    description:
      'Season ticket holder who never misses a match. Deep emotional connection, high lifetime value. Buys merchandise, brings family, and drives matchday atmosphere.',
    percentage: diehardPct,
    avgSpend: 1200 + spendingPower * 15,
    engagementLevel: 'Very High',
    preferredChannels: ['Stadium', 'Club App', 'Email', 'WhatsApp'],
    traits: ['Season ticket holder', 'High merchandise spend', 'Word-of-mouth advocate', 'Community leader'],
  });

  // Digital Native
  const digitalPct = Math.round(
    (age18to24 / 100) * 30 + (age25to34 / 100) * 20 + (localVsInternational / 100) * 15
  );
  personas.push({
    id: 'digital-native',
    name: 'The Digital Native',
    emoji: '📱',
    description:
      'Engages primarily through social media and streaming. May never visit the stadium but has high digital engagement and drives global brand reach.',
    percentage: Math.max(digitalPct, 10),
    avgSpend: 150 + spendingPower * 5,
    engagementLevel: 'High',
    preferredChannels: ['TikTok', 'Instagram', 'YouTube', 'Streaming'],
    traits: ['Social media active', 'Content consumer', 'International reach', 'Merch buyer online'],
  });

  // Weekend Casual
  const casualPct = Math.round(
    ((100 - casualVsHardcore) / 100) * 35 + (age35to49 / 100) * 10
  );
  personas.push({
    id: 'weekend-casual',
    name: 'The Casual Fan',
    emoji: '🍻',
    description:
      'Attends a few matches per season, mainly for the social experience. Low brand loyalty but high potential for conversion with the right engagement strategy.',
    percentage: Math.max(casualPct, 8),
    avgSpend: 300 + spendingPower * 4,
    engagementLevel: 'Low',
    preferredChannels: ['TV', 'Social Media', 'Friends'],
    traits: ['Social attendee', 'Price sensitive', 'Event-driven', 'Convertible with right offer'],
  });

  // Family Fan
  const familyPct = Math.round(
    (under18 / 100) * 20 + (age35to49 / 100) * 25 + ((100 - localVsInternational) / 100) * 10
  );
  personas.push({
    id: 'family-fan',
    name: 'The Family Fan',
    emoji: '👨‍👩‍👧‍👦',
    description:
      'Brings the whole family for matchday experiences. Values safety, family-friendly areas, and kids activities. High total spend per visit across multiple tickets.',
    percentage: Math.max(familyPct, 8),
    avgSpend: 800 + spendingPower * 10,
    engagementLevel: 'Medium',
    preferredChannels: ['Email', 'Club App', 'Stadium', 'Family Events'],
    traits: ['Multi-ticket buyer', 'Kids merchandise', 'Values experience', 'Loyal if invested'],
  });

  // Corporate / Premium
  const premiumPct = Math.round(
    (spendingPower / 100) * 20 + (age35to49 / 100) * 8 + (age50plus / 100) * 5
  );
  personas.push({
    id: 'corporate-premium',
    name: 'The Corporate',
    emoji: '💼',
    description:
      'Uses matchday for client entertainment and networking. Highest per-visit spend on hospitality and premium seating. Low emotional connection but high commercial value.',
    percentage: Math.max(premiumPct, 5),
    avgSpend: 3500 + spendingPower * 30,
    engagementLevel: 'Medium',
    preferredChannels: ['Email', 'LinkedIn', 'Direct Sales', 'Events'],
    traits: ['Hospitality buyer', 'Client entertainment', 'Premium seating', 'Sponsorship link'],
  });

  // Normalize percentages to 100
  const total = personas.reduce((sum, p) => sum + p.percentage, 0);
  personas.forEach((p) => {
    p.percentage = Math.round((p.percentage / total) * 100);
  });

  // Fix rounding
  const diff = 100 - personas.reduce((sum, p) => sum + p.percentage, 0);
  if (diff !== 0) {
    personas[0].percentage += diff;
  }

  return personas;
}
