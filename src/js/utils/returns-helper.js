/**
 * @fileoverview Returns & Return Eligibility Helper utilities for Shoppio
 * @version 1.0.0
 */

'use strict';

/**
 * Validates Order ID format (Must start with SHP followed by 9 digits)
 * @param {string} orderId - Order ID to validate
 * @returns {boolean} True if valid format
 */
function validateOrderId(orderId) {
    if (!orderId || typeof orderId !== 'string') return false;
    const cleanId = orderId.trim();
    return /^SHP\d{9}$/.test(cleanId);
}

/**
 * Checks return eligibility based on Shoppio's returns policy.
 * 
 * Rules:
 * - Opened innerwear or final sale items are NEVER eligible for return.
 * - Electronics category: return window is 7 days from delivery.
 * - Clothing & Accessories categories: return window is 14 days from delivery.
 * 
 * @param {Object} params
 * @param {string} params.orderId - The Order ID
 * @param {number|string} params.daysSinceDelivery - Days elapsed since delivery
 * @param {string} params.category - Item category: 'Electronics', 'Clothing', or 'Accessories'
 * @param {boolean} [params.openedInnerwear=false] - Whether item is opened innerwear
 * @param {boolean} [params.finalSale=false] - Whether item was purchased on final sale
 * @returns {Object} Result object { eligible: boolean, reason: string, validOrderId: boolean }
 */
function checkReturnEligibility({ orderId, daysSinceDelivery, category, openedInnerwear = false, finalSale = false }) {
    const isValidId = validateOrderId(orderId);
    if (!isValidId) {
        return {
            eligible: false,
            validOrderId: false,
            reason: 'Invalid Order ID format. Order ID must start with "SHP" followed by 9 digits (e.g. SHP240912345).'
        };
    }

    const days = parseInt(daysSinceDelivery, 10);
    if (isNaN(days) || days < 0) {
        return {
            eligible: false,
            validOrderId: true,
            reason: 'Invalid days elapsed. Please enter a non-negative number of days.'
        };
    }

    if (openedInnerwear) {
        return {
            eligible: false,
            validOrderId: true,
            reason: 'Item is not eligible for return: Opened innerwear items cannot be returned due to hygiene policies.'
        };
    }

    if (finalSale) {
        return {
            eligible: false,
            validOrderId: true,
            reason: 'Item is not eligible for return: Final sale items are non-refundable and non-returnable.'
        };
    }

    const cat = (category || '').trim();
    let maxDays = 14; // Default limit for Clothing and Accessories

    if (cat === 'Electronics') {
        maxDays = 7;
    } else if (cat === 'Clothing' || cat === 'Accessories') {
        maxDays = 14;
    }

    if (days > maxDays) {
        return {
            eligible: false,
            validOrderId: true,
            reason: `Return window expired: ${cat} items must be returned within ${maxDays} days of delivery (current: ${days} days).`
        };
    }

    return {
        eligible: true,
        validOrderId: true,
        reason: `Item is eligible for return! You are within the ${maxDays}-day return window for ${cat}.`
    };
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        validateOrderId,
        checkReturnEligibility
    };
}
