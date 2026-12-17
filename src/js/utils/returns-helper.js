/**
 * Utility functions for Shoppio Return Eligibility Checker
 */

/**
 * Validates Order ID format (SHP followed by 9 digits)
 * @param {string} orderId
 * @returns {boolean}
 */
function isValidOrderId(orderId) {
  if (!orderId || typeof orderId !== 'string') {
    return false;
  }
  const trimmed = orderId.trim();
  return /^SHP\d{9}$/.test(trimmed);
}

/**
 * Checks return eligibility based on order details and policy rules.
 * @param {Object} params
 * @param {string} params.orderId
 * @param {number|string} params.daysSinceDelivery
 * @param {string} params.category
 * @param {boolean} [params.isOpenedInnerwear=false]
 * @param {boolean} [params.isFinalSale=false]
 * @returns {Object} { eligible: boolean, reason: string, error?: string }
 */
function checkReturnEligibility({
  orderId,
  daysSinceDelivery,
  category,
  isOpenedInnerwear = false,
  isFinalSale = false,
}) {
  if (!isValidOrderId(orderId)) {
    return {
      eligible: false,
      error: 'Invalid Order ID format. Must start with SHP followed by 9 digits (e.g. SHP250112345).',
      reason: 'Invalid Order ID format',
    };
  }

  const days = Number(daysSinceDelivery);
  if (isNaN(days) || days < 0) {
    return {
      eligible: false,
      error: 'Days since delivery must be a non-negative number.',
      reason: 'Invalid delivery days',
    };
  }

  if (isFinalSale) {
    return {
      eligible: false,
      reason: 'Final sale items are non-returnable and non-refundable.',
    };
  }

  if (isOpenedInnerwear) {
    return {
      eligible: false,
      reason: 'Opened innerwear items cannot be returned due to hygiene policies.',
    };
  }

  const normalizedCategory = (category || '').toLowerCase();

  if (normalizedCategory === 'electronics') {
    if (days <= 7) {
      return {
        eligible: true,
        reason: 'Eligible for return within the 7-day electronics return window.',
      };
    } else {
      return {
        eligible: false,
        reason: 'Electronics items must be returned within 7 days of delivery.',
      };
    }
  }

  if (normalizedCategory === 'clothing' || normalizedCategory === 'accessories') {
    if (days <= 14) {
      return {
        eligible: true,
        reason: `Eligible for return within the 14-day ${normalizedCategory} return window.`,
      };
    } else {
      return {
        eligible: false,
        reason: `${category || 'Item'} items must be returned within 14 days of delivery.`,
      };
    }
  }

  return {
    eligible: false,
    error: 'Invalid item category selected.',
    reason: 'Unsupported category',
  };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    isValidOrderId,
    checkReturnEligibility,
  };
}

if (typeof window !== 'undefined') {
  window.ReturnsHelper = {
    isValidOrderId,
    checkReturnEligibility,
  };
}
