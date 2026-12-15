import { test, expect } from '@playwright/test';

test.describe('Shoppio Shipping Page & Delivery Estimator Tests', () => {

    test.beforeEach(async ({ page }) => {
        await page.goto('shipping.html');
    });

    test('should load Shipping Info page correctly with layout and estimator widget', async ({ page }) => {
        await expect(page).toHaveTitle(/Shipping Info - Shoppio/i);
        await expect(page.locator('.shipping-header h1')).toContainText('Shipping & Delivery Information');
        await expect(page.locator('#pincode-input')).toBeVisible();
        await expect(page.locator('#estimate-btn')).toBeVisible();
        await expect(page.locator('.tier-card')).toHaveCount(2);
    });

    test('should display error message for invalid pincode', async ({ page }) => {
        const pincodeInput = page.locator('#pincode-input');
        const estimateBtn = page.locator('#estimate-btn');
        const pincodeError = page.locator('#pincode-error');

        await pincodeInput.fill('12345');
        await estimateBtn.click();

        await expect(pincodeError).toBeVisible();
        await expect(page.locator('#estimator-result')).not.toBeVisible();
    });

    test('should calculate delivery estimate for valid pincode with standard free shipping', async ({ page }) => {
        const pincodeInput = page.locator('#pincode-input');
        const orderAmount = page.locator('#order-amount');
        const estimateBtn = page.locator('#estimate-btn');
        const resultBox = page.locator('#estimator-result');

        await pincodeInput.fill('400001');
        await orderAmount.fill('1500');
        await estimateBtn.click();

        await expect(resultBox).toBeVisible();
        await expect(page.locator('#shipping-fee-text')).toContainText('FREE');
        await expect(page.locator('#estimated-date')).not.toBeEmpty();
    });

    test('should calculate delivery estimate for valid pincode with express shipping', async ({ page }) => {
        const pincodeInput = page.locator('#pincode-input');
        const shippingSpeed = page.locator('#shipping-speed');
        const estimateBtn = page.locator('#estimate-btn');
        const resultBox = page.locator('#estimator-result');

        await pincodeInput.fill('400001');
        await shippingSpeed.selectOption('express');
        await estimateBtn.click();

        await expect(resultBox).toBeVisible();
        await expect(page.locator('#shipping-fee-text')).toContainText('199');
        await expect(page.locator('#estimated-date')).not.toBeEmpty();
    });
});
