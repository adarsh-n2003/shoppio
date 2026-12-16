import { test, expect } from '@playwright/test';

test.describe('Shoppio Shipping Page & Delivery Estimator Tests', () => {

    test.beforeEach(async ({ page }) => {
        await page.goto('shipping.html');
    });

    test('should load shipping page correctly with layout and estimator widget', async ({ page }) => {
        await expect(page).toHaveTitle(/Shipping Information - Shoppio/i);
        await expect(page.locator('.shipping-title')).toHaveText('Shipping & Delivery');
        await expect(page.locator('#delivery-estimator')).toBeVisible();
        await expect(page.locator('#pincode-input')).toBeVisible();
        await expect(page.locator('#shipping-speed')).toBeVisible();
        await expect(page.locator('#estimate-btn')).toBeVisible();
    });

    test('should display inline validation error for an invalid pincode', async ({ page }) => {
        const pincodeInput = page.locator('#pincode-input');
        const estimateBtn = page.locator('#estimate-btn');
        const pincodeError = page.locator('#pincode-error');

        // Test with invalid short pincode
        await pincodeInput.fill('123');
        await estimateBtn.click();
        await expect(pincodeError).toBeVisible();
        await expect(pincodeError).toHaveText(/Please enter a valid 6-digit Indian pincode/i);

        // Test with invalid pincode starting with 0
        await pincodeInput.fill('012345');
        await estimateBtn.click();
        await expect(pincodeError).toBeVisible();
    });

    test('should calculate valid delivery estimate and display fee details', async ({ page }) => {
        const pincodeInput = page.locator('#pincode-input');
        const speedSelect = page.locator('#shipping-speed');
        const orderAmountInput = page.locator('#order-amount');
        const estimateBtn = page.locator('#estimate-btn');
        const resultContainer = page.locator('#estimate-result');
        const deliveryDateEl = page.locator('#delivery-date');
        const shippingFeeEl = page.locator('#shipping-fee');

        // Fill valid pincode and standard shipping with order > ₹999
        await pincodeInput.fill('560001');
        await orderAmountInput.fill('1500');
        await speedSelect.selectOption('standard');
        await estimateBtn.click();

        await expect(resultContainer).toBeVisible();
        await expect(deliveryDateEl).not.toBeEmpty();
        await expect(shippingFeeEl).toContainText('FREE');

        // Test Express Shipping
        await speedSelect.selectOption('express');
        await estimateBtn.click();

        await expect(resultContainer).toBeVisible();
        await expect(shippingFeeEl).toContainText('₹199');
    });
});
