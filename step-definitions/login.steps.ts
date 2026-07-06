import { createBdd } from 'playwright-bdd';
import { expect } from '@playwright/test';
import { test } from '../fixtures/test-fixtures';

const { Given, When, Then } = createBdd(test);

// ─── Background ─────────────────────────────────────────────────────────────

Given('I am on the SauceDemo login page', async ({ loginPage }) => {
  await loginPage.open();
});

// ─── When steps ─────────────────────────────────────────────────────────────

When('I enter the username {string}', async ({ loginPage }, username: string) => {
  await loginPage.usernameInput.fill(username);
});

When('I enter the password {string}', async ({ loginPage }, password: string) => {
  await loginPage.passwordInput.fill(password);
});

When('I click the Login button', async ({ loginPage }) => {
  await loginPage.loginButton.click();
});

// ─── Then steps ─────────────────────────────────────────────────────────────

Then('I should be redirected to the products page', async ({ page }) => {
  await page.waitForURL('**/inventory.html');
  await expect(page).toHaveURL(/inventory\.html/);
});

Then('the page title should be {string}', async ({ page }, title: string) => {
  await expect(page.locator('.title')).toHaveText(title);
});

Then('I should see the error message {string}', async ({ loginPage }, message: string) => {
  await expect(loginPage.errorMessage).toBeVisible();
  await expect(loginPage.errorMessage).toContainText(message);
});
