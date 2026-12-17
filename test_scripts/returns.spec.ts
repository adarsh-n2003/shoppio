import { test, expect } from '@playwright/test';

test.describe('Shoppio Returns Policy & Checker Page Tests', () => {

    test.beforeEach(async ({ page }) => {
        await page.goto('returns.html');
    });

    test('should load Returns Policy page layout and checker form', async ({ page }) => {
        await expect(page).toHaveTitle(/Returns Policy - Shoppio/i);
        await expect(page.locator('.returns-header h1')).toHaveText('Returns & Exchanges Policy');
        await expect(page.locator('#order-id-input')).toBeVisible();
        await expect(page.locator('#days-input')).toBeVisible();
        await expect(page.locator('#category-select')).toBeVisible();
        await expect(page.locator('#check-btn')).toBeVisible();
    });

    test('should show inline validation error for invalid Order ID format', async ({ page }) => {
        const orderInput = page.locator('#order-id-input');
        const errorDiv = page.locator('#order-id-error');
        
        await orderInput.fill('INVALID123');
        await expect(errorDiv).toBeVisible();
        await expect(errorDiv).toContainText('Invalid Order ID format');

        await page.locator('#check-btn').click();
        await expect(page.locator('#checker-result')).toContainText('Invalid Order ID format');
    });

    test('should evaluate eligible return for valid Electronics within 7 days', async ({ page }) => {
        await page.locator('#order-id-input').fill('SHP250112345');
        await page.locator('#days-input').fill('5');
        await page.locator('#category-select').selectOption('Electronics');
        
        await page.locator('#check-btn').click();
        
        const resultAlert = page.locator('#checker-result .result-alert');
        await expect(resultAlert).toHaveClass(/result-success/);
        await expect(resultAlert).toContainText('Eligible for Return!');
    });

    test('should evaluate ineligible return for Electronics past 7 days', async ({ page }) => {
        await page.locator('#order-id-input').fill('SHP250112345');
        await page.locator('#days-input').fill('10');
        await page.locator('#category-select').selectOption('Electronics');
        
        await page.locator('#check-btn').click();
        
        const resultAlert = page.locator('#checker-result .result-alert');
        await expect(resultAlert).toHaveClass(/result-danger/);
        await expect(resultAlert).toContainText('Electronics must be returned within 7 days');
    });

    test('should evaluate ineligible return for opened innerwear', async ({ page }) => {
        await page.locator('#order-id-input').fill('SHP250112345');
        await page.locator('#days-input').fill('2');
        await page.locator('#category-select').selectOption('Clothing');
        await page.locator('#opened-innerwear-check').check();
        
        await page.locator('#check-btn').click();
        
        const resultAlert = page.locator('#checker-result .result-alert');
        await expect(resultAlert).toHaveClass(/result-danger/);
        await expect(resultAlert).toContainText('Opened innerwear items are non-returnable');
    });
});
