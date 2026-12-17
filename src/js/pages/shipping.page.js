/**
 * @fileoverview Shipping Page Controller for Shoppio
 * @description Manages interactive delivery estimator widget, pincode validation, and DOM rendering safely
 * @version 1.0.0
 */

'use strict';

const ShippingPage = {
    init() {
        this.cacheDOM();
        if (!this.form) return;
        this.bindEvents();
    },

    cacheDOM() {
        this.form = document.getElementById('shipping-estimator-form');
        this.pincodeInput = document.getElementById('pincode-input');
        this.subtotalInput = document.getElementById('subtotal-input');
        this.speedSelect = document.getElementById('speed-select');
        this.pincodeError = document.getElementById('pincode-error');
        this.resultContainer = document.getElementById('estimator-result');
    },

    bindEvents() {
        if (this.form) {
            this.form.addEventListener('submit', (e) => this.handleSubmit(e));
        }

        if (this.pincodeInput) {
            this.pincodeInput.addEventListener('input', () => this.validatePincodeInput());
        }
    },

    validatePincodeInput() {
        if (!this.pincodeInput || !this.pincodeError) return true;
        const val = this.pincodeInput.value.trim();
        const isValid = typeof validateShippingPincode === 'function' 
            ? validateShippingPincode(val) 
            : /^[1-9][0-9]{5}$/.test(val);

        if (val.length > 0 && !isValid) {
            this.pincodeError.textContent = 'Please enter a valid 6-digit Indian PIN code (e.g. 110001).';
            this.pincodeError.style.display = 'block';
            this.pincodeInput.classList.add('is-invalid');
            return false;
        } else {
            this.pincodeError.style.display = 'none';
            this.pincodeInput.classList.remove('is-invalid');
            return true;
        }
    },

    renderResult(calcResult) {
        if (!this.resultContainer) return;

        this.resultContainer.textContent = '';

        const alertDiv = document.createElement('div');
        alertDiv.className = `result-alert ${calcResult.valid ? 'result-success' : 'result-danger'}`;
        alertDiv.setAttribute('role', 'alert');

        const icon = document.createElement('i');
        icon.className = calcResult.valid ? 'fas fa-check-circle' : 'fas fa-times-circle';

        const contentDiv = document.createElement('div');
        
        const title = document.createElement('strong');
        if (!calcResult.valid) {
            title.textContent = 'Estimation Error';
            const body = document.createElement('p');
            body.textContent = calcResult.error || 'Invalid details provided.';
            contentDiv.appendChild(title);
            contentDiv.appendChild(body);
        } else {
            title.textContent = calcResult.isFree 
                ? 'FREE Delivery Eligible!' 
                : `${calcResult.speed} Shipping Estimate`;

            const deliveryDateStr = typeof getDeliveryDate === 'function'
                ? getDeliveryDate(calcResult.deliveryDays)
                : `${calcResult.deliveryDays} Business Days`;

            const priceStr = calcResult.isFree
                ? 'FREE (₹0)'
                : (typeof formatPrice === 'function' ? formatPrice(calcResult.fee) : `₹${calcResult.fee}`);

            const detailsP = document.createElement('p');
            detailsP.textContent = `Estimated Delivery: ${deliveryDateStr} | Shipping Fee: ${priceStr}`;

            const subtextP = document.createElement('p');
            subtextP.className = 'estimator-subtext';
            if (calcResult.isFree) {
                subtextP.textContent = `Congratulations! Your subtotal exceeds ₹999, qualifying your order for FREE Standard Delivery.`;
            } else if (calcResult.speed === 'Standard') {
                const diff = Math.max(0, 1000 - calcResult.subtotal);
                subtextP.textContent = `Add ₹${diff} more to your cart to unlock FREE Standard Shipping!`;
            } else {
                subtextP.textContent = `Express Delivery gets your package delivered in just 2 days.`;
            }

            contentDiv.appendChild(title);
            contentDiv.appendChild(detailsP);
            contentDiv.appendChild(subtextP);
        }

        alertDiv.appendChild(icon);
        alertDiv.appendChild(contentDiv);

        this.resultContainer.appendChild(alertDiv);
    },

    handleSubmit(e) {
        e.preventDefault();

        const pincode = this.pincodeInput ? this.pincodeInput.value.trim() : '';
        const subtotal = this.subtotalInput ? this.subtotalInput.value : 0;
        const speed = this.speedSelect ? this.speedSelect.value : 'standard';

        const isPincodeValid = typeof validateShippingPincode === 'function'
            ? validateShippingPincode(pincode)
            : /^[1-9][0-9]{5}$/.test(pincode);

        if (!isPincodeValid) {
            if (this.pincodeError) {
                this.pincodeError.textContent = 'Please enter a valid 6-digit Indian PIN code (e.g. 110001).';
                this.pincodeError.style.display = 'block';
            }
            if (this.pincodeInput) {
                this.pincodeInput.classList.add('is-invalid');
            }
            this.renderResult({ valid: false, error: 'Please enter a valid 6-digit Indian PIN code (e.g. 110001).' });
            return;
        }

        if (this.pincodeError) {
            this.pincodeError.style.display = 'none';
        }
        if (this.pincodeInput) {
            this.pincodeInput.classList.remove('is-invalid');
        }

        let calcResult;
        if (typeof calculateShippingFee === 'function') {
            calcResult = calculateShippingFee({ pincode, subtotal, speed });
        } else {
            calcResult = { valid: true, speed: speed === 'express' ? 'Express' : 'Standard', fee: speed === 'express' ? 199 : 99, isFree: false, deliveryDays: speed === 'express' ? 2 : 4, subtotal: parseFloat(subtotal) };
        }

        this.renderResult(calcResult);
    }
};

document.addEventListener('DOMContentLoaded', () => {
    ShippingPage.init();
});
