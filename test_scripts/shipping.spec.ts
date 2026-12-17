import { test, expect } from '@playwright/test';

test.describe('Shoppio Shipping Info & Delivery Estimator Tests', () => {

    test.beforeEach(async ({ page }) => {
        // Relies on baseURL configured in playwright.config.ts
        await page.goto('shipping.html');
    });

    test('should load shipping page correctly with layout and estimator form', async ({ page }) => {
        await expect(page).toHaveTitle(/Shipping Info & Delivery Estimator - Shoppio/i);
        await expect(page.locator('.shipping-hero h1')).toHaveText('Shipping Info & Delivery Estimator');
        await expect(page.locator('#shipping-estimator-form')).toBeVisible();
        await expect(page.locator('#pincode-input')).toBeVisible();
        await expect(page.locator('#estimate-btn')).toBeVisible();
    });

    test('should show inline validation error for invalid pincode', async ({ page }) => {
        const pincodeInput = page.locator('#pincode-input');
        const estimateBtn = page.locator('#estimate-btn');
        const pincodeError = page.locator('#pincode-error');

        // Test with invalid short pincode
        await pincodeInput.fill('123');
        await estimateBtn.click();

        await expect(pincodeError).toBeVisible();
        await expect(pincodeError).toContainText('Please enter a valid 6-digit Indian PIN code');
        await expect(page.locator('#estimator-result')).not.toBeVisible();
    });

    test('should calculate valid delivery estimate for standard shipping over ₹999', async ({ page }) => {
        const pincodeInput = page.locator('#pincode-input');
        const orderAmountInput = page.locator('#order-amount-input');
        const shippingSpeedSelect = page.locator('#shipping-speed');
        const estimateBtn = page.locator('#estimate-btn');

        await pincodeInput.fill('110001');
        await orderAmountInput.fill('1200');
        await shippingSpeedSelect.selectOption('standard');
        await estimateBtn.click();

        await expect(page.locator('#estimator-result')).toBeVisible();
        await expect(page.locator('#estimated-fee')).toHaveText('FREE');
        await expect(page.locator('#estimated-date')).not.toHaveText('--');
    });

    test('should calculate valid delivery fee for standard shipping under ₹999', async ({ page }) => {
        const pincodeInput = page.locator('#pincode-input');
        const orderAmountInput = page.locator('#order-amount-input');
        const shippingSpeedSelect = page.locator('#shipping-speed');
        const estimateBtn = page.locator('#estimate-btn');

        await pincodeInput.fill('110001');
        await orderAmountInput.fill('500');
        await shippingSpeedSelect.selectOption('standard');
        await estimateBtn.click();

        await expect(page.locator('#estimator-result')).toBeVisible();
        await expect(page.locator('#estimated-fee')).toContainText('99');
    });

    test('should calculate express shipping fee and estimated date', async ({ page }) => {
        const pincodeInput = page.locator('#pincode-input');
        const shippingSpeedSelect = page.locator('#shipping-speed');
        const estimateBtn = page.locator('#estimate-btn');

        await pincodeInput.fill('400001');
        await shippingSpeedSelect.selectOption('express');
        await estimateBtn.click();

        await expect(page.locator('#estimator-result')).toBeVisible();
        await expect(page.locator('#estimated-fee')).toContainText('199');
        await expect(page.locator('#estimated-speed')).toContainText('Express Shipping');
    });
});
