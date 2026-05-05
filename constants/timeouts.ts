export const TIMEOUTS = {
  TINY: 1_000,
  SHORT: 5_000,
  MEDIUM: 15_000,
  LONG: 30_000,
  EXPLICIT_WAIT: 10_000,
  NETWORK_IDLE: 20_000,
} as const;

export type Timeout = (typeof TIMEOUTS)[keyof typeof TIMEOUTS];
