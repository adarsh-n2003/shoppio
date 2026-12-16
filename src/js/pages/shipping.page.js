/**
 * @fileoverview Shipping Info & Delivery Estimator Page Controller for Shoppio
 * @description Manages pincode validation, shipping fee calculation, and delivery estimate rendering
 */

'use strict';

const ShippingPage = {
    init() {
        this.cacheDOM();
        this.bindEvents();
    },

    cacheDOM() {
        this.form = document.getElementById('shipping-estimator-form');
        this.pincodeInput = document.getElementById('pincode-input');
        this.speedSelect = document.getElementById('speed-select');
        this.orderAmountInput = document.getElementById('order-amount-input');
        this.calculateBtn = document.getElementById('calculate-btn');
        this.pincodeError = document.getElementById('pincode-error');
        this.estimateResult = document.getElementById('estimate-result');
        this.deliveryDateText = document.getElementById('delivery-date-text');
        this.shippingFeeText = document.getElementById('shipping-fee-text');
        this.pincodeDisplay = document.getElementById('pincode-display');
        this.shippingSpeedDisplay = document.getElementById('shipping-speed-display');
    },

    bindEvents() {
        if (this.form) {
            this.form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.calculateEstimate();
            });
        }

        if (this.calculateBtn) {
            this.calculateBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.calculateEstimate();
            });
        }

        if (this.pincodeInput) {
            this.pincodeInput.addEventListener('input', () => {
                if (this.pincodeError) {
                    this.pincodeError.textContent = '';
                    this.pincodeError.style.display = 'none';
                }
            });
        }
    },

    calculateEstimate() {
        if (!this.pincodeInput) return;

        const pincode = this.pincodeInput.value.trim();
        const speed = this.speedSelect ? this.speedSelect.value : 'standard';
        const rawAmount = this.orderAmountInput ? this.orderAmountInput.value.trim() : '';
        const orderAmount = rawAmount !== '' ? parseFloat(rawAmount) : 1000;

        // Inline Pincode Validation
        if (!typeof validatePincode === 'function' ? /^[1-9][0-9]{5}$/.test(pincode) : validatePincode(pincode)) {
            if (this.pincodeError) {
                this.pincodeError.textContent = '';
                this.pincodeError.style.display = 'none';
            }
        } else {
            if (this.pincodeError) {
                this.pincodeError.textContent = 'Please enter a valid 6-digit Indian pincode';
                this.pincodeError.style.display = 'block';
            }
            if (this.estimateResult) {
                this.estimateResult.style.display = 'none';
            }
            return;
        }

        let fee = 0;
        let feeString = '';
        let estimatedDateStr = '';
        let speedLabel = '';

        if (speed === 'express') {
            fee = 199;
            feeString = typeof formatPrice === 'function' ? formatPrice(199) : '₹199';
            estimatedDateStr = typeof getDeliveryDate === 'function' ? getDeliveryDate(2) : '1-2 business days';
            speedLabel = 'Express Shipping (1-2 Days)';
        } else {
            // Standard
            speedLabel = 'Standard Shipping (3-5 Days)';
            estimatedDateStr = typeof getDeliveryDate === 'function' ? getDeliveryDate(4) : '3-5 business days';

            if (orderAmount > 999) {
                fee = 0;
                feeString = 'FREE';
            } else {
                fee = 99;
                feeString = typeof formatPrice === 'function' ? formatPrice(99) : '₹99';
            }
        }

        if (this.deliveryDateText) {
            this.deliveryDateText.textContent = estimatedDateStr;
        }

        if (this.shippingFeeText) {
            this.shippingFeeText.textContent = feeString;
        }

        if (this.pincodeDisplay) {
            this.pincodeDisplay.textContent = pincode;
        }

        if (this.shippingSpeedDisplay) {
            this.shippingSpeedDisplay.textContent = speedLabel;
        }

        if (this.estimateResult) {
            this.estimateResult.style.display = 'block';
        }
    }
};

document.addEventListener('DOMContentLoaded', () => {
    ShippingPage.init();
});
