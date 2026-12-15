/**
 * @fileoverview Shipping & Delivery Estimator Page Script
 * @description Manages pincode validation, shipping speed options, subtotal threshold calculations, and delivery date estimation.
 */

'use strict';

const ShippingPage = {
    /**
     * Initialise shipping page events and controls
     */
    init() {
        this.cacheElements();
        this.bindEvents();
    },

    /**
     * Cache DOM elements
     */
    cacheElements() {
        this.pincodeInput = document.getElementById('pincode-input');
        this.pincodeError = document.getElementById('pincode-error');
        this.subtotalInput = document.getElementById('subtotal-input');
        this.calculateBtn = document.getElementById('calculate-btn');
        this.estimatorResult = document.getElementById('estimator-result');
        this.pincodeOutput = document.getElementById('pincode-output');
        this.deliveryDateOutput = document.getElementById('delivery-date-output');
        this.shippingFeeOutput = document.getElementById('shipping-fee-output');
        this.shippingSpeedOutput = document.getElementById('shipping-speed-output');
        this.estimatorNote = document.getElementById('estimator-note');
    },

    /**
     * Bind event listeners
     */
    bindEvents() {
        if (this.calculateBtn) {
            this.calculateBtn.addEventListener('click', () => this.calculateDelivery());
        }

        if (this.pincodeInput) {
            this.pincodeInput.addEventListener('input', () => {
                this.clearError();
            });

            this.pincodeInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    this.calculateDelivery();
                }
            });
        }

        if (this.subtotalInput) {
            this.subtotalInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    this.calculateDelivery();
                }
            });
        }

        const speedInputs = document.querySelectorAll('input[name="shipping-speed"]');
        speedInputs.forEach((input) => {
            input.addEventListener('change', () => {
                if (this.pincodeInput && this.pincodeInput.value.trim().length === 6) {
                    this.calculateDelivery();
                }
            });
        });
    },

    /**
     * Clear inline validation error
     */
    clearError() {
        if (this.pincodeError) {
            this.pincodeError.style.display = 'none';
        }
        if (this.pincodeInput) {
            this.pincodeInput.classList.remove('input-error');
        }
    },

    /**
     * Show inline validation error
     * @param {string} message 
     */
    showError(message) {
        if (this.pincodeError) {
            this.pincodeError.textContent = message || 'Please enter a valid 6-digit Indian pincode (e.g. 110001).';
            this.pincodeError.style.display = 'block';
        }
        if (this.pincodeInput) {
            this.pincodeInput.classList.add('input-error');
        }
        if (this.estimatorResult) {
            this.estimatorResult.style.display = 'none';
        }
        if (typeof showToast === 'function') {
            showToast(message || 'Please enter a valid 6-digit Indian pincode.', 'error');
        }
    },

    /**
     * Calculate delivery date and shipping fee
     */
    calculateDelivery() {
        const pincode = this.pincodeInput ? this.pincodeInput.value.trim() : '';

        // Validate 6-digit Indian pincode using helper function validatePincode
        const isValid = typeof validatePincode === 'function' 
            ? validatePincode(pincode) 
            : /^[1-9][0-9]{5}$/.test(pincode);

        if (!isValid) {
            this.showError('Please enter a valid 6-digit Indian pincode (e.g. 110001).');
            return;
        }

        this.clearError();

        // Get subtotal
        const rawSubtotal = this.subtotalInput ? parseFloat(this.subtotalInput.value) : 1000;
        const subtotal = isNaN(rawSubtotal) || rawSubtotal < 0 ? 0 : rawSubtotal;

        // Get selected speed
        const selectedSpeedInput = document.querySelector('input[name="shipping-speed"]:checked');
        const speed = selectedSpeedInput ? selectedSpeedInput.value : 'standard';

        let fee = 0;
        let days = 4;
        let speedLabel = 'Standard Shipping (3-4 Days)';
        let noteText = '';

        if (speed === 'express') {
            fee = 199;
            days = 2;
            speedLabel = 'Express Shipping (1-2 Days)';
            noteText = 'Express shipping flat fee of ₹199 applied with priority air transit.';
        } else {
            // Standard shipping fee logic
            if (subtotal >= 999) {
                fee = 0;
                noteText = 'Congratulations! Your order subtotal is ₹999 or higher, so Standard Shipping is FREE!';
            } else {
                fee = 99;
                const needed = 999 - subtotal;
                const formattedNeeded = typeof formatPrice === 'function' ? formatPrice(needed) : `₹${needed}`;
                noteText = `Add ${formattedNeeded} more to your order subtotal for FREE Standard Shipping!`;
            }
            days = 4;
            speedLabel = 'Standard Shipping (3-4 Days)';
        }

        // Calculate delivery date using helper function getDeliveryDate
        const estimatedDateStr = typeof getDeliveryDate === 'function' 
            ? getDeliveryDate(days) 
            : new Date(Date.now() + days * 86400000).toDateString();

        const formattedFee = fee === 0 
            ? 'FREE' 
            : (typeof formatPrice === 'function' ? formatPrice(fee) : `₹${fee}`);

        // Update DOM result
        if (this.pincodeOutput) this.pincodeOutput.textContent = pincode;
        if (this.deliveryDateOutput) this.deliveryDateOutput.textContent = estimatedDateStr;
        if (this.shippingFeeOutput) this.shippingFeeOutput.textContent = formattedFee;
        if (this.shippingSpeedOutput) this.shippingSpeedOutput.textContent = speedLabel;
        if (this.estimatorNote) this.estimatorNote.textContent = noteText;

        if (this.estimatorResult) {
            this.estimatorResult.style.display = 'block';
        }
    }
};

// Initialise on DOM ready
document.addEventListener('DOMContentLoaded', () => {
    ShippingPage.init();
});

// Export for module tests if needed
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ShippingPage;
}
