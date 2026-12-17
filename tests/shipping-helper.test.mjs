import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const shippingHelper = require('../src/js/utils/shipping-helper.js');

test('validateShippingPincode returns true for valid 6-digit Indian PIN codes', () => {
    assert.equal(shippingHelper.validateShippingPincode('110001'), true);
    assert.equal(shippingHelper.validateShippingPincode('400001'), true);
    assert.equal(shippingHelper.validateShippingPincode('560001'), true);
});

test('validateShippingPincode returns false for invalid formats', () => {
    assert.equal(shippingHelper.validateShippingPincode('012345'), false); // Starts with 0
    assert.equal(shippingHelper.validateShippingPincode('12345'), false);  // 5 digits
    assert.equal(shippingHelper.validateShippingPincode('1234567'), false); // 7 digits
    assert.equal(shippingHelper.validateShippingPincode('ABCDEF'), false);  // Non-numeric
    assert.equal(shippingHelper.validateShippingPincode(''), false);
    assert.equal(shippingHelper.validateShippingPincode(null), false);
});

test('calculateShippingFee validates pincode format', () => {
    const res = shippingHelper.calculateShippingFee({ pincode: 'INVALID', subtotal: 1200 });
    assert.equal(res.valid, false);
    assert.match(res.error, /valid 6-digit Indian PIN code/i);
});

test('calculateShippingFee validates non-negative subtotal', () => {
    const res = shippingHelper.calculateShippingFee({ pincode: '110001', subtotal: -500 });
    assert.equal(res.valid, false);
    assert.match(res.error, /non-negative/i);
});

test('calculateShippingFee calculates Standard delivery fee (₹99 for subtotal <= 999)', () => {
    const res500 = shippingHelper.calculateShippingFee({ pincode: '110001', subtotal: 500, speed: 'standard' });
    assert.equal(res500.valid, true);
    assert.equal(res500.fee, 99);
    assert.equal(res500.isFree, false);
    assert.equal(res500.deliveryDays, 4);

    const res999 = shippingHelper.calculateShippingFee({ pincode: '110001', subtotal: 999, speed: 'standard' });
    assert.equal(res999.valid, true);
    assert.equal(res999.fee, 99);
    assert.equal(res999.isFree, false);
});

test('calculateShippingFee calculates FREE Standard delivery fee (₹0 for subtotal > 999)', () => {
    const res1000 = shippingHelper.calculateShippingFee({ pincode: '110001', subtotal: 1000, speed: 'standard' });
    assert.equal(res1000.valid, true);
    assert.equal(res1000.fee, 0);
    assert.equal(res1000.isFree, true);
    assert.equal(res1000.deliveryDays, 4);

    const res2500 = shippingHelper.calculateShippingFee({ pincode: '110001', subtotal: 2500, speed: 'standard' });
    assert.equal(res2500.valid, true);
    assert.equal(res2500.fee, 0);
    assert.equal(res2500.isFree, true);
});

test('calculateShippingFee calculates Express delivery fee (₹199 flat fee, 2 days)', () => {
    const resExpressLow = shippingHelper.calculateShippingFee({ pincode: '110001', subtotal: 500, speed: 'express' });
    assert.equal(resExpressLow.valid, true);
    assert.equal(resExpressLow.fee, 199);
    assert.equal(resExpressLow.isFree, false);
    assert.equal(resExpressLow.deliveryDays, 2);

    const resExpressHigh = shippingHelper.calculateShippingFee({ pincode: '110001', subtotal: 5000, speed: 'express' });
    assert.equal(resExpressHigh.valid, true);
    assert.equal(resExpressHigh.fee, 199);
    assert.equal(resExpressHigh.isFree, false);
    assert.equal(resExpressHigh.deliveryDays, 2);
});
