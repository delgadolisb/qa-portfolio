import { expect, test } from '@playwright/test';
import { CartPage } from '../../pages/CartPage';
import { LoginPage } from '../../pages/LoginPage';
import { ProductsPage } from '../../pages/ProductsPage';

// Credenciales públicas del sitio demo Sauce Demo (sin datos reales).
test.describe('Catálogo y carrito en Sauce Demo', () => {
  let productsPage: ProductsPage;
  let cartPage: CartPage;

  test.beforeEach(async ({ page }) => {
    const loginPage = new LoginPage(page);
    productsPage = new ProductsPage(page);
    cartPage = new CartPage(page);

    await loginPage.goto();
    await loginPage.login('standard_user', 'secret_sauce');
    await productsPage.expectLoaded();
  });

  test('agregar Backpack y Bike Light muestra contador 2 y ambos en el carrito', async () => {
    await productsPage.addProductToCart('Sauce Labs Backpack');
    await productsPage.addProductToCart('Sauce Labs Bike Light');
    await productsPage.expectCartCount(2);

    await productsPage.openCart();
    await cartPage.expectLoaded();
    await cartPage.expectItems(['Sauce Labs Backpack', 'Sauce Labs Bike Light']);
    await cartPage.expectCheckoutAvailable();
  });

  test('quitar Onesie del carrito lo deja vacío', async () => {
    await productsPage.addProductToCart('Sauce Labs Onesie');
    await productsPage.expectCartCount(1);

    await productsPage.openCart();
    await cartPage.expectLoaded();
    await cartPage.expectItems(['Sauce Labs Onesie']);

    await cartPage.removeProduct('Sauce Labs Onesie');
    await cartPage.expectItems([]);
    await productsPage.expectCartCount(0);
  });

  test('ordenar por precio de menor a mayor', async () => {
    await productsPage.sortBy('lohi');

    const prices = await productsPage.productPricesInOrder();
    const sortedPrices = [...prices].sort((a, b) => a - b);

    expect(prices.length).toBeGreaterThan(0);
    expect(prices).toEqual(sortedPrices);
  });

  test('ordenar por nombre de Z a A', async () => {
    await productsPage.sortBy('za');

    const names = await productsPage.productNamesInOrder();
    const sortedNames = [...names].sort((a, b) => b.localeCompare(a));

    expect(names.length).toBeGreaterThan(0);
    expect(names).toEqual(sortedNames);
  });
});
