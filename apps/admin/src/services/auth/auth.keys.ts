export const authKeys = {
  all: ['auth'] as const,
  access: () => [...authKeys.all, 'access'] as const,
};
