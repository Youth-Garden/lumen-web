'use client';

import * as React from 'react';

export interface UikitLabels {
  close: string;
}

const UikitLabelsContext = React.createContext<UikitLabels>({
  close: '',
});

export interface UikitLabelsProviderProps {
  labels: UikitLabels;
  children: React.ReactNode;
}

export function UikitLabelsProvider({
  labels,
  children,
}: UikitLabelsProviderProps) {
  const value = React.useMemo(() => ({ close: labels.close }), [labels.close]);

  return (
    <UikitLabelsContext.Provider value={value}>
      {children}
    </UikitLabelsContext.Provider>
  );
}

export function useUikitLabels(): UikitLabels {
  return React.useContext(UikitLabelsContext);
}
