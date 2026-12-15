import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const returnsHelper = require('../src/js/utils/returns-helper.js');

test('validateOrderId validates Shoppio order ID format', () => {
    assert.equal(returnsHelper.validateOrderId('SHP250112345'), true);
    assert.equal(returnsHelper.validateOrderId('shp250112345'), true);
    assert.equal(returnsHelper.validateOrderId('SHP123456789'), true);
    assert.equal(returnsHelper.validateOrderId('INVALID123'), false);
    assert.equal(returnsHelper.validateOrderId('SHP12345'), false);
    assert.equal(returnsHelper.validateOrderId(''), false);
    assert.equal(returnsHelper.validateOrderId(null), false);
});

test('checkReturnEligibility rejects invalid order ID', () => {
    const res = returnsHelper.checkReturnEligibility({
        orderId: 'INVALID_ID',
        daysSinceDelivery: 3,
        category: 'Electronics'
    });
    assert.equal(res.isEligible, false);
    assert.equal(res.code, 'INVALID_ORDER_ID');
});

test('checkReturnEligibility handles Electronics 7-day boundary condition', () => {
    const eligibleRes = returnsHelper.checkReturnEligibility({
        orderId: 'SHP250112345',
        daysSinceDelivery: 7,
        category: 'Electronics'
    });
    assert.equal(eligibleRes.isEligible, true);
    assert.equal(eligibleRes.code, 'ELIGIBLE');
    assert.equal(eligibleRes.maxDays, 7);

    const expiredRes = returnsHelper.checkReturnEligibility({
        orderId: 'SHP250112345',
        daysSinceDelivery: 8,
        category: 'Electronics'
    });
    assert.equal(expiredRes.isEligible, false);
    assert.equal(expiredRes.code, 'WINDOW_EXPIRED');
    assert.equal(expiredRes.maxDays, 7);
});

test('checkReturnEligibility handles Clothing and Accessories 14-day boundary condition', () => {
    const clothingEligible = returnsHelper.checkReturnEligibility({
        orderId: 'SHP250112345',
        daysSinceDelivery: 14,
        category: 'Clothing'
    });
    assert.equal(clothingEligible.isEligible, true);

    const clothingExpired = returnsHelper.checkReturnEligibility({
        orderId: 'SHP250112345',
        daysSinceDelivery: 15,
        category: 'Clothing'
    });
    assert.equal(clothingExpired.isEligible, false);
    assert.equal(clothingExpired.code, 'WINDOW_EXPIRED');

    const accessoryEligible = returnsHelper.checkReturnEligibility({
        orderId: 'SHP250112345',
        daysSinceDelivery: 10,
        category: 'Accessories'
    });
    assert.equal(accessoryEligible.isEligible, true);
});

test('checkReturnEligibility excludes opened innerwear regardless of delivery days', () => {
    const res = returnsHelper.checkReturnEligibility({
        orderId: 'SHP250112345',
        daysSinceDelivery: 1,
        category: 'Clothing',
        isOpenedInnerwear: true
    });
    assert.equal(res.isEligible, false);
    assert.equal(res.code, 'INNERWEAR_OPENED');
});

test('checkReturnEligibility excludes final sale items regardless of delivery days', () => {
    const res = returnsHelper.checkReturnEligibility({
        orderId: 'SHP250112345',
        daysSinceDelivery: 1,
        category: 'Electronics',
        isFinalSale: true
    });
    assert.equal(res.isEligible, false);
    assert.equal(res.code, 'FINAL_SALE');
});

test('RETURN_CATEGORIES constant exports expected category mappings', () => {
    assert.ok(returnsHelper.RETURN_CATEGORIES);
    assert.equal(returnsHelper.RETURN_CATEGORIES.ELECTRONICS, 'Electronics');
    assert.equal(returnsHelper.RETURN_CATEGORIES.CLOTHING, 'Clothing');
    assert.equal(returnsHelper.RETURN_CATEGORIES.ACCESSORIES, 'Accessories');
});
