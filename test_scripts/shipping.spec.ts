import { test, expect } from '@playwright/test';

test.describe('Shoppio Shipping Info & Delivery Estimator Page Tests', () => {

    test.beforeEach(async ({ page }) => {
        await page.goto('shipping.html');
    });

    test('should load shipping page layout correctly with title and sections', async ({ page }) => {
        await expect(page).toHaveTitle(/Shipping Info - Shoppio/i);
        await expect(page.locator('.shipping-hero h1')).toHaveText('Shipping Info & Delivery Estimator');
        await expect(page.locator('#shipping-estimator-form')).toBeVisible();
        await expect(page.locator('#pincode-input')).toBeVisible();
        await expect(page.locator('#speed-select')).toBeVisible();
        await expect(page.locator('.shipping-card').first()).toBeVisible();
        await expect(page.locator('.timeline-step').first()).toBeVisible();
        await expect(page.locator('.coverage-card').first()).toBeVisible();
    });

    test('should show inline validation error for invalid pincode', async ({ page }) => {
        const pincodeInput = page.locator('#pincode-input');
        const calculateBtn = page.locator('#calculate-btn');
        const errorMessage = page.locator('#pincode-error');
        const resultCard = page.locator('#estimate-result');

        // Test short/invalid pincode
        await pincodeInput.fill('12345');
        await calculateBtn.click();

        await expect(errorMessage).toBeVisible();
        await expect(errorMessage).toHaveText('Please enter a valid 6-digit Indian pincode');
        await expect(resultCard).not.toBeVisible();

        // Test invalid leading zero pincode
        await pincodeInput.fill('012345');
        await calculateBtn.click();

        await expect(errorMessage).toBeVisible();
        await expect(errorMessage).toHaveText('Please enter a valid 6-digit Indian pincode');
        await expect(resultCard).not.toBeVisible();
    });

    test('should calculate delivery estimate for valid pincode with Standard Free shipping', async ({ page }) => {
        const pincodeInput = page.locator('#pincode-input');
        const speedSelect = page.locator('#speed-select');
        const amountInput = page.locator('#order-amount-input');
        const calculateBtn = page.locator('#calculate-btn');
        const resultCard = page.locator('#estimate-result');

        await pincodeInput.fill('560001');
        await speedSelect.selectOption('standard');
        await amountInput.fill('1200');
        await calculateBtn.click();

        await expect(resultCard).toBeVisible();
        await expect(page.locator('#pincode-display')).toHaveText('560001');
        await expect(page.locator('#shipping-fee-text')).toHaveText('FREE');
        await expect(page.locator('#delivery-date-text')).not.toBeEmpty();
    });

    test('should calculate delivery estimate for Standard shipping fee under threshold and Express shipping', async ({ page }) => {
        const pincodeInput = page.locator('#pincode-input');
        const speedSelect = page.locator('#speed-select');
        const amountInput = page.locator('#order-amount-input');
        const calculateBtn = page.locator('#calculate-btn');
        const resultCard = page.locator('#estimate-result');

        // Standard shipping with order <= 999
        await pincodeInput.fill('110001');
        await speedSelect.selectOption('standard');
        await amountInput.fill('500');
        await calculateBtn.click();

        await expect(resultCard).toBeVisible();
        await expect(page.locator('#shipping-fee-text')).toHaveText(/₹\s*99/);

        // Express shipping
        await speedSelect.selectOption('express');
        await calculateBtn.click();

        await expect(resultCard).toBeVisible();
        await expect(page.locator('#shipping-fee-text')).toHaveText(/₹\s*199/);
        await expect(page.locator('#shipping-speed-display')).toContainText('Express');
    });
});
