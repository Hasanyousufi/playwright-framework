import { FullConfig } from '@playwright/test';
import { logger } from '../utils/logger.utils';

async function globalTeardown(_config: FullConfig): Promise<void> {
  logger.info('=== Global Teardown ===');
  logger.info('Run finished. Reports available under ./reports');
}

export default globalTeardown;
