import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const couponHelper = require('../src/js/utils/coupon-helper.js');

test('validateCouponCode resolves valid codes case-insensitively', () => {
    const offer1 = couponHelper.validateCouponCode('save10');
    assert.ok(offer1);
    assert.equal(offer1.code, 'SAVE10');
    assert.equal(offer1.value, 10);

    const offer2 = couponHelper.validateCouponCode('ELEC500');
    assert.ok(offer2);
    assert.equal(offer2.code, 'ELEC500');
    assert.equal(offer2.minSubtotal, 2999);
});

test('validateCouponCode returns null for unknown or empty codes', () => {
    assert.equal(couponHelper.validateCouponCode(''), null);
    assert.equal(couponHelper.validateCouponCode('INVALID_CODE'), null);
    assert.equal(couponHelper.validateCouponCode(null), null);
});

test('calculateDiscount validates missing or empty code', () => {
    const res = couponHelper.calculateDiscount({ code: '', subtotal: 1500 });
    assert.equal(res.success, false);
    assert.match(res.error, /please enter a promo code/i);
});

test('calculateDiscount validates invalid promo code', () => {
    const res = couponHelper.calculateDiscount({ code: 'FAKE50', subtotal: 2000 });
    assert.equal(res.success, false);
    assert.match(res.error, /invalid promo code/i);
});

test('calculateDiscount handles expired promo code without crashing', () => {
    const res = couponHelper.calculateDiscount({ code: 'OLDFEST20', subtotal: 1000 });
    assert.equal(res.success, false);
    assert.match(res.error, /has expired/i);
});

test('calculateDiscount validates invalid or negative cart subtotal', () => {
    const res1 = couponHelper.calculateDiscount({ code: 'SAVE10', subtotal: -100 });
    assert.equal(res1.success, false);
    assert.match(res1.error, /non-negative number/i);

    const res2 = couponHelper.calculateDiscount({ code: 'SAVE10', subtotal: 'abc' });
    assert.equal(res2.success, false);
    assert.match(res2.error, /non-negative number/i);
});

test('calculateDiscount enforces minimum spend requirement', () => {
    const res = couponHelper.calculateDiscount({ code: 'SAVE10', subtotal: 500 });
    assert.equal(res.success, false);
    assert.match(res.error, /minimum order of ₹999/i);
});

test('calculateDiscount enforces category eligibility rule', () => {
    const res = couponHelper.calculateDiscount({ code: 'ELEC500', subtotal: 3500, category: 'Fashion' });
    assert.equal(res.success, false);
    assert.match(res.error, /only valid for Electronics/i);
});

test('calculateDiscount calculates percentage discount with maximum discount cap', () => {
    // 10% of ₹1,500 = ₹150 (under ₹500 cap)
    const res1 = couponHelper.calculateDiscount({ code: 'SAVE10', subtotal: 1500, category: 'All' });
    assert.equal(res1.success, true);
    assert.equal(res1.discount, 150);
    assert.equal(res1.finalTotal, 1350);

    // 10% of ₹6,000 = ₹600 -> capped at ₹500
    const res2 = couponHelper.calculateDiscount({ code: 'SAVE10', subtotal: 6000, category: 'All' });
    assert.equal(res2.success, true);
    assert.equal(res2.discount, 500);
    assert.equal(res2.finalTotal, 5500);
});

test('calculateDiscount calculates flat discounts accurately', () => {
    // ELEC500 flat ₹500 off
    const res1 = couponHelper.calculateDiscount({ code: 'ELEC500', subtotal: 3000, category: 'Electronics' });
    assert.equal(res1.success, true);
    assert.equal(res1.discount, 500);
    assert.equal(res1.finalTotal, 2500);

    // FREESHIP flat ₹99 off
    const res2 = couponHelper.calculateDiscount({ code: 'FREESHIP', subtotal: 500, category: 'Home' });
    assert.equal(res2.success, true);
    assert.equal(res2.discount, 99);
    assert.equal(res2.finalTotal, 401);
});
