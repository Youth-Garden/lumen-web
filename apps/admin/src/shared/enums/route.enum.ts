/** Not a TypeScript enum: the router matches addresses by their literal type. */
export const RouteEnum = {
  HOME: '/',
  LOGIN: '/login',
  MEDIA: '/media',
  VOCABULARY: '/vocabulary',
  VOCABULARY_NEW: '/vocabulary/new',
  VOCABULARY_DETAIL: '/vocabulary/$wordId',
} as const;
