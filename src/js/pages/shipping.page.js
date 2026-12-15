/**
 * @fileoverview Shipping Page Controller for Shoppio
 * @description Handles Delivery Estimator pincode validation, date calculation, and fee calculation
 */

'use strict';

const ShippingPage = {
    init() {
        this.cacheDOM();
        this.bindEvents();
    },

    cacheDOM() {
        this.pincodeInput = document.getElementById('pincode-input');
        this.orderAmountInput = document.getElementById('order-amount');
        this.shippingSpeedSelect = document.getElementById('shipping-speed');
        this.estimateBtn = document.getElementById('estimate-btn');
        this.pincodeError = document.getElementById('pincode-error');
        this.resultBox = document.getElementById('estimator-result');
        this.estimatedDateSpan = document.getElementById('estimated-date');
        this.shippingFeeTextSpan = document.getElementById('shipping-fee-text');
    },

    bindEvents() {
        if (this.estimateBtn) {
            this.estimateBtn.addEventListener('click', () => this.calculateEstimate());
        }
        if (this.pincodeInput) {
            this.pincodeInput.addEventListener('input', () => {
                if (this.pincodeError) {
                    this.pincodeError.style.display = 'none';
                }
            });
            this.pincodeInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    this.calculateEstimate();
                }
            });
        }
    },

    calculateEstimate() {
        if (!this.pincodeInput) return;

        const pincode = this.pincodeInput.value.trim();
        const orderAmount = parseFloat(this.orderAmountInput ? this.orderAmountInput.value : 0) || 0;
        const speed = this.shippingSpeedSelect ? this.shippingSpeedSelect.value : 'standard';

        const isPincodeValid = typeof validatePincode === 'function' ? validatePincode(pincode) : /^[1-9][0-9]{5}$/.test(pincode);

        if (!isPincodeValid) {
            if (this.pincodeError) {
                this.pincodeError.style.display = 'block';
            }
            if (this.resultBox) {
                this.resultBox.style.display = 'none';
            }
            return;
        }

        if (this.pincodeError) {
            this.pincodeError.style.display = 'none';
        }

        let feeText = '';
        let days = 4;

        if (speed === 'express') {
            days = 2;
            const fee = 199;
            feeText = typeof formatPrice === 'function' ? formatPrice(fee) : `₹${fee}`;
        } else {
            days = 4;
            if (orderAmount > 999) {
                feeText = 'FREE Shipping';
            } else {
                const fee = 99;
                feeText = typeof formatPrice === 'function' ? formatPrice(fee) : `₹${fee}`;
            }
        }

        const dateStr = typeof getDeliveryDate === 'function' ? getDeliveryDate(days) : `In ${days} business days`;

        if (this.estimatedDateSpan) {
            this.estimatedDateSpan.textContent = dateStr;
        }
        if (this.shippingFeeTextSpan) {
            this.shippingFeeTextSpan.textContent = feeText;
        }
        if (this.resultBox) {
            this.resultBox.style.display = 'block';
        }
    }
};

document.addEventListener('DOMContentLoaded', () => {
    ShippingPage.init();
});
