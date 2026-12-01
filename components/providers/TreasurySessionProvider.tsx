'use client';

import React, { createContext, useCallback, useContext, useState } from 'react';
import type { CurrencyCode } from '@/lib/finance/fx-engine';

export type SandboxTab = 'fx' | 'card' | 'exposure';

export interface OnboardingPrefill {
  monthlyFxVolumeUsd?: number;
  idleCashUsd?: number;
  activeCurrencies?: CurrencyCode[];
  recommendedPlan?: 'growth' | 'scale' | 'enterprise';
  sourceProduct?: string;
}

interface TreasurySessionContextValue {
  sandboxOpen: boolean;
  sandboxTab: SandboxTab;
  openSandbox: (tab?: SandboxTab) => void;
  closeSandbox: () => void;
  setSandboxTab: (tab: SandboxTab) => void;
  prefill: OnboardingPrefill;
  updatePrefill: (patch: Partial<OnboardingPrefill>) => void;
}

const TreasurySessionContext = createContext<TreasurySessionContextValue | null>(null);

export function TreasurySessionProvider({ children }: { children: React.ReactNode }) {
  const [sandboxOpen, setSandboxOpen] = useState(false);
  const [sandboxTab, setSandboxTab] = useState<SandboxTab>('fx');
  const [prefill, setPrefill] = useState<OnboardingPrefill>({});

  const openSandbox = useCallback((tab: SandboxTab = 'fx') => {
    setSandboxTab(tab);
    setSandboxOpen(true);
  }, []);

  const closeSandbox = useCallback(() => {
    setSandboxOpen(false);
  }, []);

  const updatePrefill = useCallback((patch: Partial<OnboardingPrefill>) => {
    setPrefill((prev) => ({ ...prev, ...patch }));
  }, []);

  return (
    <TreasurySessionContext.Provider
      value={{
        sandboxOpen,
        sandboxTab,
        openSandbox,
        closeSandbox,
        setSandboxTab,
        prefill,
        updatePrefill,
      }}
    >
      {children}
    </TreasurySessionContext.Provider>
  );
}

export function useTreasurySession(): TreasurySessionContextValue {
  const ctx = useContext(TreasurySessionContext);
  if (!ctx) {
    throw new Error('useTreasurySession must be used inside TreasurySessionProvider');
  }
  return ctx;
}
