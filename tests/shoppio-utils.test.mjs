import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const helpers = require('../src/js/utils/helpers.js');

test('formatPrice formats INR currency cleanly', () => {
  const formatted = helpers.formatPrice(1499);
  assert.match(formatted, /1,499/);
});

test('formatNumber formats numbers in en-IN grouping', () => {
  assert.equal(helpers.formatNumber(100000), '1,00,000');
});

test('generateStars renders full, half, and empty stars', () => {
  const html = helpers.generateStars(3.5);
  assert.equal((html.match(/fas fa-star"/g) || []).length, 3);
  assert.equal((html.match(/fa-star-half-alt/g) || []).length, 1);
  assert.equal((html.match(/far fa-star"/g) || []).length, 1);
});

test('generateOrderId produces SHP-prefixed order IDs', () => {
  const orderId = helpers.generateOrderId();
  assert.match(orderId, /^SHP\d{9}$/);
});

test('validation helpers check email, phone, pincode, discount, and truncateText', () => {
  assert.equal(helpers.validateEmail('dev@example.com'), true);
  assert.equal(helpers.validateEmail('bad-email'), false);
  assert.equal(helpers.validatePhone('9876543210'), true);
  assert.equal(helpers.validatePhone('12345'), false);
  assert.equal(helpers.validatePincode('560001'), true);
  assert.equal(helpers.validatePincode('012345'), false);
  assert.equal(helpers.calculateDiscount(1000, 750), 25);
  assert.equal(helpers.truncateText('Hello World', 5), 'Hello...');
});
