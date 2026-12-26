export const studyKeys = {
  all: ['study'] as const,
  queue: (params?: object) =>
    params
      ? ([...studyKeys.all, 'queue', params] as const)
      : ([...studyKeys.all, 'queue'] as const),
  forecast: () => [...studyKeys.all, 'forecast'] as const,
  settings: () => [...studyKeys.all, 'settings'] as const,
};
