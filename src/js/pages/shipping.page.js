/**
 * @fileoverview Shipping Info and Delivery Estimator page logic
 * @description Handles pincode validation and delivery fee/date estimation
 */

'use strict';

document.addEventListener('DOMContentLoaded', () => {
    initShippingEstimator();
});

function initShippingEstimator() {
    const form = document.getElementById('shipping-estimator-form');
    const pincodeInput = document.getElementById('pincode-input');
    const pincodeError = document.getElementById('pincode-error');
    const orderAmountInput = document.getElementById('order-amount-input');
    const shippingSpeedSelect = document.getElementById('shipping-speed');
    const resultBox = document.getElementById('estimator-result');
    const estimatedDateEl = document.getElementById('estimated-date');
    const estimatedFeeEl = document.getElementById('estimated-fee');
    const estimatedSpeedEl = document.getElementById('estimated-speed');

    if (!form || !pincodeInput) {
        return;
    }

    // Input listener to clear error on typing
    pincodeInput.addEventListener('input', () => {
        if (pincodeError) {
            pincodeError.textContent = '';
            pincodeError.style.display = 'none';
        }
    });

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        calculateEstimate();
    });

    // Also recalculate on speed / order amount change if form is valid
    if (shippingSpeedSelect) {
        shippingSpeedSelect.addEventListener('change', () => {
            if (pincodeInput.value.trim() && validatePincode(pincodeInput.value.trim())) {
                calculateEstimate();
            }
        });
    }

    if (orderAmountInput) {
        orderAmountInput.addEventListener('input', () => {
            if (pincodeInput.value.trim() && validatePincode(pincodeInput.value.trim())) {
                calculateEstimate();
            }
        });
    }

    function calculateEstimate() {
        const rawPincode = pincodeInput.value.trim();
        const orderAmount = parseFloat(orderAmountInput ? orderAmountInput.value : '1000') || 0;
        const speed = shippingSpeedSelect ? shippingSpeedSelect.value : 'standard';

        if (!rawPincode || !validatePincode(rawPincode)) {
            if (pincodeError) {
                pincodeError.textContent = 'Please enter a valid 6-digit Indian PIN code (e.g. 110001).';
                pincodeError.style.display = 'block';
            }
            if (resultBox) {
                resultBox.style.display = 'none';
            }
            return;
        }

        if (pincodeError) {
            pincodeError.textContent = '';
            pincodeError.style.display = 'none';
        }

        let feeText = '';
        let estimatedDateStr = '';
        let speedLabel = '';

        if (speed === 'express') {
            feeText = formatPrice(199);
            estimatedDateStr = getDeliveryDate(2);
            speedLabel = 'Express Shipping (1-2 Business Days)';
        } else {
            if (orderAmount >= 999) {
                feeText = 'FREE';
            } else {
                feeText = formatPrice(99);
            }
            estimatedDateStr = getDeliveryDate(4);
            speedLabel = 'Standard Shipping (3-5 Business Days)';
        }

        if (estimatedDateEl) estimatedDateEl.textContent = estimatedDateStr;
        if (estimatedFeeEl) estimatedFeeEl.textContent = feeText;
        if (estimatedSpeedEl) estimatedSpeedEl.textContent = speedLabel;

        if (resultBox) {
            resultBox.style.display = 'block';
        }
    }
}
