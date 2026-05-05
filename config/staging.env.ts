import type { EnvConfig } from './env.config';

export const stagingEnv: EnvConfig = {
  name: 'staging',
  baseURL: process.env.BASE_URL ?? 'https://www.saucedemo.com',
  apiBaseURL: process.env.API_BASE_URL ?? '',
  timeout: 90_000,
  credentials: {
    username: process.env.STANDARD_USERNAME ?? '',
    password: process.env.STANDARD_PASSWORD ?? '',
  },
  apiAuthToken: process.env.API_AUTH_TOKEN,
};
