import { expect, type Page } from '@playwright/test';

export class CartPage {
  constructor(private readonly page: Page) {}

  async open(): Promise<void> {
    await this.page.locator('[data-test="nav-cart"]').click();
  }

  async setQuantity(productName: string, quantity: number): Promise<void> {
    const qtyInput = this.page
      .locator('tr', { hasText: productName })
      .locator('[data-test="product-quantity"]');
    await qtyInput.fill(String(quantity));
    await qtyInput.press('Enter');
  }

  async expectLine(productName: string, quantity: number): Promise<void> {
    const title = this.page.locator('[data-test="product-title"]', { hasText: productName });
    await expect(title).toHaveCount(1);

    const qtyInput = this.page.locator('[data-test="product-quantity"]');
    await expect(qtyInput).toHaveValue(String(quantity));
  }

  async expectLineTotalIsQuantityTimesUnitPrice(productName: string, quantity: number): Promise<void> {
    const row = this.page.locator('tr', { hasText: productName });
    const unitPriceText = await row.locator('[data-test="product-price"]').innerText();
    const unitPrice = Number(unitPriceText.replace(/[^0-9.]/g, ''));

    // Web-first: retries until the line total shows the expected amount.
    await expect(row.locator('[data-test="line-price"]')).toHaveText(
      `$${(unitPrice * quantity).toFixed(2)}`,
    );
  }
}
