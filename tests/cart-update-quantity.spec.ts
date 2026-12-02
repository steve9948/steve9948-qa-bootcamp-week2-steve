import { test, expect } from '@playwright/test';
import { ProductPage } from '../pages/product.page';
import { CartPage } from '../pages/cart.page';

test('changing the cart quantity to 2 updates the Combination Pliers line total', async ({ page }) => {
  const product = new ProductPage(page);
  const cart = new CartPage(page);

  await product.open('Combination Pliers');
  await product.addToCart();
  await expect(page.getByRole('alert', { name: 'Product added to shopping cart.' })).toBeVisible();

  await cart.open();
  await cart.expectLine('Combination Pliers', 1);

  await cart.setQuantity('Combination Pliers', 2);
  await expect(page.getByRole('alert', { name: 'Product quantity updated.' })).toBeVisible();

  await cart.expectLine('Combination Pliers', 2);
  await cart.expectLineTotalIsQuantityTimesUnitPrice('Combination Pliers', 2);
});
