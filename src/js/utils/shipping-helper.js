/**
 * @fileoverview Shipping calculation helper functions for Shoppio
 * @description Provides pure validation and business logic for shipping fee estimation
 * @version 1.0.0
 */

'use strict';

/**
 * Validates 6-digit Indian PIN code format
 * @param {string} pincode 
 * @returns {boolean}
 */
function validateShippingPincode(pincode) {
    if (!pincode || typeof pincode !== 'string') {
        return false;
    }
    return /^[1-9][0-9]{5}$/.test(pincode.trim());
}

/**
 * Calculates shipping fee and delivery estimates
 * @param {Object} params
 * @param {string} params.pincode - 6-digit Indian pincode
 * @param {number|string} params.subtotal - Order subtotal in INR
 * @param {string} [params.speed='standard'] - Shipping speed ('standard' or 'express')
 * @returns {Object} Calculation result
 */
function calculateShippingFee(params = {}) {
    const {
        pincode = '',
        subtotal = 0,
        speed = 'standard'
    } = params;

    const trimmedPincode = (pincode || '').toString().trim();
    if (!validateShippingPincode(trimmedPincode)) {
        return {
            valid: false,
            error: 'Please enter a valid 6-digit Indian PIN code (e.g. 110001).'
        };
    }

    const subtotalNum = parseFloat(subtotal);
    if (isNaN(subtotalNum) || subtotalNum < 0) {
        return {
            valid: false,
            error: 'Subtotal amount must be a non-negative number.'
        };
    }

    const normSpeed = (speed || 'standard').toString().toLowerCase().trim();
    let fee = 0;
    let deliveryDays = 4;
    let isFree = false;

    if (normSpeed === 'express') {
        fee = 199;
        deliveryDays = 2;
        isFree = false;
    } else {
        // Standard speed: Free if subtotal > 999, else 99
        deliveryDays = 4;
        if (subtotalNum > 999) {
            fee = 0;
            isFree = true;
        } else {
            fee = 99;
            isFree = false;
        }
    }

    return {
        valid: true,
        pincode: trimmedPincode,
        subtotal: subtotalNum,
        speed: normSpeed === 'express' ? 'Express' : 'Standard',
        fee: fee,
        isFree: isFree,
        deliveryDays: deliveryDays
    };
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        validateShippingPincode,
        calculateShippingFee
    };
}
