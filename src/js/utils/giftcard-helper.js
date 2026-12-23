/**
 * @fileoverview Gift Card helper functions for validation and balance checking
 * @description Pure functions for E-Gift card customisation, validation, and sample card lookup.
 * @version 1.0.0
 */

'use strict';

/**
 * Sample Gift Cards Database
 */
const SAMPLE_GIFT_CARDS = {
    'GIFT-2026-1000': {
        code: 'GIFT-2026-1000',
        pin: '1234',
        balance: 2500,
        status: 'Active',
        expiry: '2027-12-31'
    },
    'GIFT-2026-0000': {
        code: 'GIFT-2026-0000',
        pin: '4321',
        balance: 0,
        status: 'Redeemed',
        expiry: '2025-01-01'
    }
};

/**
 * Validates gift card code format (GIFT-XXXX-XXXX)
 * @param {string} code 
 * @returns {boolean}
 */
function validateGiftCardCode(code) {
    if (!code || typeof code !== 'string') return false;
    const trimmed = code.trim().toUpperCase();
    const pattern = /^GIFT-[A-Z0-9]{4}-[A-Z0-9]{4}$/;
    return pattern.test(trimmed);
}

/**
 * Validates custom gift card details before purchase
 * @param {Object} params
 * @param {string} [params.theme]
 * @param {number|string} params.amount
 * @param {string} params.recipientName
 * @param {string} [params.message]
 * @returns {{ success: boolean, amount?: number, recipientName?: string, theme?: string, message?: string, summary?: string, error?: string }}
 */
function validateGiftCardCustomisation(params = {}) {
    const {
        theme = 'Birthday',
        amount,
        recipientName = '',
        message = ''
    } = typeof params === 'object' && params !== null ? params : {};

    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount < 250 || numAmount > 25000) {
        return {
            success: false,
            error: 'Gift card amount must be between ₹250 and ₹25,000.'
        };
    }

    const trimmedRecipient = (recipientName || '').toString().trim();
    if (!trimmedRecipient) {
        return {
            success: false,
            error: 'Please enter recipient name.'
        };
    }

    const validThemes = ['Birthday', 'Festive', 'Thank You'];
    const chosenTheme = validThemes.includes(theme) ? theme : 'Birthday';
    const trimmedMessage = (message || '').toString().trim();

    const summary = `E-Gift Card (${chosenTheme}) worth ₹${numAmount.toLocaleString('en-IN')} for ${trimmedRecipient}`;

    return {
        success: true,
        amount: numAmount,
        recipientName: trimmedRecipient,
        theme: chosenTheme,
        message: trimmedMessage,
        summary
    };
}

/**
 * Looks up balance and status for a given gift card code & PIN
 * @param {string} code 
 * @param {string} pin 
 * @returns {{ success: boolean, code?: string, balance?: number, status?: string, expiry?: string, error?: string }}
 */
function lookupGiftCardBalance(code, pin) {
    if (!code || !code.toString().trim()) {
        return {
            success: false,
            error: 'Please enter a Gift Card Code.'
        };
    }

    const trimmedCode = code.toString().trim().toUpperCase();
    if (!validateGiftCardCode(trimmedCode)) {
        return {
            success: false,
            error: 'Invalid or unknown Gift Card Code.'
        };
    }

    if (!pin || !pin.toString().trim()) {
        return {
            success: false,
            error: 'Please enter a 4-digit PIN.'
        };
    }

    const trimmedPin = pin.toString().trim();
    if (!/^\d{4}$/.test(trimmedPin)) {
        return {
            success: false,
            error: 'Incorrect 4-digit PIN.'
        };
    }

    const card = SAMPLE_GIFT_CARDS[trimmedCode];
    if (!card) {
        return {
            success: false,
            error: 'Invalid or unknown Gift Card Code.'
        };
    }

    if (card.pin !== trimmedPin) {
        return {
            success: false,
            error: 'Incorrect 4-digit PIN.'
        };
    }

    return {
        success: true,
        code: card.code,
        balance: card.balance,
        status: card.status,
        expiry: card.expiry
    };
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        SAMPLE_GIFT_CARDS,
        validateGiftCardCode,
        validateGiftCardCustomisation,
        lookupGiftCardBalance
    };
}
