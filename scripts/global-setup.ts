import { FullConfig } from '@playwright/test';
import * as fs from 'fs';
import * as path from 'path';
import { getConfig } from '../config/env.config';
import { logger } from '../utils/logger.utils';

async function globalSetup(_config: FullConfig): Promise<void> {
  const env = getConfig();

  logger.info('=== Global Setup ===');
  logger.info(`Environment: ${env.name}`);
  logger.info(`Base URL:    ${env.baseURL}`);
  logger.info(`API URL:     ${env.apiBaseURL || '(not configured)'}`);

  const dirs = [
    path.resolve(process.cwd(), 'reports/allure-results'),
    path.resolve(process.cwd(), 'reports/playwright-report'),
    path.resolve(process.cwd(), 'auth'),
  ];
  for (const dir of dirs) {
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
      logger.debug(`Created directory: ${dir}`);
    }
  }

  // Optional: pre-warm a logged-in storage state for fast authenticated tests.
  // Enable by setting PRE_AUTH=true in .env. Then add `storageState: 'auth/storage-state.json'`
  // to the relevant project in playwright.config.ts.
  //
  // if (process.env.PRE_AUTH === 'true') {
  //   const browser = await chromium.launch();
  //   const ctx = await browser.newContext();
  //   const page = await ctx.newPage();
  //   const login = new LoginPage(page);
  //   await page.goto(env.baseURL);
  //   await login.login(env.credentials);
  //   await ctx.storageState({ path: 'auth/storage-state.json' });
  //   await browser.close();
  // }

  logger.info('Global setup complete.');
}

export default globalSetup;
