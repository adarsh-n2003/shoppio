/**
 * @fileoverview Shipping Page Controller for Shoppio
 * @description Manages delivery estimation logic, pincode validation, and shipping fee calculations
 */

'use strict';

const ShippingPage = {
    /**
     * Initialize the Shipping Page Controller
     */
    init() {
        this.form = document.getElementById('estimator-form');
        this.pincodeInput = document.getElementById('pincode-input');
        this.subtotalInput = document.getElementById('subtotal-input');
        this.speedSelect = document.getElementById('shipping-speed-select');
        this.errorMsg = document.getElementById('pincode-error');
        this.resultContainer = document.getElementById('estimate-result');
        this.dateDisplay = document.getElementById('estimated-date');
        this.feeDisplay = document.getElementById('shipping-fee');
        this.notesDisplay = document.getElementById('shipping-notes');

        if (!this.form) return;

        this.bindEvents();
    },

    /**
     * Bind form and input listeners
     */
    bindEvents() {
        this.form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.calculateEstimate();
        });

        if (this.pincodeInput) {
            this.pincodeInput.addEventListener('input', () => {
                if (this.errorMsg) {
                    this.errorMsg.style.display = 'none';
                }
            });
        }
    },

    /**
     * Calculate delivery estimate based on pincode, subtotal, and shipping speed
     */
    calculateEstimate() {
        const pincode = this.pincodeInput ? this.pincodeInput.value.trim() : '';
        
        // Validate Indian 6-digit PIN code using helper
        if (typeof validatePincode === 'function' && !validatePincode(pincode)) {
            if (this.errorMsg) {
                this.errorMsg.style.display = 'block';
            }
            if (this.resultContainer) {
                this.resultContainer.style.display = 'none';
            }
            if (typeof showToast === 'function') {
                showToast('Please enter a valid 6-digit Indian PIN code', 'error');
            }
            return false;
        }

        // Hide error message if valid
        if (this.errorMsg) {
            this.errorMsg.style.display = 'none';
        }

        const subtotal = this.subtotalInput ? (parseFloat(this.subtotalInput.value) || 0) : 1000;
        const speed = this.speedSelect ? this.speedSelect.value : 'standard';

        let feeText = '';
        let estimatedDateText = '';
        let notesText = '';

        if (speed === 'express') {
            const dateStr = typeof getDeliveryDate === 'function' ? getDeliveryDate(2) : '1-2 Days';
            estimatedDateText = dateStr;
            feeText = typeof formatPrice === 'function' ? formatPrice(199) : '₹199';
            notesText = 'Express shipping flat fee of ₹199 applied (1-2 business days).';
        } else {
            const dateStr = typeof getDeliveryDate === 'function' ? getDeliveryDate(4) : '3-5 Days';
            estimatedDateText = dateStr;
            
            if (subtotal > 999) {
                feeText = 'FREE';
                notesText = 'Free standard shipping applied for order total over ₹999!';
            } else {
                feeText = typeof formatPrice === 'function' ? formatPrice(99) : '₹99';
                const diff = 1000 - subtotal;
                const formattedDiff = typeof formatPrice === 'function' ? formatPrice(diff) : `₹${diff}`;
                notesText = `Standard shipping fee of ₹99 applied. Add ${formattedDiff} more to get FREE shipping!`;
            }
        }

        if (this.dateDisplay) {
            this.dateDisplay.textContent = estimatedDateText;
        }

        if (this.feeDisplay) {
            this.feeDisplay.textContent = feeText;
        }

        if (this.notesDisplay) {
            this.notesDisplay.textContent = notesText;
        }

        if (this.resultContainer) {
            this.resultContainer.style.display = 'block';
        }

        if (typeof showToast === 'function') {
            showToast('Delivery estimate calculated!', 'success');
        }

        return true;
    }
};

// Export for tests if module environment, else initialize on DOMContentLoaded
if (typeof module !== 'undefined' && module.exports) {
    module.exports = ShippingPage;
}

if (typeof document !== 'undefined') {
    document.addEventListener('DOMContentLoaded', () => {
        ShippingPage.init();
    });
}
