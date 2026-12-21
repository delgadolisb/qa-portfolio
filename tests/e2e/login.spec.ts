import { test } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { ProductsPage } from '../../pages/ProductsPage';

// Credenciales públicas del sitio demo Sauce Demo (sin datos reales).
const DEMO_PASSWORD = 'secret_sauce';

test.describe('Login en Sauce Demo', () => {
  test('login válido accede al catálogo de productos', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const productsPage = new ProductsPage(page);

    await loginPage.goto();
    await loginPage.login('standard_user', DEMO_PASSWORD);

    await productsPage.expectLoaded();
  });

  test('contraseña incorrecta muestra error y no accede', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.goto();
    await loginPage.login('standard_user', 'contrasena-incorrecta');

    await loginPage.expectErrorMessage(
      'Username and password do not match any user in this service',
    );
  });

  test('usuario bloqueado no puede acceder', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.goto();
    await loginPage.login('locked_out_user', DEMO_PASSWORD);

    await loginPage.expectErrorMessage('Sorry, this user has been locked out');
  });

  test('sin credenciales muestra error de usuario requerido', async ({ page }) => {
    const loginPage = new LoginPage(page);

    await loginPage.goto();
    await loginPage.login('', '');

    await loginPage.expectErrorMessage('Username is required');
  });
});
