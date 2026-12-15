import { test, expect } from '@playwright/test';

test.describe('Shoppio FAQ Page Tests', () => {

    test.beforeEach(async ({ page }) => {
        // Relies on baseURL configured in playwright.config.ts
        await page.goto('faq.html');
    });

    test('should load FAQ page correctly with layout and initial items', async ({ page }) => {
        await expect(page).toHaveTitle(/FAQ - Shoppio/i);
        await expect(page.locator('.faq-title')).toHaveText('Frequently Asked Questions');
        await expect(page.locator('#faq-search-input')).toBeVisible();
        await expect(page.locator('.category-btn')).toHaveCount(5);
        
        const faqItems = page.locator('.faq-item');
        await expect(faqItems).toHaveCount(9);
    });

    test('should toggle accordion item on click and set aria-expanded', async ({ page }) => {
        const firstFaqItem = page.locator('.faq-item').first();
        const firstFaqQuestion = firstFaqItem.locator('.faq-question');

        await expect(firstFaqItem).not.toHaveClass(/active/);
        await expect(firstFaqQuestion).toHaveAttribute('aria-expanded', 'false');

        await firstFaqQuestion.click();

        await expect(firstFaqItem).toHaveClass(/active/);
        await expect(firstFaqQuestion).toHaveAttribute('aria-expanded', 'true');

        await firstFaqQuestion.click();

        await expect(firstFaqItem).not.toHaveClass(/active/);
        await expect(firstFaqQuestion).toHaveAttribute('aria-expanded', 'false');
    });

    test('should filter FAQ items via search input and display empty state', async ({ page }) => {
        const searchInput = page.locator('#faq-search-input');
        
        // Search for specific shipping term
        await searchInput.fill('shipping');
        const shippingItems = page.locator('.faq-item');
        const count = await shippingItems.count();
        expect(count).toBeGreaterThan(0);
        expect(count).toBeLessThan(9);

        // Search for unmatched query
        await searchInput.fill('nonexistentxyz123');
        await expect(page.locator('.faq-item')).toHaveCount(0);
        await expect(page.locator('#faq-empty-state')).toBeVisible();
        await expect(page.locator('#faq-empty-state h3')).toHaveText('No matching questions found');
    });

    test('should filter FAQ items by category button', async ({ page }) => {
        const returnsCategoryBtn = page.locator('.category-btn[data-category="Returns"]');
        await returnsCategoryBtn.click();

        await expect(returnsCategoryBtn).toHaveClass(/active/);
        const returnsItems = page.locator('.faq-item');
        await expect(returnsItems).toHaveCount(2);
    });
});
