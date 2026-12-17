import { test, expect } from '@playwright/test';

test.describe('Shoppio Shipping Page & Delivery Estimator Tests', () => {

    test.beforeEach(async ({ page }) => {
        await page.goto('shipping.html');
    });

    test('should load shipping page correctly with header, breadcrumb, and layout sections', async ({ page }) => {
        await expect(page).toHaveTitle(/Shipping Information & Delivery Estimator - Shoppio/i);
        await expect(page.locator('.shipping-hero h1')).toHaveText('Shipping Information & Delivery Estimator');
        await expect(page.locator('#delivery-estimator-widget')).toBeVisible();
        await expect(page.locator('.tier-card')).toHaveCount(2);
        await expect(page.locator('.coverage-card')).toHaveCount(3);
    });

    test('should validate invalid pincode and display inline error message', async ({ page }) => {
        const pincodeInput = page.locator('#pincode-input');
        const calculateBtn = page.locator('#calculate-btn');
        const pincodeError = page.locator('#pincode-error');
        const resultContainer = page.locator('#estimator-result');

        // Enter invalid 4-digit pincode
        await pincodeInput.fill('1234');
        await calculateBtn.click();

        await expect(pincodeError).toBeVisible();
        await expect(pincodeError).toContainText('Please enter a valid 6-digit Indian PIN code');
        await expect(resultContainer).toBeHidden();

        // Enter invalid pincode starting with 0
        await pincodeInput.fill('012345');
        await calculateBtn.click();

        await expect(pincodeError).toBeVisible();
        await expect(pincodeError).toContainText('Please enter a valid 6-digit Indian PIN code');
        await expect(resultContainer).toBeHidden();
    });

    test('should calculate valid delivery estimate for Standard and Express shipping speeds', async ({ page }) => {
        const pincodeInput = page.locator('#pincode-input');
        const orderAmountInput = page.locator('#order-amount-input');
        const speedSelect = page.locator('#shipping-speed-select');
        const calculateBtn = page.locator('#calculate-btn');
        const pincodeError = page.locator('#pincode-error');
        const resultContainer = page.locator('#estimator-result');
        const deliveryDate = page.locator('#res-delivery-date');
        const shippingFee = page.locator('#res-shipping-fee');

        // Test Standard Shipping with order > ₹999 (Free shipping)
        await pincodeInput.fill('560001');
        await orderAmountInput.fill('1500');
        await speedSelect.selectOption('standard');
        await calculateBtn.click();

        await expect(pincodeError).toBeHidden();
        await expect(resultContainer).toBeVisible();
        await expect(deliveryDate).toContainText(/Business Days/i);
        await expect(shippingFee).toHaveText('FREE');

        // Test Standard Shipping with order <= ₹999 (₹99 shipping fee)
        await orderAmountInput.fill('500');
        await calculateBtn.click();

        await expect(resultContainer).toBeVisible();
        await expect(shippingFee).toContainText('99');

        // Test Express Shipping (₹199 flat fee)
        await speedSelect.selectOption('express');
        await calculateBtn.click();

        await expect(resultContainer).toBeVisible();
        await expect(deliveryDate).toContainText(/1-2 Business Days/i);
        await expect(shippingFee).toContainText('199');
    });
});
