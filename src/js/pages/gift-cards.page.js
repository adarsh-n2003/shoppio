/**
 * @fileoverview E-Gift Cards Page Controller for Shoppio
 * @description Handles interactive gift card customiser, live preview, preset amounts, and balance/PIN checker.
 * @version 1.0.0
 */

'use strict';

const GiftCardsPage = {
    elements: {},

    /**
     * Initializes the Gift Cards Page Controller
     */
    init() {
        this.cacheElements();
        this.bindEvents();
        this.updateLivePreview();
    },

    /**
     * Caches DOM elements used on the gift cards page
     */
    cacheElements() {
        this.elements = {
            // Customiser Elements
            customiserForm: document.getElementById('giftcard-customiser-form'),
            themeSelect: document.getElementById('giftcard-theme-select'),
            presetBtns: document.querySelectorAll('.preset-amount-btn'),
            amountInput: document.getElementById('giftcard-amount-input'),
            recipientInput: document.getElementById('giftcard-recipient-input'),
            messageInput: document.getElementById('giftcard-message-input'),
            customiserResult: document.getElementById('customiser-result-container'),

            // Live Preview Elements
            previewCard: document.getElementById('preview-card'),
            previewThemeBadge: document.getElementById('preview-theme-badge'),
            previewRecipient: document.getElementById('preview-recipient'),
            previewAmount: document.getElementById('preview-amount'),
            previewMessage: document.getElementById('preview-message'),

            // Balance Checker Elements
            balanceForm: document.getElementById('giftcard-balance-form'),
            codeInput: document.getElementById('giftcard-code-input'),
            pinInput: document.getElementById('giftcard-pin-input'),
            quickFillBtns: document.querySelectorAll('.quick-fill-btn'),
            balanceResult: document.getElementById('balance-result-container')
        };
    },

    /**
     * Binds event listeners for forms, live preview inputs, and quick-fill buttons
     */
    bindEvents() {
        if (this.elements.themeSelect) {
            this.elements.themeSelect.addEventListener('change', () => this.updateLivePreview());
        }

        if (this.elements.amountInput) {
            this.elements.amountInput.addEventListener('input', () => {
                this.clearPresetActive();
                this.updateLivePreview();
            });
        }

        if (this.elements.recipientInput) {
            this.elements.recipientInput.addEventListener('input', () => this.updateLivePreview());
        }

        if (this.elements.messageInput) {
            this.elements.messageInput.addEventListener('input', () => this.updateLivePreview());
        }

        if (this.elements.presetBtns && this.elements.presetBtns.length > 0) {
            this.elements.presetBtns.forEach((btn) => {
                btn.addEventListener('click', (e) => this.handlePresetClick(e));
            });
        }

        if (this.elements.customiserForm) {
            this.elements.customiserForm.addEventListener('submit', (e) => this.handleCustomiserSubmit(e));
        }

        if (this.elements.quickFillBtns && this.elements.quickFillBtns.length > 0) {
            this.elements.quickFillBtns.forEach((btn) => {
                btn.addEventListener('click', (e) => this.handleQuickFillClick(e));
            });
        }

        if (this.elements.balanceForm) {
            this.elements.balanceForm.addEventListener('submit', (e) => this.handleBalanceSubmit(e));
        }
    },

    /**
     * Handles preset denomination button click
     * @param {Event} event 
     */
    handlePresetClick(event) {
        event.preventDefault();
        const btn = event.currentTarget;
        const val = btn.getAttribute('data-amount');

        this.clearPresetActive();
        btn.classList.add('active');

        if (this.elements.amountInput && val) {
            this.elements.amountInput.value = val;
            this.updateLivePreview();
        }
    },

    /**
     * Clears active state from preset denomination buttons
     */
    clearPresetActive() {
        if (this.elements.presetBtns) {
            this.elements.presetBtns.forEach((btn) => btn.classList.remove('active'));
        }
    },

    /**
     * Dynamic live preview updater
     */
    updateLivePreview() {
        const theme = this.elements.themeSelect ? this.elements.themeSelect.value : 'Birthday';
        const recipient = this.elements.recipientInput ? this.elements.recipientInput.value.trim() : '';
        const amountVal = this.elements.amountInput ? this.elements.amountInput.value : '';
        const message = this.elements.messageInput ? this.elements.messageInput.value.trim() : '';

        // Update Theme Badge and Styling
        if (this.elements.previewThemeBadge) {
            this.elements.previewThemeBadge.textContent = `${theme} Gift Card`;
        }

        if (this.elements.previewCard) {
            this.elements.previewCard.className = `giftcard-preview-card theme-${theme.toLowerCase().replace(/\s+/g, '-')}`;
        }

        // Update Recipient
        if (this.elements.previewRecipient) {
            this.elements.previewRecipient.textContent = recipient || 'Recipient Name';
        }

        // Update Amount
        if (this.elements.previewAmount) {
            const num = parseFloat(amountVal);
            if (!isNaN(num) && num > 0) {
                this.elements.previewAmount.textContent = this.formatAmount(num);
            } else {
                this.elements.previewAmount.textContent = '₹0';
            }
        }

        // Update Message
        if (this.elements.previewMessage) {
            this.elements.previewMessage.textContent = message || 'Your personal message will appear here...';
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
     * Handles E-Gift Card Customiser Form submit
     * @param {Event} event 
     */
    handleCustomiserSubmit(event) {
        if (event) event.preventDefault();

        const theme = this.elements.themeSelect ? this.elements.themeSelect.value : 'Birthday';
        const amount = this.elements.amountInput ? this.elements.amountInput.value : '';
        const recipientName = this.elements.recipientInput ? this.elements.recipientInput.value : '';
        const message = this.elements.messageInput ? this.elements.messageInput.value : '';

        if (typeof validateGiftCardCustomisation !== 'function') {
            this.renderCustomiserResult({
                success: false,
                error: 'Gift Card validation helper module is missing.'
            });
            return;
        }

        const result = validateGiftCardCustomisation({ theme, amount, recipientName, message });
        this.renderCustomiserResult(result);
    },

    /**
     * Safely renders customiser result banner into DOM
     * @param {Object} result 
     */
    renderCustomiserResult(result) {
        const container = this.elements.customiserResult;
        if (!container) return;

        while (container.firstChild) {
            container.removeChild(container.firstChild);
        }

        if (!result.success) {
            container.className = 'result-banner alert alert-error';

            const icon = document.createElement('i');
            icon.className = 'fas fa-exclamation-circle';

            const wrapper = document.createElement('div');
            wrapper.className = 'result-content';

            const title = document.createElement('strong');
            title.textContent = 'Customisation Error';

            const desc = document.createElement('p');
            desc.textContent = result.error || 'Please review inputs.';

            wrapper.appendChild(title);
            wrapper.appendChild(desc);

            container.appendChild(icon);
            container.appendChild(wrapper);
            container.style.display = 'flex';
            return;
        }

        container.className = 'result-banner alert alert-success';

        const icon = document.createElement('i');
        icon.className = 'fas fa-check-circle';

        const wrapper = document.createElement('div');
        wrapper.className = 'result-content';

        const title = document.createElement('strong');
        title.textContent = 'E-Gift Card Customised Successfully!';

        const desc = document.createElement('p');
        desc.textContent = result.summary || '';

        const note = document.createElement('span');
        note.className = 'result-note';
        note.textContent = `Voucher will be emailed to ${result.recipientName}. Click 'Proceed to Pay' to complete order.`;

        wrapper.appendChild(title);
        wrapper.appendChild(desc);
        wrapper.appendChild(note);

        container.appendChild(icon);
        container.appendChild(wrapper);
        container.style.display = 'flex';
    },

    /**
     * Handles quick-fill balance code click
     * @param {Event} event 
     */
    handleQuickFillClick(event) {
        event.preventDefault();
        const btn = event.currentTarget;
        const code = btn.getAttribute('data-code');
        const pin = btn.getAttribute('data-pin');

        if (this.elements.codeInput && code) {
            this.elements.codeInput.value = code;
        }
        if (this.elements.pinInput && pin) {
            this.elements.pinInput.value = pin;
        }

        // Trigger balance lookup automatically on quick fill
        this.handleBalanceSubmit();
    },

    /**
     * Handles Gift Card Balance Checker Form submit
     * @param {Event} event 
     */
    handleBalanceSubmit(event) {
        if (event) event.preventDefault();

        const code = this.elements.codeInput ? this.elements.codeInput.value : '';
        const pin = this.elements.pinInput ? this.elements.pinInput.value : '';

        if (typeof lookupGiftCardBalance !== 'function') {
            this.renderBalanceResult({
                success: false,
                error: 'Gift Card lookup helper module is missing.'
            });
            return;
        }

        const result = lookupGiftCardBalance(code, pin);
        this.renderBalanceResult(result);
    },

    /**
     * Safely renders balance check result into DOM
     * @param {Object} result 
     */
    renderBalanceResult(result) {
        const container = this.elements.balanceResult;
        if (!container) return;

        while (container.firstChild) {
            container.removeChild(container.firstChild);
        }

        if (!result.success) {
            container.className = 'result-banner alert alert-error';

            const icon = document.createElement('i');
            icon.className = 'fas fa-exclamation-triangle';

            const wrapper = document.createElement('div');
            wrapper.className = 'result-content';

            const title = document.createElement('strong');
            title.textContent = 'Balance Inquiry Error';

            const desc = document.createElement('p');
            desc.textContent = result.error || 'Invalid Gift Card Code or PIN.';

            wrapper.appendChild(title);
            wrapper.appendChild(desc);

            container.appendChild(icon);
            container.appendChild(wrapper);
            container.style.display = 'flex';
            return;
        }

        const isRedeemed = result.status === 'Redeemed' || result.balance === 0;
        container.className = `result-banner alert ${isRedeemed ? 'alert-warning' : 'alert-success'}`;

        const icon = document.createElement('i');
        icon.className = isRedeemed ? 'fas fa-info-circle' : 'fas fa-shield-alt';

        const wrapper = document.createElement('div');
        wrapper.className = 'result-content';

        const title = document.createElement('strong');
        title.textContent = `Gift Card Status: ${result.code}`;

        const badge = document.createElement('span');
        badge.className = `status-badge ${isRedeemed ? 'badge-redeemed' : 'badge-active'}`;
        badge.textContent = result.status;

        const balanceP = document.createElement('p');
        balanceP.textContent = 'Available Balance: ';
        const balanceStrong = document.createElement('strong');
        balanceStrong.className = isRedeemed ? 'text-muted' : 'text-success';
        balanceStrong.textContent = this.formatAmount(result.balance);
        balanceP.appendChild(balanceStrong);

        const expiryP = document.createElement('p');
        expiryP.className = 'expiry-note';
        expiryP.textContent = `Valid Until: ${result.expiry}`;

        wrapper.appendChild(title);
        wrapper.appendChild(badge);
        wrapper.appendChild(balanceP);
        wrapper.appendChild(expiryP);

        container.appendChild(icon);
        container.appendChild(wrapper);
        container.style.display = 'flex';
    }
};

// Initialize on DOM ready
if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => GiftCardsPage.init());
    } else {
        GiftCardsPage.init();
    }
}

if (typeof module !== 'undefined' && module.exports) {
    module.exports = GiftCardsPage;
}
