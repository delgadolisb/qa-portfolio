import { expect, type Locator, type Page } from '@playwright/test';

/**
 * Page Object del carrito de Sauce Demo (sitio demo público).
 */
export class CartPage {
  readonly page: Page;
  readonly title: Locator;
  readonly itemNames: Locator;
  readonly checkoutButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.title = page.locator('[data-test="title"]');
    this.itemNames = page.locator('[data-test="inventory-item-name"]');
    this.checkoutButton = page.locator('[data-test="checkout"]');
  }

  async expectLoaded(): Promise<void> {
    await expect(this.page).toHaveURL(/\/cart\.html$/);
    await expect(this.title).toHaveText('Your Cart');
  }

  async expectItems(productNames: string[]): Promise<void> {
    await expect(this.itemNames).toHaveText(productNames);
  }

  async removeProduct(productName: string): Promise<void> {
    const item = this.page
      .locator('[data-test="inventory-item"]')
      .filter({ hasText: productName });
    await item.getByRole('button', { name: 'Remove' }).click();
    await expect(this.itemNames.filter({ hasText: productName })).toHaveCount(0);
  }

  async expectCheckoutAvailable(): Promise<void> {
    await expect(this.checkoutButton).toBeVisible();
    await expect(this.checkoutButton).toBeEnabled();
  }
}
