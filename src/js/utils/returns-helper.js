/**
 * @fileoverview Returns & Eligibility Helper Utility for Shoppio
 * @description Pure calculation logic for order return eligibility, category rules, and order ID validation.
 */

'use strict';

const RETURN_CATEGORIES = Object.freeze({
    ELECTRONICS: 'Electronics',
    CLOTHING: 'Clothing',
    ACCESSORIES: 'Accessories'
});

const RETURN_LIMIT_DAYS = Object.freeze({
    [RETURN_CATEGORIES.ELECTRONICS]: 7,
    [RETURN_CATEGORIES.CLOTHING]: 14,
    [RETURN_CATEGORIES.ACCESSORIES]: 14
});

/**
 * Validates whether an Order ID matches Shoppio's reference format (SHP + 9 digits)
 * @param {string} orderId 
 * @returns {boolean}
 */
function validateOrderId(orderId) {
    if (!orderId || typeof orderId !== 'string') return false;
    const cleanId = orderId.trim();
    return /^SHP\d{9}$/i.test(cleanId);
}

/**
 * Evaluates return eligibility for an order based on category, days, and condition flags.
 * @param {Object} options
 * @param {string} options.orderId
 * @param {number|string} options.daysSinceDelivery
 * @param {string} options.category
 * @param {boolean} [options.isOpenedInnerwear=false]
 * @param {boolean} [options.isFinalSale=false]
 * @returns {Object} { isEligible, code, message, maxDays }
 */
function checkReturnEligibility(options = {}) {
    const {
        orderId,
        daysSinceDelivery,
        category,
        isOpenedInnerwear = false,
        isFinalSale = false
    } = options;

    if (!validateOrderId(orderId)) {
        return {
            isEligible: false,
            code: 'INVALID_ORDER_ID',
            message: 'Please enter a valid Order ID (e.g., SHP250112345).',
            maxDays: 0
        };
    }

    const days = Number(daysSinceDelivery);
    if (isNaN(days) || days < 0) {
        return {
            isEligible: false,
            code: 'INVALID_DAYS',
            message: 'Please enter a valid number of days since delivery.',
            maxDays: 0
        };
    }

    if (isFinalSale) {
        return {
            isEligible: false,
            code: 'FINAL_SALE',
            message: 'Final sale and clearance items are non-returnable and non-refundable.',
            maxDays: 0
        };
    }

    if (isOpenedInnerwear) {
        return {
            isEligible: false,
            code: 'INNERWEAR_OPENED',
            message: 'Opened innerwear items cannot be returned due to hygiene policies.',
            maxDays: 0
        };
    }

    const maxDays = RETURN_LIMIT_DAYS[category] || 14;

    if (days > maxDays) {
        return {
            isEligible: false,
            code: 'WINDOW_EXPIRED',
            message: `Return window expired. ${category || 'This item'} must be returned within ${maxDays} days of delivery.`,
            maxDays
        };
    }

    return {
        isEligible: true,
        code: 'ELIGIBLE',
        message: `Your ${category || 'item'} from Order ${orderId.trim().toUpperCase()} is eligible for return/exchange!`,
        maxDays
    };
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        RETURN_CATEGORIES,
        RETURN_LIMIT_DAYS,
        validateOrderId,
        checkReturnEligibility
    };
}
