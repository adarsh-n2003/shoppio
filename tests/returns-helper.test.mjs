import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const returnsHelper = require('../src/js/utils/returns-helper.js');

test('validateOrderId returns true for valid Order ID format (SHP + 9 digits)', () => {
    assert.equal(returnsHelper.validateOrderId('SHP240912345'), true);
    assert.equal(returnsHelper.validateOrderId('SHP000000001'), true);
});

test('validateOrderId returns false for invalid Order ID format', () => {
    assert.equal(returnsHelper.validateOrderId('INVALID123'), false);
    assert.equal(returnsHelper.validateOrderId('SHP1234'), false);
    assert.equal(returnsHelper.validateOrderId(''), false);
    assert.equal(returnsHelper.validateOrderId(null), false);
});

test('checkReturnEligibility enforces Electronics 7-day limit', () => {
    const eligible = returnsHelper.checkReturnEligibility({
        orderId: 'SHP240912345',
        daysSinceDelivery: 5,
        category: 'Electronics'
    });
    assert.equal(eligible.eligible, true);
    assert.equal(eligible.validOrderId, true);

    const expired = returnsHelper.checkReturnEligibility({
        orderId: 'SHP240912345',
        daysSinceDelivery: 9,
        category: 'Electronics'
    });
    assert.equal(expired.eligible, false);
    assert.match(expired.reason, /expired/i);
});

test('checkReturnEligibility enforces Clothing & Accessories 14-day limit', () => {
    const clothingEligible = returnsHelper.checkReturnEligibility({
        orderId: 'SHP240912345',
        daysSinceDelivery: 14,
        category: 'Clothing'
    });
    assert.equal(clothingEligible.eligible, true);

    const clothingExpired = returnsHelper.checkReturnEligibility({
        orderId: 'SHP240912345',
        daysSinceDelivery: 15,
        category: 'Clothing'
    });
    assert.equal(clothingExpired.eligible, false);

    const accessoriesEligible = returnsHelper.checkReturnEligibility({
        orderId: 'SHP240912345',
        daysSinceDelivery: 10,
        category: 'Accessories'
    });
    assert.equal(accessoriesEligible.eligible, true);
});

test('checkReturnEligibility rejects opened innerwear and final sale items', () => {
    const innerwear = returnsHelper.checkReturnEligibility({
        orderId: 'SHP240912345',
        daysSinceDelivery: 2,
        category: 'Clothing',
        openedInnerwear: true
    });
    assert.equal(innerwear.eligible, false);
    assert.match(innerwear.reason, /innerwear/i);

    const finalSale = returnsHelper.checkReturnEligibility({
        orderId: 'SHP240912345',
        daysSinceDelivery: 2,
        category: 'Electronics',
        finalSale: true
    });
    assert.equal(finalSale.eligible, false);
    assert.match(finalSale.reason, /final sale/i);
});

test('checkReturnEligibility handles invalid order ID', () => {
    const res = returnsHelper.checkReturnEligibility({
        orderId: 'ABC123',
        daysSinceDelivery: 3,
        category: 'Electronics'
    });
    assert.equal(res.eligible, false);
    assert.equal(res.validOrderId, false);
});
