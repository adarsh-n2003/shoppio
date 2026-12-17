import { test, expect } from '@playwright/test';

test.describe('Shoppio Shipping Info & Estimator Page Tests', () => {

    test.beforeEach(async ({ page }) => {
        await page.goto('shipping.html');
    });

    test('should load Shipping Info page layout and estimator form', async ({ page }) => {
        await expect(page).toHaveTitle(/Shipping Info & Delivery Estimator - Shoppio/i);
        await expect(page.locator('.shipping-header h1')).toHaveText('Shipping Information & Delivery Estimator');
        await expect(page.locator('#pincode-input')).toBeVisible();
        await expect(page.locator('#subtotal-input')).toBeVisible();
        await expect(page.locator('#speed-select')).toBeVisible();
        await expect(page.locator('#estimate-btn')).toBeVisible();
    });

    test('should show inline validation error for invalid PIN code', async ({ page }) => {
        const pincodeInput = page.locator('#pincode-input');
        const errorDiv = page.locator('#pincode-error');
        
        await pincodeInput.fill('123');
        await expect(errorDiv).toBeVisible();
        await expect(errorDiv).toContainText('valid 6-digit Indian PIN code');

        await page.locator('#estimate-btn').click();
        await expect(page.locator('#estimator-result')).toContainText('valid 6-digit Indian PIN code');
    });

    test('should calculate FREE Standard delivery for subtotal > ₹999', async ({ page }) => {
        await page.locator('#pincode-input').fill('110001');
        await page.locator('#subtotal-input').fill('1500');
        await page.locator('#speed-select').selectOption('standard');
        
        await page.locator('#estimate-btn').click();
        
        const resultAlert = page.locator('#estimator-result .result-alert');
        await expect(resultAlert).toHaveClass(/result-success/);
        await expect(resultAlert).toContainText('FREE Delivery Eligible!');
    });

    test('should calculate Standard delivery fee ₹99 for subtotal <= ₹999', async ({ page }) => {
        await page.locator('#pincode-input').fill('400001');
        await page.locator('#subtotal-input').fill('500');
        await page.locator('#speed-select').selectOption('standard');
        
        await page.locator('#estimate-btn').click();
        
        const resultAlert = page.locator('#estimator-result .result-alert');
        await expect(resultAlert).toHaveClass(/result-success/);
        await expect(resultAlert).toContainText('Standard Shipping Estimate');
        await expect(resultAlert).toContainText('Shipping Fee: ₹99');
    });

    test('should calculate Express delivery flat fee ₹199', async ({ page }) => {
        await page.locator('#pincode-input').fill('560001');
        await page.locator('#subtotal-input').fill('2000');
        await page.locator('#speed-select').selectOption('express');
        
        await page.locator('#estimate-btn').click();
        
        const resultAlert = page.locator('#estimator-result .result-alert');
        await expect(resultAlert).toHaveClass(/result-success/);
        await expect(resultAlert).toContainText('Express Shipping Estimate');
        await expect(resultAlert).toContainText('Shipping Fee: ₹199');
    });
});
