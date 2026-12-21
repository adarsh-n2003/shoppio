/**
 * @fileoverview Coupon validation and discount calculation helper functions for Shoppio
 * @description Pure functions for validating promo codes, minimum spend, category rules, and calculating discount amounts.
 * @version 1.0.0
 */

'use strict';

/**
 * Registry of available promo codes
 */
const PROMO_CODES = {
    SAVE10: {
        code: 'SAVE10',
        title: '10% Off Sitewide',
        description: 'Get 10% off sitewide up to ₹500 on orders over ₹999.',
        type: 'percent',
        value: 10,
        maxDiscount: 500,
        minSubtotal: 999,
        category: 'All',
        active: true,
        expiry: 'Active'
    },
    ELEC500: {
        code: 'ELEC500',
        title: '₹500 Off Electronics',
        description: 'Flat ₹500 discount on Electronics orders of ₹2,999 or more.',
        type: 'flat',
        value: 500,
        minSubtotal: 2999,
        category: 'Electronics',
        active: true,
        expiry: 'Active'
    },
    FREESHIP: {
        code: 'FREESHIP',
        title: 'Free Shipping Waiver',
        description: 'Flat ₹99 shipping waiver on orders of ₹499 or more.',
        type: 'flat',
        value: 99,
        minSubtotal: 499,
        category: 'All',
        active: true,
        expiry: 'Active'
    },
    OLDFEST20: {
        code: 'OLDFEST20',
        title: '20% Festive Savings',
        description: 'Expired promo code for testing validation errors.',
        type: 'percent',
        value: 20,
        maxDiscount: 1000,
        minSubtotal: 500,
        category: 'All',
        active: false,
        expiry: 'Expired'
    }
};

/**
 * Finds and returns offer details for a code (case-insensitive)
 * @param {string} code 
 * @returns {Object|null}
 */
function validateCouponCode(code) {
    if (!code) return null;
    const normalized = String(code).trim().toUpperCase();
    return PROMO_CODES[normalized] || null;
}

/**
 * Calculates discount amount and final total for given cart params
 * @param {Object} params
 * @param {string} params.code - Promo code
 * @param {number|string} params.subtotal - Cart subtotal in INR
 * @param {string} params.category - Item category ('All', 'Electronics', 'Fashion', 'Home', 'Beauty')
 * @returns {{ success: boolean, offer?: Object, discount?: number, finalTotal?: number, message?: string, error?: string }}
 */
function calculateDiscount(params = {}) {
    const {
        code = '',
        subtotal = 0,
        category = 'All'
    } = typeof params === 'object' && params !== null ? params : {};

    const trimmedCode = (code || '').toString().trim().toUpperCase();
    if (!trimmedCode) {
        return {
            success: false,
            error: 'Please enter a promo code.'
        };
    }

    const offer = validateCouponCode(trimmedCode);
    if (!offer) {
        return {
            success: false,
            error: 'Invalid promo code. Please check the code and try again.'
        };
    }

    if (!offer.active) {
        return {
            success: false,
            error: `Promo code ${offer.code} has expired.`
        };
    }

    const subtotalNum = parseFloat(subtotal);
    if (isNaN(subtotalNum) || subtotalNum < 0) {
        return {
            success: false,
            error: 'Cart subtotal must be a valid non-negative number.'
        };
    }

    if (subtotalNum < offer.minSubtotal) {
        return {
            success: false,
            error: `Minimum order of ₹${offer.minSubtotal.toLocaleString('en-IN')} required for ${offer.code}.`
        };
    }

    const reqCategory = (offer.category || 'All').trim().toLowerCase();
    const inputCategory = (category || 'All').trim().toLowerCase();

    if (reqCategory !== 'all' && reqCategory !== inputCategory) {
        return {
            success: false,
            error: `Promo code ${offer.code} is only valid for ${offer.category} items.`
        };
    }

    let rawDiscount = 0;
    if (offer.type === 'percent') {
        rawDiscount = (subtotalNum * offer.value) / 100;
        if (offer.maxDiscount && offer.maxDiscount > 0) {
            rawDiscount = Math.min(rawDiscount, offer.maxDiscount);
        }
    } else if (offer.type === 'flat') {
        rawDiscount = Math.min(offer.value, subtotalNum);
    }

    const discount = Math.round(rawDiscount * 100) / 100;
    const finalTotal = Math.max(0, Math.round((subtotalNum - discount) * 100) / 100);

    const message = `Promo code ${offer.code} applied successfully! Saved ₹${discount.toLocaleString('en-IN')}.`;

    return {
        success: true,
        offer,
        code: offer.code,
        discount,
        finalTotal,
        message
    };
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        PROMO_CODES,
        validateCouponCode,
        calculateDiscount
    };
}
