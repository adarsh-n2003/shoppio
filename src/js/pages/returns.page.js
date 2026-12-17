/**
 * Controller for Returns Policy & Eligibility Checker page
 */

const ReturnsPage = {
  init() {
    this.form = document.getElementById('returns-checker-form');
    this.orderIdInput = document.getElementById('returns-order-id');
    this.orderIdError = document.getElementById('order-id-error');
    this.daysInput = document.getElementById('returns-days-delivery');
    this.categorySelect = document.getElementById('returns-category');
    this.openedInnerwearCheck = document.getElementById('flag-opened-innerwear');
    this.finalSaleCheck = document.getElementById('flag-final-sale');
    this.resultContainer = document.getElementById('returns-eligibility-result');

    if (!this.form) return;

    this.bindEvents();
  },

  bindEvents() {
    if (this.orderIdInput) {
      this.orderIdInput.addEventListener('input', () => this.validateOrderId());
    }

    if (this.form) {
      this.form.addEventListener('submit', (e) => this.handleSubmit(e));
    }
  },

  validateOrderId() {
    const val = this.orderIdInput ? this.orderIdInput.value.trim() : '';
    const helper = window.ReturnsHelper || (typeof ReturnsHelper !== 'undefined' ? ReturnsHelper : null);
    const isValid = helper && helper.isValidOrderId ? helper.isValidOrderId(val) : /^SHP\d{9}$/.test(val);

    if (val.length > 0 && !isValid) {
      if (this.orderIdInput) this.orderIdInput.classList.add('invalid');
      if (this.orderIdError) {
        this.orderIdError.textContent = 'Invalid Order ID format. Example: SHP250112345';
        this.orderIdError.style.display = 'block';
      }
      return false;
    } else {
      if (this.orderIdInput) this.orderIdInput.classList.remove('invalid');
      if (this.orderIdError) {
        this.orderIdError.textContent = '';
        this.orderIdError.style.display = 'none';
      }
      return true;
    }
  },

  handleSubmit(e) {
    e.preventDefault();

    const orderId = this.orderIdInput ? this.orderIdInput.value.trim() : '';
    const daysSinceDelivery = this.daysInput ? this.daysInput.value : '';
    const category = this.categorySelect ? this.categorySelect.value : '';
    const isOpenedInnerwear = this.openedInnerwearCheck ? this.openedInnerwearCheck.checked : false;
    const isFinalSale = this.finalSaleCheck ? this.finalSaleCheck.checked : false;

    if (!this.validateOrderId() || !orderId) {
      if (this.orderIdError && !orderId) {
        this.orderIdError.textContent = 'Order ID is required (e.g. SHP250112345).';
        this.orderIdError.style.display = 'block';
      }
      return;
    }

    const helper = window.ReturnsHelper || (typeof ReturnsHelper !== 'undefined' ? ReturnsHelper : null);
    if (!helper || typeof helper.checkReturnEligibility !== 'function') {
      console.error('ReturnsHelper library not loaded');
      return;
    }

    const result = helper.checkReturnEligibility({
      orderId,
      daysSinceDelivery,
      category,
      isOpenedInnerwear,
      isFinalSale,
    });

    this.renderResult(result);
  },

  renderResult(result) {
    if (!this.resultContainer) return;

    this.resultContainer.replaceChildren();
    this.resultContainer.style.display = 'block';

    const badge = document.createElement('div');
    const icon = document.createElement('i');
    const msg = document.createElement('p');
    msg.className = 'result-message';

    if (result.error) {
      this.resultContainer.className = 'returns-result-box error';
      badge.className = 'result-status-badge badge-error';
      icon.className = 'fas fa-exclamation-triangle';
      badge.appendChild(icon);
      badge.appendChild(document.createTextNode(' Validation Error'));
      msg.textContent = result.error;
    } else if (result.eligible) {
      this.resultContainer.className = 'returns-result-box eligible';
      badge.className = 'result-status-badge badge-eligible';
      icon.className = 'fas fa-check-circle';
      badge.appendChild(icon);
      badge.appendChild(document.createTextNode(' Eligible for Return'));
      msg.textContent = result.reason;
    } else {
      this.resultContainer.className = 'returns-result-box ineligible';
      badge.className = 'result-status-badge badge-ineligible';
      icon.className = 'fas fa-times-circle';
      badge.appendChild(icon);
      badge.appendChild(document.createTextNode(' Ineligible for Return'));
      msg.textContent = result.reason;
    }

    this.resultContainer.appendChild(badge);
    this.resultContainer.appendChild(msg);
  }
};

document.addEventListener('DOMContentLoaded', () => {
  ReturnsPage.init();
});
