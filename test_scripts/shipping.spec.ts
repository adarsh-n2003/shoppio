import { test, expect } from '@playwright/test';

test.describe('Shoppio Shipping Info & Delivery Estimator Page Tests', () => {

    test.beforeEach(async ({ page }) => {
        // Relies on baseURL configured in playwright.config.ts
        await page.goto('shipping.html');
    });

    test('should load shipping page correctly with header, breadcrumb, and estimator form', async ({ page }) => {
        await expect(page).toHaveTitle(/Shipping Info - Shoppio/i);
        await expect(page.locator('.shipping-title')).toHaveText('Shipping & Delivery Estimator');
        await expect(page.locator('#pincode-input')).toBeVisible();
        await expect(page.locator('#subtotal-input')).toBeVisible();
        await expect(page.locator('#calculate-btn')).toBeVisible();
        
        const tierCards = page.locator('.tier-card');
        const count = await tierCards.count();
        expect(count).toBeGreaterThan(0);
    });

    test('should display inline error message when invalid pincode is entered', async ({ page }) => {
        const pincodeInput = page.locator('#pincode-input');
        const calculateBtn = page.locator('#calculate-btn');
        const pincodeError = page.locator('#pincode-error');

        // Enter invalid 3-digit pincode
        await pincodeInput.fill('123');
        await calculateBtn.click();

        await expect(pincodeError).toBeVisible();
        await expect(pincodeError).toContainText('Please enter a valid 6-digit Indian pincode');
        await expect(page.locator('#estimator-result')).not.toBeVisible();
    });

    test('should calculate free standard shipping for subtotal >= ₹999', async ({ page }) => {
        const pincodeInput = page.locator('#pincode-input');
        const subtotalInput = page.locator('#subtotal-input');
        const calculateBtn = page.locator('#calculate-btn');

        await pincodeInput.fill('110001');
        await subtotalInput.fill('1200');
        await calculateBtn.click();

        await expect(page.locator('#estimator-result')).toBeVisible();
        await expect(page.locator('#pincode-output')).toHaveText('110001');
        await expect(page.locator('#shipping-fee-output')).toHaveText('FREE');
        await expect(page.locator('#delivery-date-output')).not.toBeEmpty();
        await expect(page.locator('#estimator-note')).toContainText('FREE');
    });

    test('should calculate ₹99 standard shipping fee for subtotal < ₹999', async ({ page }) => {
        const pincodeInput = page.locator('#pincode-input');
        const subtotalInput = page.locator('#subtotal-input');
        const calculateBtn = page.locator('#calculate-btn');

        await pincodeInput.fill('560001');
        await subtotalInput.fill('500');
        await calculateBtn.click();

        await expect(page.locator('#estimator-result')).toBeVisible();
        await expect(page.locator('#pincode-output')).toHaveText('560001');
        await expect(page.locator('#shipping-fee-output')).toHaveText('₹99');
        await expect(page.locator('#estimator-note')).toContainText('FREE Standard Shipping');
    });

    test('should calculate express shipping fee (₹199) and faster delivery timeline', async ({ page }) => {
        const pincodeInput = page.locator('#pincode-input');
        const expressRadio = page.locator('#speed-express');
        const calculateBtn = page.locator('#calculate-btn');

        await pincodeInput.fill('400001');
        await expressRadio.check();
        await calculateBtn.click();

        await expect(page.locator('#estimator-result')).toBeVisible();
        await expect(page.locator('#pincode-output')).toHaveText('400001');
        await expect(page.locator('#shipping-fee-output')).toHaveText('₹199');
        await expect(page.locator('#shipping-speed-output')).toContainText('Express');
    });
});
