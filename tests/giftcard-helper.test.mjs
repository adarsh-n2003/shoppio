import test from 'node:test';
import assert from 'node:assert/strict';
import {
    SAMPLE_GIFT_CARDS,
    validateGiftCardCode,
    validateGiftCardCustomisation,
    lookupGiftCardBalance
} from '../src/js/utils/giftcard-helper.js';

test('validateGiftCardCode resolves valid code formats case-insensitively', () => {
    assert.strictEqual(validateGiftCardCode('GIFT-2026-1000'), true);
    assert.strictEqual(validateGiftCardCode('gift-2026-0000'), true);
    assert.strictEqual(validateGiftCardCode(' GIFT-ABCD-9999 '), true);
});

test('validateGiftCardCode rejects invalid format strings', () => {
    assert.strictEqual(validateGiftCardCode('GIFT-123'), false);
    assert.strictEqual(validateGiftCardCode('INVALID-CODE'), false);
    assert.strictEqual(validateGiftCardCode(''), false);
    assert.strictEqual(validateGiftCardCode(null), false);
});

test('validateGiftCardCustomisation accepts valid parameters', () => {
    const result = validateGiftCardCustomisation({
        theme: 'Birthday',
        amount: 2500,
        recipientName: 'John Doe',
        message: 'Happy Birthday!'
    });

    assert.strictEqual(result.success, true);
    assert.strictEqual(result.amount, 2500);
    assert.strictEqual(result.recipientName, 'John Doe');
    assert.strictEqual(result.theme, 'Birthday');
    assert.strictEqual(result.message, 'Happy Birthday!');
    assert.ok(result.summary.includes('₹2,500'));
});

test('validateGiftCardCustomisation enforces amount bounds (₹250 - ₹25,000)', () => {
    const lowResult = validateGiftCardCustomisation({ amount: 100, recipientName: 'Alice' });
    assert.strictEqual(lowResult.success, false);
    assert.ok(lowResult.error.includes('between ₹250 and ₹25,000'));

    const highResult = validateGiftCardCustomisation({ amount: 30000, recipientName: 'Alice' });
    assert.strictEqual(highResult.success, false);
    assert.ok(highResult.error.includes('between ₹250 and ₹25,000'));
});

test('validateGiftCardCustomisation requires non-empty recipient name', () => {
    const result = validateGiftCardCustomisation({ amount: 1000, recipientName: '   ' });
    assert.strictEqual(result.success, false);
    assert.strictEqual(result.error, 'Please enter recipient name.');
});

test('lookupGiftCardBalance returns active voucher balance for valid code & PIN', () => {
    const result = lookupGiftCardBalance('GIFT-2026-1000', '1234');
    assert.strictEqual(result.success, true);
    assert.strictEqual(result.code, 'GIFT-2026-1000');
    assert.strictEqual(result.balance, 2500);
    assert.strictEqual(result.status, 'Active');
});

test('lookupGiftCardBalance returns redeemed status for zero-balance voucher', () => {
    const result = lookupGiftCardBalance('gift-2026-0000', '4321');
    assert.strictEqual(result.success, true);
    assert.strictEqual(result.code, 'GIFT-2026-0000');
    assert.strictEqual(result.balance, 0);
    assert.strictEqual(result.status, 'Redeemed');
});

test('lookupGiftCardBalance fails on incorrect PIN', () => {
    const result = lookupGiftCardBalance('GIFT-2026-1000', '9999');
    assert.strictEqual(result.success, false);
    assert.strictEqual(result.error, 'Incorrect 4-digit PIN.');
});

test('lookupGiftCardBalance fails on unknown code', () => {
    const result = lookupGiftCardBalance('GIFT-9999-9999', '1234');
    assert.strictEqual(result.success, false);
    assert.strictEqual(result.error, 'Invalid or unknown Gift Card Code.');
});

test('lookupGiftCardBalance handles missing parameters', () => {
    const noCode = lookupGiftCardBalance('', '1234');
    assert.strictEqual(noCode.success, false);
    assert.strictEqual(noCode.error, 'Please enter a Gift Card Code.');

    const noPin = lookupGiftCardBalance('GIFT-2026-1000', '');
    assert.strictEqual(noPin.success, false);
    assert.strictEqual(noPin.error, 'Please enter a 4-digit PIN.');
});
