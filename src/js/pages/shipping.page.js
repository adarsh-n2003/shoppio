/**
 * @fileoverview Shipping Page Controller for Shoppio
 * @description Manages pincode validation, shipping estimator calculations, and regional info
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
        this.shippingSpeed = document.getElementById('shipping-speed');
        this.orderAmountInput = document.getElementById('order-amount');
        this.pincodeError = document.getElementById('pincode-error');
        this.estimateResult = document.getElementById('estimate-result');
        this.deliveryDateEl = document.getElementById('delivery-date');
        this.shippingFeeEl = document.getElementById('shipping-fee');
        this.shippingNoteEl = document.getElementById('shipping-note');
        this.estimateBtn = document.getElementById('estimate-btn');
    },

    bindEvents() {
        if (this.form) {
            this.form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.calculateEstimate();
            });
        }

        if (this.estimateBtn) {
            this.estimateBtn.addEventListener('click', (e) => {
                e.preventDefault();
                this.calculateEstimate();
            });
        }

        if (this.pincodeInput) {
            this.pincodeInput.addEventListener('input', () => {
                if (this.pincodeError) {
                    this.pincodeError.style.display = 'none';
                }
            });
        }
    },

    calculateEstimate() {
        const pincode = this.pincodeInput ? this.pincodeInput.value.trim() : '';
        const speed = this.shippingSpeed ? this.shippingSpeed.value : 'standard';
        const orderAmount = this.orderAmountInput ? parseFloat(this.orderAmountInput.value) || 0 : 0;

        // Validate pincode using existing helper validatePincode
        const isValid = typeof validatePincode === 'function' 
            ? validatePincode(pincode) 
            : /^[1-9][0-9]{5}$/.test(pincode);

        if (!isValid) {
            if (this.pincodeError) this.pincodeError.style.display = 'block';
            if (this.estimateResult) this.estimateResult.style.display = 'none';
            return;
        }

        if (this.pincodeError) {
            this.pincodeError.style.display = 'none';
        }

        let days = 4;
        let feeText = '';
        let noteText = '';

        if (speed === 'express') {
            days = 2;
            const feeVal = typeof formatPrice === 'function' ? formatPrice(199) : '₹199';
            feeText = `${feeVal} (Express Flat Rate)`;
            noteText = 'Express orders are given priority packing and dispatched via air freight.';
        } else {
            days = 4;
            if (orderAmount >= 999) {
                feeText = 'FREE (Orders over ₹999)';
                noteText = 'Congratulations! Your order qualifies for Free Standard Shipping.';
            } else {
                const feeVal = typeof formatPrice === 'function' ? formatPrice(99) : '₹99';
                const diff = 999 - orderAmount;
                const diffVal = typeof formatPrice === 'function' ? formatPrice(diff) : `₹${diff}`;
                feeText = feeVal;
                noteText = `Add ${diffVal} more to your order to unlock Free Standard Shipping!`;
            }
        }

        const estimatedDateStr = typeof getDeliveryDate === 'function' 
            ? getDeliveryDate(days) 
            : new Date(Date.now() + days * 86400000).toDateString();

        if (this.deliveryDateEl) {
            this.deliveryDateEl.textContent = estimatedDateStr;
        }

        if (this.shippingFeeEl) {
            this.shippingFeeEl.textContent = feeText;
        }

        if (this.shippingNoteEl) {
            this.shippingNoteEl.textContent = noteText;
        }

        if (this.estimateResult) {
            this.estimateResult.style.display = 'block';
        }
    }
};

document.addEventListener('DOMContentLoaded', () => {
    ShippingPage.init();
});
