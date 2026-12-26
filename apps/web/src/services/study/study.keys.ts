export const studyKeys = {
  all: ['study'] as const,
  dueWords: (params?: Record<string, unknown>) =>
    params
      ? ([...studyKeys.all, 'due-words', params] as const)
      : ([...studyKeys.all, 'due-words'] as const),
};
