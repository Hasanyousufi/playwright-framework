import { test, expect } from '../../fixtures/test-fixtures';
import { validUser } from '../../test-data/login.data';
import { defaultCheckoutInfo } from '../../test-data/payment.data';
import { SUCCESS_MESSAGES } from '../../constants/messages';
import { attachScreenshot } from '../../utils/screenshot.utils';

test.describe('E2E — Purchase Flow', () => {
  test('user can complete a purchase end-to-end', async (
    { page, loginPage, dashboardPage, cartPage, checkoutPage, logger },
    testInfo
  ) => {
    const itemUnderTest = 'Sauce Labs Backpack';

    await test.step('Log in with valid credentials', async () => {
      await loginPage.open();
      await loginPage.login(validUser);
      await dashboardPage.waitUntilLoaded();
      await attachScreenshot(page, testInfo, '01-inventory-loaded');
    });

    await test.step(`Add "${itemUnderTest}" to cart`, async () => {
      await dashboardPage.addItemToCart(itemUnderTest);
      const count = await dashboardPage.getCartCount();
      logger.info(`Cart badge count: ${count}`);
      expect(count).toBe(1);
    });

    await test.step('Open the cart and verify item present', async () => {
      await dashboardPage.openCart();
      await cartPage.waitUntilLoaded();
      const items = await cartPage.getItemNames();
      expect(items).toContain(itemUnderTest);
      await attachScreenshot(page, testInfo, '02-cart');
    });

    await test.step('Proceed to checkout and submit shipping info', async () => {
      await cartPage.proceedToCheckout();
      await checkoutPage.fillCheckoutForm(defaultCheckoutInfo);
      await checkoutPage.clickContinue();
    });

    await test.step('Finish the order', async () => {
      await checkoutPage.clickFinish();
      const header = await checkoutPage.getConfirmationHeader();
      expect(header).toBe(SUCCESS_MESSAGES.ORDER_COMPLETE_HEADER);
      await attachScreenshot(page, testInfo, '03-order-complete');
    });
  });
});
