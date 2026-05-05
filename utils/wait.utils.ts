import { Locator, Page } from '@playwright/test';
import { TIMEOUTS } from '../constants/timeouts';

export async function waitForElementVisible(
  locator: Locator,
  timeout: number = TIMEOUTS.EXPLICIT_WAIT
): Promise<void> {
  await locator.waitFor({ state: 'visible', timeout });
}

export async function waitForElementHidden(
  locator: Locator,
  timeout: number = TIMEOUTS.EXPLICIT_WAIT
): Promise<void> {
  await locator.waitFor({ state: 'hidden', timeout });
}

export async function waitForUrlContains(
  page: Page,
  fragment: string,
  timeout: number = TIMEOUTS.EXPLICIT_WAIT
): Promise<void> {
  await page.waitForURL((url) => url.toString().includes(fragment), { timeout });
}

export async function waitForNetworkIdle(
  page: Page,
  timeout: number = TIMEOUTS.NETWORK_IDLE
): Promise<void> {
  await page.waitForLoadState('networkidle', { timeout });
}
