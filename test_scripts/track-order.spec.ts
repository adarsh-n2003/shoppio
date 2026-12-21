import { test, expect } from '@playwright/test';

test.describe('Shoppio Order Tracking Page Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/track-order.html');
  });

  test('should load track order page correctly', async ({ page }) => {
    await expect(page).toHaveTitle(/Track Order - Shoppio/);
    await expect(page.locator('h1')).toContainText('Track Your Package');
  });

  test('should show validation error for invalid Order ID', async ({ page }) => {
    await page.fill('#order-id-input', 'INVALID123');
    await page.fill('#email-input', 'user@example.com');
    await page.click('#track-btn');

    await expect(page.locator('#order-id-error')).toBeVisible();
    await expect(page.locator('#order-id-error')).toContainText('Invalid Order ID format');
  });

  test('should display tracking timeline when using sample order quick-fill', async ({ page }) => {
    await page.click('button[data-order="SHP250112345"]');
    
    await expect(page.locator('#tracking-results')).toBeVisible();
    await expect(page.locator('#result-order-id')).toContainText('SHP250112345');
    await expect(page.locator('#result-status-badge')).toContainText('In Transit');
    await expect(page.locator('.timeline-step').first()).toBeVisible();
  });

  test('should show order not found alert for unknown valid Order ID', async ({ page }) => {
    await page.fill('#order-id-input', 'SHP000000000');
    await page.fill('#email-input', 'user@example.com');
    await page.click('#track-btn');

    await expect(page.locator('#general-error')).toBeVisible();
    await expect(page.locator('#general-error')).toContainText('Order not found');
  });
});
