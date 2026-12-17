/**
 * @fileoverview Shipping Information & Delivery Estimator Page Controller for Shoppio
 * @description Manages interactive delivery estimator widget, pincode validation, and shipping fee calculation.
 */

'use strict';

const ShippingPage = {
    init() {
        this.cacheDOM();
        this.bindEvents();
    },

    cacheDOM() {
        this.form = document.getElementById('estimator-form');
        this.pincodeInput = document.getElementById('pincode-input');
        this.orderAmountInput = document.getElementById('order-amount-input');
        this.shippingSpeedSelect = document.getElementById('shipping-speed-select');
        this.pincodeError = document.getElementById('pincode-error');
        this.resultContainer = document.getElementById('estimator-result');
        this.resDeliveryDate = document.getElementById('res-delivery-date');
        this.resShippingFee = document.getElementById('res-shipping-fee');
        this.resShippingNote = document.getElementById('res-shipping-note');
    },

    bindEvents() {
        if (!this.form) return;

        this.form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.calculateEstimate();
        });

        if (this.pincodeInput) {
            this.pincodeInput.addEventListener('input', () => {
                this.clearError();
            });
        }
    },

    clearError() {
        if (this.pincodeError) {
            this.pincodeError.textContent = '';
            this.pincodeError.style.display = 'none';
        }
        if (this.pincodeInput) {
            this.pincodeInput.classList.remove('is-invalid');
        }
    },

    showError(message) {
        if (this.pincodeError) {
            this.pincodeError.textContent = message;
            this.pincodeError.style.display = 'block';
        }
        if (this.pincodeInput) {
            this.pincodeInput.classList.add('is-invalid');
        }
        if (this.resultContainer) {
            this.resultContainer.style.display = 'none';
        }
    },

    calculateEstimate() {
        const pincode = this.pincodeInput ? this.pincodeInput.value.trim() : '';
        const speed = this.shippingSpeedSelect ? this.shippingSpeedSelect.value : 'standard';
        const rawAmount = this.orderAmountInput ? parseFloat(this.orderAmountInput.value) : 0;
        const amount = isNaN(rawAmount) ? 0 : rawAmount;

        // Use validatePincode from src/js/utils/helpers.js
        const isValidPincode = typeof validatePincode === 'function' 
            ? validatePincode(pincode) 
            : /^[1-9][0-9]{5}$/.test(pincode);

        if (!pincode) {
            this.showError('Please enter a PIN code.');
            return;
        }

        if (!isValidPincode) {
            this.showError('Please enter a valid 6-digit Indian PIN code.');
            return;
        }

        this.clearError();

        let estimatedDate = '';
        let feeText = '';
        let noteText = '';

        if (speed === 'express') {
            // Express: 1-2 days, fixed ₹199
            const dateStr = typeof getDeliveryDate === 'function' ? getDeliveryDate(1) : 'Tomorrow';
            estimatedDate = `${dateStr} (1-2 Business Days)`;
            feeText = typeof formatPrice === 'function' ? formatPrice(199) : '₹199';
            noteText = 'Express dispatch: Priority fulfillment within 24 hours.';
        } else {
            // Standard: 3-5 days, Free over ₹999, ₹99 otherwise
            const dateStr = typeof getDeliveryDate === 'function' ? getDeliveryDate(4) : '3-5 Days';
            estimatedDate = `${dateStr} (3-5 Business Days)`;

            if (amount > 999) {
                feeText = 'FREE';
                noteText = `Free Standard Shipping applied on order amount over ${typeof formatPrice === 'function' ? formatPrice(999) : '₹999'}.`;
            } else {
                feeText = typeof formatPrice === 'function' ? formatPrice(99) : '₹99';
                const diff = 999 - amount;
                noteText = diff > 0 && typeof formatPrice === 'function'
                    ? `Add ${formatPrice(diff)} more to your order to unlock FREE Standard Shipping!`
                    : 'Standard shipping rate of ₹99 applied.';
            }
        }

        if (this.resDeliveryDate) this.resDeliveryDate.textContent = estimatedDate;
        if (this.resShippingFee) this.resShippingFee.textContent = feeText;
        if (this.resShippingNote) this.resShippingNote.textContent = noteText;

        if (this.resultContainer) {
            this.resultContainer.style.display = 'block';
        }
    }
};

document.addEventListener('DOMContentLoaded', () => {
    ShippingPage.init();
});
