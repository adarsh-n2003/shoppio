/**
 * @fileoverview Shipping estimation helper functions for Shoppio
 * @description Provides pure validation, fee calculation, and delivery date estimation logic
 * @version 1.0.0
 */

'use strict';

/**
 * Validates Indian 6-digit PIN code
 * @param {string|number} pincode 
 * @returns {boolean}
 */
function validateShippingPincode(pincode) {
    if (pincode === null || pincode === undefined) {
        return false;
    }
    const strPincode = String(pincode).trim();
    if (typeof validatePincode === 'function') {
        return validatePincode(strPincode);
    }
    return /^[1-9][0-9]{5}$/.test(strPincode);
}

/**
 * Calculates shipping fee based on subtotal and shipping speed
 * @param {number|string} subtotal - Order subtotal in INR
 * @param {string} speed - Shipping speed ('standard' or 'express')
 * @returns {number} Shipping fee in INR
 */
function calculateShippingFee(subtotal, speed = 'standard') {
    const numSubtotal = parseFloat(subtotal);
    const normSpeed = (speed || 'standard').trim().toLowerCase();

    if (normSpeed === 'express') {
        return 199;
    }

    // Standard shipping: Free for subtotal > 999, otherwise 99
    if (numSubtotal > 999) {
        return 0;
    }
    return 99;
}

/**
 * Calculates delivery days based on shipping speed
 * @param {string} speed - Shipping speed ('standard' or 'express')
 * @returns {number} Estimated delivery days
 */
function calculateDeliveryDays(speed = 'standard') {
    const normSpeed = (speed || 'standard').trim().toLowerCase();
    return normSpeed === 'express' ? 2 : 4;
}

/**
 * Estimates shipping cost, delivery days, and estimated delivery date
 * @param {Object} params
 * @param {string|number} params.pincode - 6-digit Indian PIN code
 * @param {number|string} params.subtotal - Order subtotal in INR
 * @param {string} params.speed - Shipping speed ('standard' or 'express')
 * @returns {{ success: boolean, fee?: number, deliveryDays?: number, deliveryDate?: string, message?: string, error?: string }}
 */
function estimateShipping(params = {}) {
    const {
        pincode = '',
        subtotal = 0,
        speed = 'standard'
    } = params;

    const trimmedPincode = (pincode || '').toString().trim();
    if (!validateShippingPincode(trimmedPincode)) {
        return {
            success: false,
            error: 'Please enter a valid 6-digit Indian PIN code (e.g., 110001, 400001).'
        };
    }

    const subtotalNum = parseFloat(subtotal);
    if (isNaN(subtotalNum) || subtotalNum < 0) {
        return {
            success: false,
            error: 'Subtotal must be a non-negative number.'
        };
    }

    const normSpeed = (speed || 'standard').trim().toLowerCase();
    if (normSpeed !== 'standard' && normSpeed !== 'express') {
        return {
            success: false,
            error: 'Invalid shipping speed. Choose Standard or Express.'
        };
    }

    const fee = calculateShippingFee(subtotalNum, normSpeed);
    const deliveryDays = calculateDeliveryDays(normSpeed);

    let deliveryDateStr = '';
    if (typeof getDeliveryDate === 'function') {
        deliveryDateStr = getDeliveryDate(deliveryDays);
    } else {
        const date = new Date();
        date.setDate(date.getDate() + deliveryDays);
        deliveryDateStr = date.toLocaleDateString('en-IN', {
            weekday: 'short',
            day: 'numeric',
            month: 'short'
        });
    }

    const feeDisplay = fee === 0 ? 'FREE' : `₹${fee}`;
    const speedLabel = normSpeed === 'express' ? 'Express Delivery' : 'Standard Delivery';
    const message = `${speedLabel} to PIN ${trimmedPincode}: ${feeDisplay}. Estimated delivery in ${deliveryDays} days (${deliveryDateStr}).`;

    return {
        success: true,
        fee,
        deliveryDays,
        deliveryDate: deliveryDateStr,
        message
    };
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        validateShippingPincode,
        calculateShippingFee,
        calculateDeliveryDays,
        estimateShipping
    };
}
