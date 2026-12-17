import { test, expect } from '@playwright/test';

test.describe('Shoppio Shipping & Delivery Estimator Page Tests', () => {

    test.beforeEach(async ({ page }) => {
        await page.goto('shipping.html');
    });

    test('should load Shipping Info page layout and estimator form', async ({ page }) => {
        await expect(page).toHaveTitle(/Shipping Information & Delivery Estimator - Shoppio/i);
        await expect(page.locator('.page-banner h1')).toHaveText('Shipping & Delivery Information');
        await expect(page.locator('#pincode-input')).toBeVisible();
        await expect(page.locator('#subtotal-input')).toBeVisible();
        await expect(page.locator('#speed-select')).toBeVisible();
        await expect(page.locator('#estimate-btn')).toBeVisible();
    });

    test('should show inline validation error for invalid PIN code', async ({ page }) => {
        const pincodeInput = page.locator('#pincode-input');
        const errorSpan = page.locator('#pincode-error');

        await pincodeInput.fill('12345');
        await expect(errorSpan).toBeVisible();
        await expect(errorSpan).toContainText('valid 6-digit Indian PIN code');

        await page.locator('#estimate-btn').click();
        await expect(page.locator('#estimator-result')).not.toBeVisible();
    });

    test('should calculate free Standard shipping for subtotal over ₹999', async ({ page }) => {
        await page.locator('#pincode-input').fill('110001');
        await page.locator('#subtotal-input').fill('1500');
        await page.locator('#speed-select').selectOption('standard');

        await page.locator('#estimate-btn').click();

        const resultContainer = page.locator('#estimator-result');
        await expect(resultContainer).toBeVisible();
        await expect(resultContainer).toHaveClass(/alert-success/);
        await expect(resultContainer).toContainText('Standard Delivery (4 Days)');
        await expect(resultContainer).toContainText('FREE');
        await expect(resultContainer).toContainText('PIN 110001');
    });

    test('should calculate ₹199 flat fee for Express shipping', async ({ page }) => {
        await page.locator('#pincode-input').fill('400001');
        await page.locator('#subtotal-input').fill('500');
        await page.locator('#speed-select').selectOption('express');

        await page.locator('#estimate-btn').click();

        const resultContainer = page.locator('#estimator-result');
        await expect(resultContainer).toBeVisible();
        await expect(resultContainer).toHaveClass(/alert-success/);
        await expect(resultContainer).toContainText('Express Delivery (2 Days)');
        await expect(resultContainer).toContainText('₹199');
    });
});
