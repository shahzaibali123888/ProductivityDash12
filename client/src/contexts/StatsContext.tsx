import React, { createContext, useContext } from 'react';
import { useStats } from '@/hooks/useStats';
import { DashboardStats } from '@/types';

interface StatsContextType {
  dashboardStats: DashboardStats;
}

const StatsContext = createContext<StatsContextType | undefined>(undefined);

export function StatsProvider({ children }: { children: React.ReactNode }) {
  const { dashboardStats } = useStats();

  return (
    <StatsContext.Provider value={{ dashboardStats }}>
      {children}
    </StatsContext.Provider>
  );
}

export function useStatsContext() {
  const context = useContext(StatsContext);
  if (context === undefined) {
    throw new Error('useStatsContext must be used within a StatsProvider');
  }
  return context;
}
