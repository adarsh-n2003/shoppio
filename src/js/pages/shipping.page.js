/**
 * @fileoverview Shipping Info and Delivery Estimator Page Controller
 * @description Handles pincode validation and delivery estimate calculation logic
 * @version 1.0.0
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
        this.speedSelect = document.getElementById('shipping-speed-select');
        this.orderAmountInput = document.getElementById('order-amount-input');
        this.errorMsg = document.getElementById('pincode-error-msg');
        this.resultContainer = document.getElementById('estimate-result');
        this.resPincode = document.getElementById('res-pincode');
        this.resSpeed = document.getElementById('res-speed');
        this.resDate = document.getElementById('res-date');
        this.resFee = document.getElementById('res-fee');
    },

    bindEvents() {
        if (this.form) {
            this.form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.calculateEstimate();
            });
        }

        if (this.pincodeInput) {
            this.pincodeInput.addEventListener('input', () => {
                this.clearError();
            });
        }
    },

    clearError() {
        if (this.errorMsg) {
            this.errorMsg.style.display = 'none';
        }
        if (this.pincodeInput) {
            this.pincodeInput.classList.remove('is-invalid');
        }
    },

    showError(msg) {
        if (this.errorMsg) {
            if (msg) this.errorMsg.textContent = msg;
            this.errorMsg.style.display = 'block';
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
        const speed = this.speedSelect ? this.speedSelect.value : 'standard';
        const orderAmount = this.orderAmountInput ? parseFloat(this.orderAmountInput.value) || 1000 : 1000;

        // Use validatePincode from helpers.js if available, fallback to regex
        const isValid = typeof validatePincode === 'function' 
            ? validatePincode(pincode) 
            : /^[1-9][0-9]{5}$/.test(pincode);

        if (!isValid) {
            this.showError('Please enter a valid 6-digit Indian PIN code.');
            return;
        }

        this.clearError();

        let days = 4;
        let feeText = '';
        let speedLabel = 'Standard Delivery (3-5 Days)';

        if (speed === 'express') {
            days = 2;
            speedLabel = 'Express Delivery (1-2 Days)';
            const fee = 199;
            feeText = typeof formatPrice === 'function' ? formatPrice(fee) : `₹${fee}`;
        } else {
            days = 4;
            speedLabel = 'Standard Delivery (3-5 Days)';
            if (orderAmount > 999) {
                feeText = 'FREE (Order above ₹999)';
            } else {
                const fee = 99;
                feeText = typeof formatPrice === 'function' ? formatPrice(fee) : `₹${fee}`;
            }
        }

        const deliveryDateStr = typeof getDeliveryDate === 'function' 
            ? getDeliveryDate(days) 
            : new Date(Date.now() + days * 86400000).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' });

        if (this.resPincode) this.resPincode.textContent = pincode;
        if (this.resSpeed) this.resSpeed.textContent = speedLabel;
        if (this.resDate) this.resDate.textContent = deliveryDateStr;
        if (this.resFee) this.resFee.textContent = feeText;

        if (this.resultContainer) {
            this.resultContainer.style.display = 'block';
        }

        if (typeof showToast === 'function') {
            showToast('Delivery estimate calculated successfully!', 'success');
        }
    }
};

document.addEventListener('DOMContentLoaded', () => {
    ShippingPage.init();
});

if (typeof module !== 'undefined' && module.exports) {
    module.exports = ShippingPage;
}