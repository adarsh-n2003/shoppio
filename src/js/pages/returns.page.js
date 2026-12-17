/**
 * @fileoverview Returns Page Controller for Shoppio
 * @description Manages interactive return policy eligibility checker and DOM interactions safely
 * @version 1.0.0
 */

'use strict';

const ReturnsPage = {
    init() {
        this.cacheDOM();
        if (!this.form) return;
        this.bindEvents();
    },

    cacheDOM() {
        this.form = document.getElementById('returns-checker-form');
        this.orderIdInput = document.getElementById('order-id-input');
        this.daysInput = document.getElementById('days-input');
        this.categorySelect = document.getElementById('category-select');
        this.openedInnerwearCheck = document.getElementById('opened-innerwear-check');
        this.finalSaleCheck = document.getElementById('final-sale-check');
        this.orderIdError = document.getElementById('order-id-error');
        this.resultContainer = document.getElementById('checker-result');
    },

    bindEvents() {
        if (this.form) {
            this.form.addEventListener('submit', (e) => this.handleSubmit(e));
        }

        if (this.orderIdInput) {
            this.orderIdInput.addEventListener('input', () => this.validateOrderIdInput());
        }
    },

    validateOrderIdInput() {
        if (!this.orderIdInput || !this.orderIdError) return true;
        const val = this.orderIdInput.value.trim();
        const isValid = typeof validateOrderId === 'function' ? validateOrderId(val) : /^SHP\d{9}$/.test(val);

        if (val.length > 0 && !isValid) {
            this.orderIdError.textContent = 'Invalid Order ID format. Expected format: SHP followed by 9 digits (e.g. SHP250112345).';
            this.orderIdError.style.display = 'block';
            this.orderIdInput.classList.add('is-invalid');
            return false;
        } else {
            this.orderIdError.style.display = 'none';
            this.orderIdInput.classList.remove('is-invalid');
            return true;
        }
    },

    renderAlert(isSuccess, titleText, messageText) {
        if (!this.resultContainer) return;

        this.resultContainer.textContent = '';

        const alertDiv = document.createElement('div');
        alertDiv.className = `result-alert ${isSuccess ? 'result-success' : 'result-danger'}`;
        alertDiv.setAttribute('role', 'alert');

        const icon = document.createElement('i');
        icon.className = isSuccess ? 'fas fa-check-circle' : 'fas fa-times-circle';

        const contentDiv = document.createElement('div');
        
        const title = document.createElement('strong');
        title.textContent = titleText;

        const body = document.createElement('p');
        body.textContent = messageText;

        contentDiv.appendChild(title);
        contentDiv.appendChild(body);

        alertDiv.appendChild(icon);
        alertDiv.appendChild(contentDiv);

        this.resultContainer.appendChild(alertDiv);
    },

    handleSubmit(e) {
        e.preventDefault();

        const orderId = this.orderIdInput ? this.orderIdInput.value.trim() : '';
        const days = this.daysInput ? parseInt(this.daysInput.value, 10) : 0;
        const category = this.categorySelect ? this.categorySelect.value : 'Electronics';
        const isInnerwearOpened = this.openedInnerwearCheck ? this.openedInnerwearCheck.checked : false;
        const isFinalSale = this.finalSaleCheck ? this.finalSaleCheck.checked : false;

        const isOrderIdValid = typeof validateOrderId === 'function' ? validateOrderId(orderId) : /^SHP\d{9}$/.test(orderId);

        if (!isOrderIdValid) {
            if (this.orderIdError) {
                this.orderIdError.textContent = 'Invalid Order ID format. Expected format: SHP followed by 9 digits (e.g. SHP250112345).';
                this.orderIdError.style.display = 'block';
            }
            if (this.orderIdInput) {
                this.orderIdInput.classList.add('is-invalid');
            }
            this.renderAlert(false, 'Invalid Order ID', 'Invalid Order ID format. Expected format: SHP followed by 9 digits (e.g. SHP250112345).');
            return;
        }

        if (this.orderIdError) {
            this.orderIdError.style.display = 'none';
        }
        if (this.orderIdInput) {
            this.orderIdInput.classList.remove('is-invalid');
        }

        let result;
        if (typeof checkReturnEligibility === 'function') {
            result = checkReturnEligibility({
                orderId,
                days,
                category,
                isInnerwearOpened,
                isFinalSale
            });
        } else {
            result = { eligible: true, reason: 'Eligible for return' };
        }

        if (result.eligible) {
            this.renderAlert(true, 'Eligible for Return!', result.reason || 'This item meets all eligibility criteria for return.');
        } else {
            this.renderAlert(false, 'Not Eligible for Return', result.reason || result.error || 'This item does not meet the return eligibility criteria.');
        }
    }
};

document.addEventListener('DOMContentLoaded', () => {
    ReturnsPage.init();
});
