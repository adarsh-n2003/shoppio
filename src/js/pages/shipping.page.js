/**
 * @fileoverview Shipping Page Controller for Shoppio
 * @description Manages interactive DOM events, real-time PIN code validation, and shipping fee estimation
 * @version 1.0.0
 */

'use strict';

const ShippingPage = {
    elements: {},

    /**
     * Initializes the Shipping Page Controller
     */
    init() {
        this.cacheElements();
        this.bindEvents();
    },

    /**
     * Caches DOM elements used by the shipping estimator widget
     */
    cacheElements() {
        this.elements = {
            form: document.getElementById('shipping-estimator-form'),
            pincodeInput: document.getElementById('pincode-input'),
            pincodeError: document.getElementById('pincode-error'),
            subtotalInput: document.getElementById('subtotal-input'),
            speedSelect: document.getElementById('speed-select'),
            resultContainer: document.getElementById('estimator-result')
        };
    },

    /**
     * Binds event listeners for form submission and pincode input validation
     */
    bindEvents() {
        if (this.elements.pincodeInput) {
            this.elements.pincodeInput.addEventListener('input', () => this.validatePincodeField());
            this.elements.pincodeInput.addEventListener('blur', () => this.validatePincodeField());
        }

        if (this.elements.form) {
            this.elements.form.addEventListener('submit', (e) => this.handleEstimateSubmit(e));
        }
    },

    /**
     * Validates the pincode field in real-time and updates inline error UI
     * @returns {boolean} True if pincode is valid
     */
    validatePincodeField() {
        const input = this.elements.pincodeInput;
        const errorEl = this.elements.pincodeError;

        if (!input || !errorEl) return false;

        const val = input.value.trim();

        if (!val) {
            errorEl.textContent = 'PIN code is required.';
            errorEl.style.display = 'block';
            input.classList.add('invalid');
            return false;
        }

        const isValid = typeof validateShippingPincode === 'function'
            ? validateShippingPincode(val)
            : /^[1-9][0-9]{5}$/.test(val);

        if (!isValid) {
            errorEl.textContent = 'Please enter a valid 6-digit Indian PIN code (e.g., 110001).';
            errorEl.style.display = 'block';
            input.classList.add('invalid');
            return false;
        }

        errorEl.textContent = '';
        errorEl.style.display = 'none';
        input.classList.remove('invalid');
        return true;
    },

    /**
     * Handles shipping estimator form submission
     * @param {Event} event 
     */
    handleEstimateSubmit(event) {
        if (event) {
            event.preventDefault();
        }

        const isPincodeValid = this.validatePincodeField();
        if (!isPincodeValid) {
            if (this.elements.pincodeInput) {
                this.elements.pincodeInput.focus();
            }
            return;
        }

        const pincode = this.elements.pincodeInput ? this.elements.pincodeInput.value.trim() : '';
        const subtotalVal = this.elements.subtotalInput ? this.elements.subtotalInput.value : 0;
        const speed = this.elements.speedSelect ? this.elements.speedSelect.value : 'standard';

        const subtotal = parseFloat(subtotalVal);
        if (isNaN(subtotal) || subtotal < 0) {
            this.renderResult({
                success: false,
                error: 'Please enter a valid non-negative order subtotal.'
            });
            return;
        }

        if (typeof estimateShipping === 'function') {
            const result = estimateShipping({ pincode, subtotal, speed });
            this.renderResult(result);
        } else {
            this.renderResult({
                success: false,
                error: 'Shipping helper module is missing.'
            });
        }
    },

    /**
     * Renders estimation results or error alerts into DOM using safe DOM creation methods
     * @param {Object} result 
     */
    renderResult(result) {
        const container = this.elements.resultContainer;
        if (!container) return;

        // Clear existing content safely
        while (container.firstChild) {
            container.removeChild(container.firstChild);
        }

        if (!result.success) {
            container.className = 'estimator-result alert alert-error';

            const icon = document.createElement('i');
            icon.className = 'fas fa-exclamation-circle';

            const wrapper = document.createElement('div');
            const title = document.createElement('strong');
            title.textContent = 'Calculation Error';
            const desc = document.createElement('p');
            desc.textContent = result.error || 'An error occurred.';

            wrapper.appendChild(title);
            wrapper.appendChild(desc);

            container.appendChild(icon);
            container.appendChild(wrapper);
            container.style.display = 'flex';
            return;
        }

        const feeFormatted = result.fee === 0 ? 'FREE' : `₹${result.fee}`;
        const speedTitleText = this.elements.speedSelect && this.elements.speedSelect.value === 'express'
            ? 'Express Delivery (2 Days)'
            : 'Standard Delivery (4 Days)';

        container.className = 'estimator-result alert alert-success';

        const icon = document.createElement('i');
        icon.className = 'fas fa-truck';

        const details = document.createElement('div');
        details.className = 'result-details';

        const title = document.createElement('strong');
        title.textContent = speedTitleText;

        const feeP = document.createElement('p');
        feeP.textContent = 'Delivery Fee: ';
        const feeStrong = document.createElement('strong');
        feeStrong.textContent = feeFormatted;
        feeP.appendChild(feeStrong);

        const dateP = document.createElement('p');
        dateP.textContent = 'Estimated Delivery Date: ';
        const dateStrong = document.createElement('strong');
        dateStrong.textContent = result.deliveryDate || '';
        dateP.appendChild(dateStrong);

        const noteSpan = document.createElement('span');
        noteSpan.className = 'result-note';
        noteSpan.textContent = result.message || '';

        details.appendChild(title);
        details.appendChild(feeP);
        details.appendChild(dateP);
        details.appendChild(noteSpan);

        container.appendChild(icon);
        container.appendChild(details);
        container.style.display = 'flex';
    }
};

// Initialize on DOM load
if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => ShippingPage.init());
    } else {
        ShippingPage.init();
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = ShippingPage;
}
