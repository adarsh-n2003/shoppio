/**
 * @fileoverview Deals & Promo Code Center Page Controller for Shoppio
 * @description Controls category filtering, coupon copying/filling, and interactive discount calculator.
 * @version 1.0.0
 */

'use strict';

const CouponsPage = {
    elements: {},

    /**
     * Initializes the Deals & Coupons Page Controller
     */
    init() {
        this.cacheElements();
        this.bindEvents();
    },

    /**
     * Caches DOM elements used on the page
     */
    cacheElements() {
        this.elements = {
            form: document.getElementById('coupon-calculator-form'),
            codeInput: document.getElementById('coupon-code-input'),
            codeError: document.getElementById('coupon-code-error'),
            subtotalInput: document.getElementById('coupon-subtotal-input'),
            categorySelect: document.getElementById('coupon-category-select'),
            resultContainer: document.getElementById('coupon-calculator-result'),
            filterBtns: document.querySelectorAll('.coupon-filter-btn'),
            couponCards: document.querySelectorAll('.coupon-card'),
            tryCodeBtns: document.querySelectorAll('.try-code-btn')
        };
    },

    /**
     * Binds event listeners for filtering, try code actions, and calculation submit
     */
    bindEvents() {
        if (this.elements.form) {
            this.elements.form.addEventListener('submit', (e) => this.handleCalculateSubmit(e));
        }

        if (this.elements.codeInput) {
            this.elements.codeInput.addEventListener('input', () => this.clearInputError());
        }

        if (this.elements.filterBtns && this.elements.filterBtns.length > 0) {
            this.elements.filterBtns.forEach((btn) => {
                btn.addEventListener('click', (e) => this.handleFilterClick(e));
            });
        }

        if (this.elements.tryCodeBtns && this.elements.tryCodeBtns.length > 0) {
            this.elements.tryCodeBtns.forEach((btn) => {
                btn.addEventListener('click', (e) => this.handleTryCodeClick(e));
            });
        }
    },

    /**
     * Clears inline input error message
     */
    clearInputError() {
        if (this.elements.codeError) {
            this.elements.codeError.textContent = '';
            this.elements.codeError.style.display = 'none';
        }
        if (this.elements.codeInput) {
            this.elements.codeInput.classList.remove('invalid');
        }
    },

    /**
     * Handles filter button click and filters offer cards by category
     * @param {Event} event 
     */
    handleFilterClick(event) {
        const targetBtn = event.currentTarget;
        const selectedCategory = targetBtn.getAttribute('data-filter') || 'All';

        if (this.elements.filterBtns) {
            this.elements.filterBtns.forEach((btn) => btn.classList.remove('active'));
        }
        targetBtn.classList.add('active');

        if (this.elements.couponCards) {
            this.elements.couponCards.forEach((card) => {
                const cardCategory = card.getAttribute('data-category') || 'All';
                if (selectedCategory === 'All' || cardCategory.toLowerCase() === selectedCategory.toLowerCase() || cardCategory === 'All') {
                    card.style.display = 'flex';
                } else {
                    card.style.display = 'none';
                }
            });
        }
    },

    /**
     * Handles "Try Code" or "Copy Code" click from offer card
     * @param {Event} event 
     */
    handleTryCodeClick(event) {
        const btn = event.currentTarget;
        const code = btn.getAttribute('data-code');
        const reqCategory = btn.getAttribute('data-category') || 'All';

        if (!code) return;

        if (this.elements.codeInput) {
            this.elements.codeInput.value = code;
            this.clearInputError();
        }

        if (this.elements.categorySelect && reqCategory !== 'All') {
            this.elements.categorySelect.value = reqCategory;
        }

        // Copy code to clipboard if available
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
            navigator.clipboard.writeText(code).catch(() => {});
        }

        // Scroll to calculator section smoothly
        const calcSection = document.getElementById('coupon-calculator-section');
        if (calcSection) {
            calcSection.scrollIntoView({ behavior: 'smooth' });
        }

        if (this.elements.subtotalInput && !this.elements.subtotalInput.value) {
            this.elements.subtotalInput.focus();
        }
    },

    /**
     * Handles coupon calculator form submit
     * @param {Event} event 
     */
    handleCalculateSubmit(event) {
        if (event) {
            event.preventDefault();
        }

        const code = this.elements.codeInput ? this.elements.codeInput.value.trim() : '';
        const subtotalVal = this.elements.subtotalInput ? this.elements.subtotalInput.value : '';
        const category = this.elements.categorySelect ? this.elements.categorySelect.value : 'All';

        if (!code) {
            if (this.elements.codeError) {
                this.elements.codeError.textContent = 'Please enter a promo code.';
                this.elements.codeError.style.display = 'block';
            }
            if (this.elements.codeInput) {
                this.elements.codeInput.classList.add('invalid');
                this.elements.codeInput.focus();
            }
            return;
        }

        const subtotal = parseFloat(subtotalVal);
        if (isNaN(subtotal) || subtotal < 0) {
            this.renderResult({
                success: false,
                error: 'Please enter a valid non-negative cart subtotal.'
            });
            return;
        }

        if (typeof calculateDiscount === 'function') {
            const result = calculateDiscount({ code, subtotal, category });
            this.renderResult(result);
        } else {
            this.renderResult({
                success: false,
                error: 'Coupon calculation helper module is missing.'
            });
        }
    },

    /**
     * Formats price string using formatPrice or fallback
     * @param {number} amount 
     * @returns {string}
     */
    formatAmount(amount) {
        if (typeof formatPrice === 'function') {
            return formatPrice(amount);
        }
        return `₹${amount.toLocaleString('en-IN')}`;
    },

    /**
     * Safely renders estimation result into DOM
     * @param {Object} result 
     */
    renderResult(result) {
        const container = this.elements.resultContainer;
        if (!container) return;

        // Clear existing children
        while (container.firstChild) {
            container.removeChild(container.firstChild);
        }

        if (!result.success) {
            container.className = 'coupon-result alert alert-error';

            const icon = document.createElement('i');
            icon.className = 'fas fa-exclamation-circle';

            const wrapper = document.createElement('div');
            wrapper.className = 'result-content';

            const title = document.createElement('strong');
            title.textContent = 'Coupon Validation Error';

            const desc = document.createElement('p');
            desc.textContent = result.error || 'Unable to apply promo code.';

            wrapper.appendChild(title);
            wrapper.appendChild(desc);

            container.appendChild(icon);
            container.appendChild(wrapper);
            container.style.display = 'flex';
            return;
        }

        container.className = 'coupon-result alert alert-success';

        const icon = document.createElement('i');
        icon.className = 'fas fa-check-circle';

        const details = document.createElement('div');
        details.className = 'result-details';

        const title = document.createElement('strong');
        title.textContent = `Promo Code ${result.code} Applied!`;

        const row1 = document.createElement('p');
        row1.textContent = 'Discount Savings: ';
        const discountStrong = document.createElement('strong');
        discountStrong.textContent = this.formatAmount(result.discount);
        discountStrong.className = 'text-success';
        row1.appendChild(discountStrong);

        const row2 = document.createElement('p');
        row2.textContent = 'Final Payable Total: ';
        const totalStrong = document.createElement('strong');
        totalStrong.textContent = this.formatAmount(result.finalTotal);
        totalStrong.className = 'text-primary';
        row2.appendChild(totalStrong);

        const noteSpan = document.createElement('span');
        noteSpan.className = 'result-note';
        noteSpan.textContent = result.message || '';

        details.appendChild(title);
        details.appendChild(row1);
        details.appendChild(row2);
        details.appendChild(noteSpan);

        container.appendChild(icon);
        container.appendChild(details);
        container.style.display = 'flex';
    }
};

// Initialize on DOM ready
if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => CouponsPage.init());
    } else {
        CouponsPage.init();
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = CouponsPage;
}
