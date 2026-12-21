import { test, expect } from '@playwright/test';

test.describe('Shoppio Deals & Promo Code Center Page Tests', () => {

    test.beforeEach(async ({ page }) => {
        await page.goto('coupons.html');
    });

    test('should load Deals & Coupons page layout, cards, and form', async ({ page }) => {
        await expect(page).toHaveTitle(/Deals & Promo Code Center - Shoppio/i);
        await expect(page.locator('.page-banner h1')).toHaveText('Deals & Promo Code Center');
        await expect(page.locator('.coupons-grid')).toBeVisible();
        await expect(page.locator('#coupon-code-input')).toBeVisible();
        await expect(page.locator('#coupon-subtotal-input')).toBeVisible();
        await expect(page.locator('#calculate-coupon-btn')).toBeVisible();
    });

    test('should filter promo cards by category button', async ({ page }) => {
        const electronicsCard = page.locator('.coupon-card[data-category="Electronics"]');
        const electronicsFilterBtn = page.locator('.coupon-filter-btn[data-filter="Electronics"]');

        await electronicsFilterBtn.click();
        await expect(electronicsFilterBtn).toHaveClass(/active/);
        await expect(electronicsCard).toBeVisible();
    });

    test('should display inline error for expired code OLDFEST20', async ({ page }) => {
        await page.locator('#coupon-code-input').fill('OLDFEST20');
        await page.locator('#coupon-subtotal-input').fill('1000');

        await page.locator('#calculate-coupon-btn').click();

        const resultContainer = page.locator('#coupon-calculator-result');
        await expect(resultContainer).toBeVisible();
        await expect(resultContainer).toHaveClass(/alert-error/);
        await expect(resultContainer).toContainText('has expired');
    });

    test('should calculate valid discount for SAVE10', async ({ page }) => {
        await page.locator('#coupon-code-input').fill('SAVE10');
        await page.locator('#coupon-subtotal-input').fill('1500');

        await page.locator('#calculate-coupon-btn').click();

        const resultContainer = page.locator('#coupon-calculator-result');
        await expect(resultContainer).toBeVisible();
        await expect(resultContainer).toHaveClass(/alert-success/);
        await expect(resultContainer).toContainText('SAVE10 Applied!');
        await expect(resultContainer).toContainText('₹150');
    });
});
