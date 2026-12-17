import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const returnsHelper = require('../src/js/utils/returns-helper.js');

test('validateOrderId returns true for valid SHP format', () => {
    assert.equal(returnsHelper.validateOrderId('SHP250112345'), true);
    assert.equal(returnsHelper.validateOrderId('SHP123456789'), true);
});

test('validateOrderId returns false for invalid formats', () => {
    assert.equal(returnsHelper.validateOrderId('INVALID123'), false);
    assert.equal(returnsHelper.validateOrderId('SHP123'), false);
    assert.equal(returnsHelper.validateOrderId(''), false);
    assert.equal(returnsHelper.validateOrderId(null), false);
    assert.equal(returnsHelper.validateOrderId('SHP1234567890'), false);
});

test('checkReturnEligibility validates Order ID format', () => {
    const res = returnsHelper.checkReturnEligibility({ orderId: 'WRONG' });
    assert.equal(res.eligible, false);
    assert.match(res.error, /Invalid Order ID format/);
});

test('checkReturnEligibility checks non-negative delivery days', () => {
    const res = returnsHelper.checkReturnEligibility({ orderId: 'SHP123456789', days: -3 });
    assert.equal(res.eligible, false);
    assert.match(res.error, /non-negative integer/);
});

test('checkReturnEligibility enforces Electronics 7-day window', () => {
    const eligibleRes = returnsHelper.checkReturnEligibility({
        orderId: 'SHP123456789',
        days: 7,
        category: 'Electronics'
    });
    assert.equal(eligibleRes.eligible, true);

    const ineligibleRes = returnsHelper.checkReturnEligibility({
        orderId: 'SHP123456789',
        days: 8,
        category: 'Electronics'
    });
    assert.equal(ineligibleRes.eligible, false);
    assert.match(ineligibleRes.reason, /within 7 days/);
});

test('checkReturnEligibility enforces Clothing & Accessories 14-day window', () => {
    const clothingRes = returnsHelper.checkReturnEligibility({
        orderId: 'SHP123456789',
        days: 14,
        category: 'Clothing'
    });
    assert.equal(clothingRes.eligible, true);

    const accessoriesIneligible = returnsHelper.checkReturnEligibility({
        orderId: 'SHP123456789',
        days: 15,
        category: 'Accessories'
    });
    assert.equal(accessoriesIneligible.eligible, false);
    assert.match(accessoriesIneligible.reason, /within 14 days/);
});

test('checkReturnEligibility rejects opened innerwear regardless of days', () => {
    const res = returnsHelper.checkReturnEligibility({
        orderId: 'SHP123456789',
        days: 1,
        category: 'Clothing',
        isInnerwearOpened: true
    });
    assert.equal(res.eligible, false);
    assert.match(res.reason, /innerwear/i);
});

test('checkReturnEligibility rejects final sale items regardless of days', () => {
    const res = returnsHelper.checkReturnEligibility({
        orderId: 'SHP123456789',
        days: 1,
        category: 'Electronics',
        isFinalSale: true
    });
    assert.equal(res.eligible, false);
    assert.match(res.reason, /Final sale/i);
});
