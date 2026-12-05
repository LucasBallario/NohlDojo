export type ScoreDimensionKey =
  | "discovery"
  | "objection_handling"
  | "pitch_clarity"
  | "close_attempt";

export type ScoreDimensions = Record<ScoreDimensionKey, number>; // 0-100

export type KeyMoment = {
  turnId: string;
  timestampMs: number;
  summary: string;
  betterResponse: string;
};

export type Scorecard = {
  dimensions: ScoreDimensions;
  talkListenRatio: number;
  avgResponseLatencyMs: number;
  fillerWordCount: number;
  durationMs: number;
  keyMoments: KeyMoment[];
  nextActions: string[];
};
