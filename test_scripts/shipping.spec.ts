import { test, expect } from '@playwright/test';

test.describe('Shoppio Shipping Info & Delivery Estimator Page Tests', () => {

    test.beforeEach(async ({ page }) => {
        // Relies on baseURL configured in playwright.config.ts
        await page.goto('shipping.html');
    });

    test('should load Shipping Info page correctly with layout and form elements', async ({ page }) => {
        await expect(page).toHaveTitle(/Shipping & Delivery - Shoppio/i);
        await expect(page.locator('.page-title')).toHaveText('Shipping & Delivery');
        await expect(page.locator('#estimator-form')).toBeVisible();
        await expect(page.locator('#pincode-input')).toBeVisible();
        await expect(page.locator('#subtotal-input')).toBeVisible();
        await expect(page.locator('#shipping-speed-select')).toBeVisible();
        await expect(page.locator('#calculate-btn')).toBeVisible();

        const infoCards = page.locator('.info-card');
        await expect(infoCards.first()).toBeVisible();
        const cardCount = await infoCards.count();
        expect(cardCount).toBeGreaterThan(0);
    });

    test('should display inline validation error for invalid 5-digit PIN code', async ({ page }) => {
        const pincodeInput = page.locator('#pincode-input');
        const calculateBtn = page.locator('#calculate-btn');
        const errorMsg = page.locator('#pincode-error');
        const resultBox = page.locator('#estimate-result');

        await pincodeInput.fill('12345');
        await calculateBtn.click();

        await expect(errorMsg).toBeVisible();
        await expect(resultBox).not.toBeVisible();
    });

    test('should calculate FREE standard shipping estimate for valid pincode and subtotal > 999', async ({ page }) => {
        const pincodeInput = page.locator('#pincode-input');
        const subtotalInput = page.locator('#subtotal-input');
        const speedSelect = page.locator('#shipping-speed-select');
        const calculateBtn = page.locator('#calculate-btn');
        const resultBox = page.locator('#estimate-result');
        const feeDisplay = page.locator('#shipping-fee');
        const notesDisplay = page.locator('#shipping-notes');

        await pincodeInput.fill('560001');
        await subtotalInput.fill('1200');
        await speedSelect.selectOption('standard');
        await calculateBtn.click();

        await expect(resultBox).toBeVisible();
        await expect(feeDisplay).toHaveText('FREE');
        await expect(notesDisplay).toContainText('Free standard shipping applied');
    });

    test('should calculate express shipping estimate with ₹199 flat fee', async ({ page }) => {
        const pincodeInput = page.locator('#pincode-input');
        const speedSelect = page.locator('#shipping-speed-select');
        const calculateBtn = page.locator('#calculate-btn');
        const resultBox = page.locator('#estimate-result');
        const feeDisplay = page.locator('#shipping-fee');
        const notesDisplay = page.locator('#shipping-notes');

        await pincodeInput.fill('110001');
        await speedSelect.selectOption('express');
        await calculateBtn.click();

        await expect(resultBox).toBeVisible();
        await expect(feeDisplay).toHaveText('₹199');
        await expect(notesDisplay).toContainText('Express shipping flat fee of ₹199 applied');
    });
});
