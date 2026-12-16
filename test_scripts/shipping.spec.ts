import { test, expect } from '@playwright/test';

test.describe('Shoppio Shipping Page & Delivery Estimator Tests', () => {

    test.beforeEach(async ({ page }) => {
        await page.goto('shipping.html');
    });

    test('should load shipping page correctly with header, estimator form, and footer', async ({ page }) => {
        await expect(page).toHaveTitle(/Shipping Info - Shoppio/i);
        await expect(page.locator('.shipping-hero h1')).toHaveText('Shipping & Delivery Estimator');
        await expect(page.locator('#estimator-card')).toBeVisible();
        await expect(page.locator('#pincode-input')).toBeVisible();
        await expect(page.locator('#shipping-speed-select')).toBeVisible();
        await expect(page.locator('#estimate-btn')).toBeVisible();
        
        const tierCards = page.locator('.tier-card');
        const coverageCards = page.locator('.coverage-card');
        expect(await tierCards.count()).toBeGreaterThan(0);
        expect(await coverageCards.count()).toBeGreaterThan(0);
        await expect(page.locator('.footer')).toBeVisible();
    });

    test('should display inline validation error for invalid pincode', async ({ page }) => {
        const pincodeInput = page.locator('#pincode-input');
        const estimateBtn = page.locator('#estimate-btn');
        const errorMsg = page.locator('#pincode-error-msg');
        const resultCard = page.locator('#estimate-result');

        // Enter invalid pincode
        await pincodeInput.fill('123');
        await estimateBtn.click();

        await expect(errorMsg).toBeVisible();
        await expect(errorMsg).toContainText('Please enter a valid 6-digit Indian PIN code');
        await expect(resultCard).not.toBeVisible();
    });

    test('should calculate delivery estimate and shipping fee for valid pincode', async ({ page }) => {
        const pincodeInput = page.locator('#pincode-input');
        const speedSelect = page.locator('#shipping-speed-select');
        const orderAmountInput = page.locator('#order-amount-input');
        const estimateBtn = page.locator('#estimate-btn');
        const resultCard = page.locator('#estimate-result');

        // Test Standard Delivery
        await pincodeInput.fill('560001');
        await speedSelect.selectOption('standard');
        await orderAmountInput.fill('1200');
        await estimateBtn.click();

        await expect(resultCard).toBeVisible();
        await expect(page.locator('#res-pincode')).toHaveText('560001');
        await expect(page.locator('#res-speed')).toContainText('Standard Delivery');
        await expect(page.locator('#res-fee')).toContainText('FREE');
        await expect(page.locator('#res-date')).not.toHaveText('-');

        // Test Express Delivery
        await speedSelect.selectOption('express');
        await estimateBtn.click();

        await expect(resultCard).toBeVisible();
        await expect(page.locator('#res-speed')).toContainText('Express Delivery');
        await expect(page.locator('#res-fee')).toContainText('₹199');
    });
});