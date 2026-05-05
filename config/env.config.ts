import * as dotenv from 'dotenv';
import * as path from 'path';
import { qaEnv } from './qa.env';
import { stagingEnv } from './staging.env';
import { prodEnv } from './prod.env';

dotenv.config({ path: path.resolve(process.cwd(), '.env') });

export type EnvName = 'qa' | 'staging' | 'prod';

export interface EnvConfig {
  name: EnvName;
  baseURL: string;
  apiBaseURL: string;
  timeout: number;
  credentials: {
    username: string;
    password: string;
  };
  apiAuthToken?: string;
}

const envMap: Record<EnvName, EnvConfig> = {
  qa: qaEnv,
  staging: stagingEnv,
  prod: prodEnv,
};

export function getConfig(): EnvConfig {
  const requested = (process.env.TEST_ENV ?? 'qa').toLowerCase() as EnvName;
  const config = envMap[requested];

  if (!config) {
    throw new Error(
      `Unknown TEST_ENV "${requested}". Expected one of: ${Object.keys(envMap).join(', ')}`
    );
  }

  return config;
}
