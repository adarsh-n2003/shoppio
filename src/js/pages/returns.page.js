/**
 * @fileoverview Returns Page Controller for Shoppio
 * @description Manages interactive return eligibility checking form, input validation, and result UI rendering
 */

'use strict';

const ReturnsPage = {
    init() {
        this.cacheDOM();
        this.bindEvents();
    },

    cacheDOM() {
        this.form = document.getElementById('returns-checker-form');
        this.orderIdInput = document.getElementById('order-id-input');
        this.daysInput = document.getElementById('days-input');
        this.categorySelect = document.getElementById('category-select');
        this.innerwearCheckbox = document.getElementById('innerwear-checkbox');
        this.finalSaleCheckbox = document.getElementById('final-sale-checkbox');
        this.checkBtn = document.getElementById('check-eligibility-btn');
        this.resultContainer = document.getElementById('returns-result');
        this.resultIcon = document.getElementById('result-icon');
        this.resultTitle = document.getElementById('result-title');
        this.resultMessage = document.getElementById('result-message');
        this.resultBadge = document.getElementById('result-badge');
    },

    bindEvents() {
        if (this.form) {
            this.form.addEventListener('submit', (e) => {
                e.preventDefault();
                this.handleCheck();
            });
        }
    },

    handleCheck() {
        if (!this.orderIdInput || !this.daysInput || !this.categorySelect || !this.resultContainer) return;

        const orderId = this.orderIdInput.value.trim();
        const daysSinceDelivery = this.daysInput.value.trim();
        const category = this.categorySelect.value;
        const isOpenedInnerwear = this.innerwearCheckbox ? this.innerwearCheckbox.checked : false;
        const isFinalSale = this.finalSaleCheckbox ? this.finalSaleCheckbox.checked : false;

        const result = checkReturnEligibility({
            orderId,
            daysSinceDelivery,
            category,
            isOpenedInnerwear,
            isFinalSale
        });

        this.renderResult(result);
    },

    renderResult(result) {
        if (!this.resultContainer) return;

        this.resultContainer.style.display = 'block';
        this.resultContainer.classList.remove('eligible', 'ineligible');

        if (result.isEligible) {
            this.resultContainer.classList.add('eligible');
            if (this.resultIcon) this.resultIcon.className = 'fas fa-check-circle';
            if (this.resultTitle) this.resultTitle.textContent = 'Return Eligible!';
            if (this.resultMessage) this.resultMessage.textContent = result.message;
            if (this.resultBadge) {
                this.resultBadge.textContent = `Max Return Window: ${result.maxDays} Days`;
                this.resultBadge.className = 'result-badge badge-eligible';
            }
        } else {
            this.resultContainer.classList.add('ineligible');
            if (this.resultIcon) this.resultIcon.className = 'fas fa-times-circle';
            if (this.resultTitle) this.resultTitle.textContent = 'Not Eligible for Return';
            if (this.resultMessage) this.resultMessage.textContent = result.message;
            if (this.resultBadge) {
                this.resultBadge.textContent = result.code === 'INVALID_ORDER_ID' || result.code === 'INVALID_DAYS' ? 'Validation Error' : 'Policy Exclusion';
                this.resultBadge.className = 'result-badge badge-ineligible';
            }
        }

        this.resultContainer.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
};

document.addEventListener('DOMContentLoaded', () => {
    ReturnsPage.init();
});
