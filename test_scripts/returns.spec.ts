import { test, expect } from '@playwright/test';

test.describe('Shoppio Returns Policy & Eligibility Checker Tests', () => {

    test.beforeEach(async ({ page }) => {
        await page.goto('returns.html');
    });

    test('should load Returns Policy page correctly with title and policy cards', async ({ page }) => {
        await expect(page).toHaveTitle(/Returns Policy & Eligibility Checker - Shoppio/i);
        await expect(page.locator('h1')).toHaveText('Returns Policy & Eligibility Checker');
        await expect(page.locator('.policy-card')).toHaveCount(4);
        await expect(page.locator('#returns-checker-form')).toBeVisible();
    });

    test('should validate invalid Order ID format on form submission', async ({ page }) => {
        await page.fill('#order-id', 'INVALID123');
        await page.fill('#days-since-delivery', '3');
        await page.click('#check-eligibility-btn');

        await expect(page.locator('#order-id-error')).toBeVisible();
        await expect(page.locator('#order-id-error')).toContainText('Invalid Order ID format');
        await expect(page.locator('#eligibility-result')).not.toBeVisible();
    });

    test('should calculate eligible return for Electronics within 7 days', async ({ page }) => {
        await page.fill('#order-id', 'SHP240912345');
        await page.fill('#days-since-delivery', '5');
        await page.selectOption('#item-category', 'Electronics');
        await page.click('#check-eligibility-btn');

        await expect(page.locator('#eligibility-result')).toBeVisible();
        await expect(page.locator('#eligibility-result')).toHaveClass(/eligible/);
        await expect(page.locator('#result-badge')).toHaveText('ELIGIBLE');
        await expect(page.locator('#result-reason')).toContainText('eligible for return');
    });

    test('should calculate ineligible return for Electronics exceeding 7 days', async ({ page }) => {
        await page.fill('#order-id', 'SHP240912345');
        await page.fill('#days-since-delivery', '10');
        await page.selectOption('#item-category', 'Electronics');
        await page.click('#check-eligibility-btn');

        await expect(page.locator('#eligibility-result')).toBeVisible();
        await expect(page.locator('#eligibility-result')).toHaveClass(/ineligible/);
        await expect(page.locator('#result-badge')).toHaveText('INELIGIBLE');
        await expect(page.locator('#result-reason')).toContainText('Return window expired');
    });

    test('should mark opened innerwear as ineligible', async ({ page }) => {
        await page.fill('#order-id', 'SHP240912345');
        await page.fill('#days-since-delivery', '2');
        await page.selectOption('#item-category', 'Clothing');
        await page.check('#opened-innerwear');
        await page.click('#check-eligibility-btn');

        await expect(page.locator('#eligibility-result')).toBeVisible();
        await expect(page.locator('#eligibility-result')).toHaveClass(/ineligible/);
        await expect(page.locator('#result-badge')).toHaveText('INELIGIBLE');
        await expect(page.locator('#result-reason')).toContainText('Opened innerwear items cannot be returned');
    });
});
