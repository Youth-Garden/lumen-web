export const FAST_TRACK_KNOWN_PROGRESS = {
  level: 5,
  masteryScore: 100,
} as const;

export const FAST_TRACK_TEMP_PROGRESS = {
  level: 2,
  masteryScore: 40,
} as const;

export const UNLEARNED_PROGRESS = {
  level: 0,
  learningStep: 0,
  masteryScore: 0,
} as const;
