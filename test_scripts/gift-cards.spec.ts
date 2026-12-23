import { test, expect } from '@playwright/test';

test.describe('Shoppio E-Gift Cards Page E2E Tests', () => {

    test.beforeEach(async ({ page }) => {
        await page.goto('gift-cards.html');
    });

    test('should load E-Gift Cards page layout, customiser, and balance checker', async ({ page }) => {
        await expect(page).toHaveTitle(/E-Gift Cards - Shoppio/i);
        await expect(page.locator('.giftcards-hero h1')).toHaveText('Shoppio E-Gift Cards');
        await expect(page.locator('#giftcard-customiser-form')).toBeVisible();
        await expect(page.locator('#preview-card')).toBeVisible();
        await expect(page.locator('#giftcard-balance-form')).toBeVisible();
    });

    test('should update live preview when user types recipient name and message', async ({ page }) => {
        await page.locator('#giftcard-recipient-input').fill('Alice Smith');
        await page.locator('#giftcard-message-input').fill('Wishing you a great year ahead!');

        await expect(page.locator('#preview-recipient')).toHaveText('Alice Smith');
        await expect(page.locator('#preview-message')).toHaveText('Wishing you a great year ahead!');
    });

    test('should update preset amount when clicking denomination buttons', async ({ page }) => {
        const preset5000 = page.locator('.preset-amount-btn[data-amount="5000"]');
        await preset5000.click();

        await expect(preset5000).toHaveClass(/active/);
        await expect(page.locator('#giftcard-amount-input')).toHaveValue('5000');
        await expect(page.locator('#preview-amount')).toContainText('₹5,000');
    });

    test('should show error when customising with out-of-bound amount', async ({ page }) => {
        await page.locator('#giftcard-amount-input').fill('100');
        await page.locator('#giftcard-recipient-input').fill('Bob');

        await page.locator('#giftcard-customiser-form button[type="submit"]').click();

        const resultBanner = page.locator('#customiser-result-container');
        await expect(resultBanner).toBeVisible();
        await expect(resultBanner).toHaveClass(/alert-error/);
        await expect(resultBanner).toContainText('between ₹250 and ₹25,000');
    });

    test('should check balance successfully for active sample voucher GIFT-2026-1000', async ({ page }) => {
        const activeQuickFillBtn = page.locator('.quick-fill-btn[data-code="GIFT-2026-1000"]');
        await activeQuickFillBtn.click();

        const resultContainer = page.locator('#balance-result-container');
        await expect(resultContainer).toBeVisible();
        await expect(resultContainer).toHaveClass(/alert-success/);
        await expect(resultContainer).toContainText('GIFT-2026-1000');
        await expect(resultContainer).toContainText('Active');
        await expect(resultContainer).toContainText('₹2,500');
    });

    test('should show redeemed status for sample voucher GIFT-2026-0000', async ({ page }) => {
        const redeemedQuickFillBtn = page.locator('.quick-fill-btn[data-code="GIFT-2026-0000"]');
        await redeemedQuickFillBtn.click();

        const resultContainer = page.locator('#balance-result-container');
        await expect(resultContainer).toBeVisible();
        await expect(resultContainer).toHaveClass(/alert-warning/);
        await expect(resultContainer).toContainText('Redeemed');
        await expect(resultContainer).toContainText('₹0');
    });

    test('should display error message for incorrect PIN', async ({ page }) => {
        await page.locator('#giftcard-code-input').fill('GIFT-2026-1000');
        await page.locator('#giftcard-pin-input').fill('9999');

        await page.locator('#giftcard-balance-form button[type="submit"]').click();

        const resultContainer = page.locator('#balance-result-container');
        await expect(resultContainer).toBeVisible();
        await expect(resultContainer).toHaveClass(/alert-error/);
        await expect(resultContainer).toContainText('Incorrect 4-digit PIN');
    });
});
