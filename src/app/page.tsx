'use client';

import { useState, useCallback } from 'react';
import { Team, FanSegmentation, Strategy, AppStep } from '@/types';
import { defaultStrategies } from '@/data/strategies';
import Landing from '@/components/Landing';
import TeamSelector from '@/components/TeamSelector';
import FanSegmentationComponent from '@/components/FanSegmentation';
import StrategySimulator from '@/components/StrategySimulator';
import ResultsDashboard from '@/components/ResultsDashboard';

const defaultSegmentation: FanSegmentation = {
  casualVsHardcore: 45,
  localVsInternational: 25,
  ageDistribution: {
    under18: 12,
    age18to24: 22,
    age25to34: 28,
    age35to49: 25,
    age50plus: 13,
  },
  spendingPower: 50,
};

export default function Home() {
  const [step, setStep] = useState<AppStep>('landing');
  const [team, setTeam] = useState<Team | null>(null);
  const [segmentation, setSegmentation] = useState<FanSegmentation>(defaultSegmentation);
  const [strategies, setStrategies] = useState<Strategy[]>(
    defaultStrategies.map((s) => ({ ...s }))
  );

  const handleTeamSelect = useCallback((t: Team) => {
    setTeam(t);
    setStep('segmentation');
  }, []);

  const handleRestart = useCallback(() => {
    setStep('landing');
    setTeam(null);
    setSegmentation(defaultSegmentation);
    setStrategies(defaultStrategies.map((s) => ({ ...s })));
  }, []);

  return (
    <main className="min-h-screen">
      {step === 'landing' && (
        <Landing onStart={() => setStep('team')} />
      )}

      {step === 'team' && (
        <TeamSelector
          onSelect={handleTeamSelect}
          onBack={() => setStep('landing')}
        />
      )}

      {step === 'segmentation' && team && (
        <FanSegmentationComponent
          team={team}
          segmentation={segmentation}
          onUpdate={setSegmentation}
          onNext={() => setStep('strategy')}
          onBack={() => setStep('team')}
        />
      )}

      {step === 'strategy' && team && (
        <StrategySimulator
          team={team}
          strategies={strategies}
          onUpdate={setStrategies}
          onSimulate={() => setStep('results')}
          onBack={() => setStep('segmentation')}
        />
      )}

      {step === 'results' && team && (
        <ResultsDashboard
          team={team}
          strategies={strategies}
          segmentation={segmentation}
          onBack={() => setStep('strategy')}
          onRestart={handleRestart}
        />
      )}
    </main>
  );
}
