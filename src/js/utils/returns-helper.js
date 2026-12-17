/**
 * @fileoverview Returns eligibility helper functions for Shoppio
 * @description Provides pure validation and business logic for return eligibility
 * @version 1.0.0
 */

'use strict';

/**
 * Validates Order ID format (SHP followed by 9 digits)
 * @param {string} orderId 
 * @returns {boolean}
 */
function validateOrderId(orderId) {
    if (!orderId || typeof orderId !== 'string') {
        return false;
    }
    return /^SHP\d{9}$/.test(orderId.trim());
}

/**
 * Evaluates return eligibility based on order details and business rules
 * @param {Object} params
 * @param {string} params.orderId - Order ID string
 * @param {number|string} params.days - Days elapsed since delivery
 * @param {string} params.category - Item category ('Electronics', 'Clothing', 'Accessories')
 * @param {boolean} [params.isInnerwearOpened=false] - Flag if innerwear item has been opened
 * @param {boolean} [params.isFinalSale=false] - Flag if item was purchased on final sale
 * @returns {{ eligible: boolean, error?: string, reason?: string }}
 */
function checkReturnEligibility(params = {}) {
    const {
        orderId = '',
        days = 0,
        category = 'Electronics',
        isInnerwearOpened = false,
        isFinalSale = false
    } = params;

    const trimmedOrderId = (orderId || '').toString().trim();
    if (!validateOrderId(trimmedOrderId)) {
        return {
            eligible: false,
            error: 'Invalid Order ID format. Expected format: SHP followed by 9 digits (e.g. SHP250112345).'
        };
    }

    const daysNum = parseInt(days, 10);
    if (isNaN(daysNum) || daysNum < 0) {
        return {
            eligible: false,
            error: 'Days since delivery must be a non-negative integer.'
        };
    }

    if (isInnerwearOpened) {
        return {
            eligible: false,
            reason: 'Opened innerwear items are non-returnable.'
        };
    }

    if (isFinalSale) {
        return {
            eligible: false,
            reason: 'Final sale items cannot be returned.'
        };
    }

    const normCategory = (category || '').trim().toLowerCase();
    if (normCategory === 'electronics') {
        if (daysNum > 7) {
            return {
                eligible: false,
                reason: 'Electronics must be returned within 7 days of delivery.'
            };
        }
    } else if (normCategory === 'clothing' || normCategory === 'accessories') {
        if (daysNum > 14) {
            return {
                eligible: false,
                reason: 'Clothing and Accessories must be returned within 14 days of delivery.'
            };
        }
    }

    return {
        eligible: true,
        reason: 'Item is eligible for return.'
    };
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        validateOrderId,
        checkReturnEligibility
    };
}
