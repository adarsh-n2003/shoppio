import { test, expect } from '@playwright/test';

test.describe('Shoppio Returns Policy & Eligibility Checker Page Tests', () => {

    test.beforeEach(async ({ page }) => {
        await page.goto('returns.html');
    });

    test('should load Returns page correctly with layout, form elements, and policy guide', async ({ page }) => {
        await expect(page).toHaveTitle(/Returns Policy - Shoppio/i);
        await expect(page.locator('.returns-title')).toHaveText('Returns Policy & Eligibility');
        await expect(page.locator('#order-id-input')).toBeVisible();
        await expect(page.locator('#days-input')).toBeVisible();
        await expect(page.locator('#category-select')).toBeVisible();
        await expect(page.locator('#check-eligibility-btn')).toBeVisible();
        await expect(page.locator('.policy-card')).toHaveCount(4);
    });

    test('should evaluate return eligibility for valid electronics order within 7 days', async ({ page }) => {
        await page.fill('#order-id-input', 'SHP250112345');
        await page.fill('#days-input', '5');
        await page.selectOption('#category-select', 'Electronics');
        await page.click('#check-eligibility-btn');

        const resultCard = page.locator('#returns-result');
        await expect(resultCard).toBeVisible();
        await expect(resultCard).toHaveClass(/eligible/);
        await expect(page.locator('#result-title')).toHaveText('Return Eligible!');
        await expect(page.locator('#result-message')).toContainText('eligible for return/exchange');
        await expect(page.locator('#result-badge')).toContainText('Max Return Window: 7 Days');
    });

    test('should reject expired electronics order (> 7 days)', async ({ page }) => {
        await page.fill('#order-id-input', 'SHP250112345');
        await page.fill('#days-input', '10');
        await page.selectOption('#category-select', 'Electronics');
        await page.click('#check-eligibility-btn');

        const resultCard = page.locator('#returns-result');
        await expect(resultCard).toBeVisible();
        await expect(resultCard).toHaveClass(/ineligible/);
        await expect(page.locator('#result-title')).toHaveText('Not Eligible for Return');
        await expect(page.locator('#result-message')).toContainText('Return window expired');
    });

    test('should reject opened innerwear items regardless of days', async ({ page }) => {
        await page.fill('#order-id-input', 'SHP250112345');
        await page.fill('#days-input', '2');
        await page.selectOption('#category-select', 'Clothing');
        await page.check('#innerwear-checkbox');
        await page.click('#check-eligibility-btn');

        const resultCard = page.locator('#returns-result');
        await expect(resultCard).toBeVisible();
        await expect(resultCard).toHaveClass(/ineligible/);
        await expect(page.locator('#result-message')).toContainText('hygiene policies');
    });

    test('should reject invalid order ID format', async ({ page }) => {
        await page.fill('#order-id-input', 'INVALID123');
        await page.fill('#days-input', '3');
        await page.selectOption('#category-select', 'Accessories');
        await page.click('#check-eligibility-btn');

        const resultCard = page.locator('#returns-result');
        await expect(resultCard).toBeVisible();
        await expect(resultCard).toHaveClass(/ineligible/);
        await expect(page.locator('#result-message')).toContainText('valid Order ID');
    });
});
