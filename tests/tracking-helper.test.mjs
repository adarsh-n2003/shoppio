import test from 'node:test';
import assert from 'node:assert/strict';
import { validateOrderId, validateEmail, getTrackingInfo } from '../src/js/utils/tracking-helper.js';

test('validateOrderId returns true for valid Order ID format SHP + 9 digits', () => {
  assert.equal(validateOrderId('SHP250112345'), true);
  assert.equal(validateOrderId('shp250199999'), true);
});

test('validateOrderId returns false for invalid Order ID formats', () => {
  assert.equal(validateOrderId(''), false);
  assert.equal(validateOrderId(null), false);
  assert.equal(validateOrderId('123456789'), false);
  assert.equal(validateOrderId('SHP12345'), false);
  assert.equal(validateOrderId('ABC250112345'), false);
});

test('validateEmail returns true for valid emails', () => {
  assert.equal(validateEmail('user@example.com'), true);
  assert.equal(validateEmail('john.doe@test.co.in'), true);
});

test('validateEmail returns false for invalid emails', () => {
  assert.equal(validateEmail(''), false);
  assert.equal(validateEmail('invalid-email'), false);
  assert.equal(validateEmail('@domain.com'), false);
});

test('getTrackingInfo returns tracking record for valid sample order', () => {
  const res = getTrackingInfo('SHP250112345', 'user@example.com');
  assert.equal(res.success, true);
  assert.equal(res.data.orderId, 'SHP250112345');
  assert.equal(res.data.status, 'In Transit');
  assert.equal(res.data.timeline.length, 5);
});

test('getTrackingInfo returns error for invalid Order ID or Email format', () => {
  const resInvalidId = getTrackingInfo('INVALID', 'user@example.com');
  assert.equal(resInvalidId.success, false);
  assert.match(resInvalidId.error, /Invalid Order ID/);

  const resInvalidEmail = getTrackingInfo('SHP250112345', 'invalid-email');
  assert.equal(resInvalidEmail.success, false);
  assert.match(resInvalidEmail.error, /valid email/);
});

test('getTrackingInfo returns error for non-existent order ID', () => {
  const res = getTrackingInfo('SHP000000000', 'user@example.com');
  assert.equal(res.success, false);
  assert.match(res.error, /Order not found/);
});
