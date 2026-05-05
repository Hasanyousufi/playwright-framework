import type { EnvConfig } from './env.config';

export const qaEnv: EnvConfig = {
  name: 'qa',
  baseURL: process.env.BASE_URL ?? 'https://www.saucedemo.com',
  apiBaseURL: process.env.API_BASE_URL ?? '',
  timeout: 60_000,
  credentials: {
    username: process.env.STANDARD_USERNAME ?? 'standard_user',
    password: process.env.STANDARD_PASSWORD ?? 'secret_sauce',
  },
  apiAuthToken: process.env.API_AUTH_TOKEN,
};
