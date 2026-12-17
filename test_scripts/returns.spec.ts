import { test, expect } from '@playwright/test';

test.describe('Shoppio Returns Policy & Eligibility Checker Tests', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('returns.html');
  });

  test('should display page title, breadcrumb and policy overview', async ({ page }) => {
    await expect(page.locator('h1')).toContainText('Returns & Refund Policy');
    await expect(page.locator('.breadcrumb')).toContainText('Returns Policy');
    await expect(page.locator('.policy-overview')).toBeVisible();
  });

  test('should validate invalid Order ID format', async ({ page }) => {
    const orderInput = page.locator('#returns-order-id');
    const submitBtn = page.locator('#returns-checker-form button[type="submit"]');
    const errorMsg = page.locator('#order-id-error');

    await orderInput.fill('INVALID123');
    await submitBtn.click();

    await expect(errorMsg).toBeVisible();
    await expect(errorMsg).toContainText('Invalid Order ID format');
  });

  test('should verify eligible return for electronics within 7 days', async ({ page }) => {
    await page.fill('#returns-order-id', 'SHP250112345');
    await page.fill('#returns-days-delivery', '5');
    await page.selectOption('#returns-category', 'Electronics');
    await page.click('#returns-checker-form button[type="submit"]');

    const resultBox = page.locator('#returns-eligibility-result');
    await expect(resultBox).toBeVisible();
    await expect(resultBox.locator('.badge-eligible')).toContainText('Eligible for Return');
  });

  test('should verify ineligible return for electronics past 7 days', async ({ page }) => {
    await page.fill('#returns-order-id', 'SHP250112345');
    await page.fill('#returns-days-delivery', '10');
    await page.selectOption('#returns-category', 'Electronics');
    await page.click('#returns-checker-form button[type="submit"]');

    const resultBox = page.locator('#returns-eligibility-result');
    await expect(resultBox).toBeVisible();
    await expect(resultBox.locator('.badge-ineligible')).toContainText('Ineligible for Return');
  });

  test('should flag opened innerwear as ineligible', async ({ page }) => {
    await page.fill('#returns-order-id', 'SHP250112345');
    await page.fill('#returns-days-delivery', '2');
    await page.selectOption('#returns-category', 'Clothing');
    await page.check('#flag-opened-innerwear');
    await page.click('#returns-checker-form button[type="submit"]');

    const resultBox = page.locator('#returns-eligibility-result');
    await expect(resultBox).toBeVisible();
    await expect(resultBox.locator('.badge-ineligible')).toContainText('Ineligible for Return');
  });
});
