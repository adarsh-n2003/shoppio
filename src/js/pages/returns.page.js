/**
 * @fileoverview Page Controller for Returns Policy & Eligibility Checker
 */

'use strict';

document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('returns-checker-form');
    if (!form) return;

    const orderIdInput = document.getElementById('order-id');
    const daysInput = document.getElementById('days-since-delivery');
    const categorySelect = document.getElementById('item-category');
    const innerwearCheckbox = document.getElementById('opened-innerwear');
    const finalSaleCheckbox = document.getElementById('final-sale');

    const orderIdError = document.getElementById('order-id-error');
    const daysError = document.getElementById('days-error');
    const resultCard = document.getElementById('eligibility-result');
    const resultTitle = document.getElementById('result-title');
    const resultReason = document.getElementById('result-reason');
    const resultBadge = document.getElementById('result-badge');

    orderIdInput.addEventListener('input', () => {
        const val = orderIdInput.value.trim();
        if (val && typeof validateOrderId === 'function') {
            if (!validateOrderId(val)) {
                orderIdError.textContent = 'Order ID must start with "SHP" followed by 9 digits (e.g. SHP240912345)';
                orderIdError.style.display = 'block';
            } else {
                orderIdError.textContent = '';
                orderIdError.style.display = 'none';
            }
        } else {
            orderIdError.textContent = '';
            orderIdError.style.display = 'none';
        }
    });

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        const orderId = orderIdInput.value.trim();
        const daysVal = daysInput.value.trim();
        const category = categorySelect.value;
        const openedInnerwear = innerwearCheckbox.checked;
        const finalSale = finalSaleCheckbox.checked;

        let hasError = false;

        if (typeof validateOrderId === 'function' && !validateOrderId(orderId)) {
            orderIdError.textContent = 'Invalid Order ID format. Expected SHP + 9 digits.';
            orderIdError.style.display = 'block';
            hasError = true;
        } else {
            orderIdError.style.display = 'none';
        }

        const days = parseInt(daysVal, 10);
        if (isNaN(days) || days < 0) {
            daysError.textContent = 'Please enter a valid non-negative number of days.';
            daysError.style.display = 'block';
            hasError = true;
        } else {
            daysError.style.display = 'none';
        }

        if (hasError) {
            resultCard.style.display = 'none';
            return;
        }

        if (typeof checkReturnEligibility === 'function') {
            const result = checkReturnEligibility({
                orderId,
                daysSinceDelivery: days,
                category,
                openedInnerwear,
                finalSale
            });

            resultCard.style.display = 'block';
            resultCard.className = 'result-card ' + (result.eligible ? 'eligible' : 'ineligible');
            resultTitle.textContent = result.eligible ? 'Eligible for Return' : 'Not Eligible for Return';
            resultBadge.textContent = result.eligible ? 'ELIGIBLE' : 'INELIGIBLE';
            resultBadge.className = 'badge ' + (result.eligible ? 'badge-success' : 'badge-danger');
            resultReason.textContent = result.reason;
        }
    });
});
