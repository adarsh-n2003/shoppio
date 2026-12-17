import test from 'node:test';
import assert from 'node:assert/strict';
import { isValidOrderId, checkReturnEligibility } from '../src/js/utils/returns-helper.js';

test('isValidOrderId validates Order ID format', () => {
  assert.strictEqual(isValidOrderId('SHP250112345'), true);
  assert.strictEqual(isValidOrderId('SHP000000001'), true);
  assert.strictEqual(isValidOrderId('SHP12345'), false);
  assert.strictEqual(isValidOrderId('INVALID123'), false);
  assert.strictEqual(isValidOrderId(''), false);
  assert.strictEqual(isValidOrderId(null), false);
});

test('Electronics return eligibility logic', () => {
  const eligibleRes = checkReturnEligibility({
    orderId: 'SHP250112345',
    daysSinceDelivery: 7,
    category: 'Electronics',
  });
  assert.strictEqual(eligibleRes.eligible, true);

  const ineligibleRes = checkReturnEligibility({
    orderId: 'SHP250112345',
    daysSinceDelivery: 8,
    category: 'Electronics',
  });
  assert.strictEqual(ineligibleRes.eligible, false);
});

test('Clothing and Accessories return eligibility logic', () => {
  const clothingEligible = checkReturnEligibility({
    orderId: 'SHP250112345',
    daysSinceDelivery: 14,
    category: 'Clothing',
  });
  assert.strictEqual(clothingEligible.eligible, true);

  const clothingIneligible = checkReturnEligibility({
    orderId: 'SHP250112345',
    daysSinceDelivery: 15,
    category: 'Clothing',
  });
  assert.strictEqual(clothingIneligible.eligible, false);

  const accessoriesEligible = checkReturnEligibility({
    orderId: 'SHP250112345',
    daysSinceDelivery: 10,
    category: 'Accessories',
  });
  assert.strictEqual(accessoriesEligible.eligible, true);
});

test('Opened innerwear or final sale items are always ineligible', () => {
  const innerwearRes = checkReturnEligibility({
    orderId: 'SHP250112345',
    daysSinceDelivery: 2,
    category: 'Clothing',
    isOpenedInnerwear: true,
  });
  assert.strictEqual(innerwearRes.eligible, false);

  const finalSaleRes = checkReturnEligibility({
    orderId: 'SHP250112345',
    daysSinceDelivery: 3,
    category: 'Electronics',
    isFinalSale: true,
  });
  assert.strictEqual(finalSaleRes.eligible, false);
});

test('Handles invalid inputs gracefully', () => {
  const invalidOrder = checkReturnEligibility({
    orderId: 'INVALID',
    daysSinceDelivery: 1,
    category: 'Electronics',
  });
  assert.strictEqual(invalidOrder.eligible, false);
  assert.ok(invalidOrder.error);

  const invalidDays = checkReturnEligibility({
    orderId: 'SHP250112345',
    daysSinceDelivery: -5,
    category: 'Electronics',
  });
  assert.strictEqual(invalidDays.eligible, false);
  assert.ok(invalidDays.error);
});
