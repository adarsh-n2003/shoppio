import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const shippingHelper = require('../src/js/utils/shipping-helper.js');

test('validateShippingPincode returns true for valid 6-digit Indian PIN codes', () => {
    assert.equal(shippingHelper.validateShippingPincode('110001'), true);
    assert.equal(shippingHelper.validateShippingPincode('400001'), true);
    assert.equal(shippingHelper.validateShippingPincode('560001'), true);
    assert.equal(shippingHelper.validateShippingPincode(600001), true);
});

test('validateShippingPincode returns false for invalid PIN code formats', () => {
    assert.equal(shippingHelper.validateShippingPincode('011001'), false); // Starts with 0
    assert.equal(shippingHelper.validateShippingPincode('11000'), false);  // 5 digits
    assert.equal(shippingHelper.validateShippingPincode('1100012'), false); // 7 digits
    assert.equal(shippingHelper.validateShippingPincode('ABCDEF'), false); // Letters
    assert.equal(shippingHelper.validateShippingPincode(''), false);       // Empty
    assert.equal(shippingHelper.validateShippingPincode(null), false);     // Null
    assert.equal(shippingHelper.validateShippingPincode(undefined), false);
});

test('calculateShippingFee handles Standard shipping rates', () => {
    // Subtotal > 999 -> Free (0)
    assert.equal(shippingHelper.calculateShippingFee(1000, 'standard'), 0);
    assert.equal(shippingHelper.calculateShippingFee(2500, 'standard'), 0);
    assert.equal(shippingHelper.calculateShippingFee('1200', 'standard'), 0);

    // Subtotal <= 999 -> ₹99
    assert.equal(shippingHelper.calculateShippingFee(999, 'standard'), 99);
    assert.equal(shippingHelper.calculateShippingFee(500, 'standard'), 99);
    assert.equal(shippingHelper.calculateShippingFee(0, 'standard'), 99);
});

test('calculateShippingFee handles Express shipping flat rate', () => {
    assert.equal(shippingHelper.calculateShippingFee(0, 'express'), 199);
    assert.equal(shippingHelper.calculateShippingFee(500, 'express'), 199);
    assert.equal(shippingHelper.calculateShippingFee(1500, 'express'), 199);
    assert.equal(shippingHelper.calculateShippingFee(5000, 'express'), 199);
});

test('calculateDeliveryDays returns correct duration per speed', () => {
    assert.equal(shippingHelper.calculateDeliveryDays('standard'), 4);
    assert.equal(shippingHelper.calculateDeliveryDays('express'), 2);
    assert.equal(shippingHelper.calculateDeliveryDays('EXPRESS'), 2);
});

test('estimateShipping validates invalid PIN code input', () => {
    const res = shippingHelper.estimateShipping({ pincode: 'INVALID', subtotal: 1200 });
    assert.equal(res.success, false);
    assert.match(res.error, /valid 6-digit Indian PIN code/i);
});

test('estimateShipping validates invalid subtotal input', () => {
    const res = shippingHelper.estimateShipping({ pincode: '110001', subtotal: -50 });
    assert.equal(res.success, false);
    assert.match(res.error, /non-negative number/i);
});

test('estimateShipping returns successful calculation for Standard shipping (Free)', () => {
    const res = shippingHelper.estimateShipping({ pincode: '110001', subtotal: 1200, speed: 'standard' });
    assert.equal(res.success, true);
    assert.equal(res.fee, 0);
    assert.equal(res.deliveryDays, 4);
    assert.ok(res.deliveryDate);
    assert.match(res.message, /FREE/);
    assert.match(res.message, /PIN 110001/);
});

test('estimateShipping returns successful calculation for Standard shipping (Paid)', () => {
    const res = shippingHelper.estimateShipping({ pincode: '400001', subtotal: 500, speed: 'standard' });
    assert.equal(res.success, true);
    assert.equal(res.fee, 99);
    assert.equal(res.deliveryDays, 4);
    assert.match(res.message, /₹99/);
});

test('estimateShipping returns successful calculation for Express shipping', () => {
    const res = shippingHelper.estimateShipping({ pincode: '560001', subtotal: 2000, speed: 'express' });
    assert.equal(res.success, true);
    assert.equal(res.fee, 199);
    assert.equal(res.deliveryDays, 2);
    assert.match(res.message, /Express Delivery/);
    assert.match(res.message, /₹199/);
});
