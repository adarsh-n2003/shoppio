/**
 * Track Order Page Controller
 */

const TrackOrderPage = {
  init() {
    this.form = document.getElementById('tracking-form');
    this.orderInput = document.getElementById('order-id-input');
    this.emailInput = document.getElementById('email-input');
    this.orderIdError = document.getElementById('order-id-error');
    this.emailError = document.getElementById('email-error');
    this.generalError = document.getElementById('general-error');
    this.resultsCard = document.getElementById('tracking-results');

    if (!this.form) return;

    this.bindEvents();
  },

  bindEvents() {
    this.form.addEventListener('submit', (e) => this.handleSubmit(e));

    this.orderInput.addEventListener('input', () => {
      this.clearError(this.orderIdError);
      this.hideGeneralError();
    });

    this.emailInput.addEventListener('input', () => {
      this.clearError(this.emailError);
      this.hideGeneralError();
    });

    const sampleButtons = document.querySelectorAll('.sample-btn');
    sampleButtons.forEach((btn) => {
      btn.addEventListener('click', (e) => {
        const targetBtn = e.currentTarget;
        const orderId = targetBtn.getAttribute('data-order');
        const email = targetBtn.getAttribute('data-email');
        if (orderId && email) {
          this.orderInput.value = orderId;
          this.emailInput.value = email;
          this.clearError(this.orderIdError);
          this.clearError(this.emailError);
          this.hideGeneralError();
          this.performLookup(orderId, email);
        }
      });
    });
  },

  handleSubmit(e) {
    e.preventDefault();
    this.clearError(this.orderIdError);
    this.clearError(this.emailError);
    this.hideGeneralError();

    const orderId = this.orderInput.value.trim();
    const email = this.emailInput.value.trim();

    let isValid = true;
    if (!validateOrderId(orderId)) {
      this.showError(this.orderIdError, 'Invalid Order ID format. Use format SHP followed by 9 digits.');
      isValid = false;
    }
    if (!validateEmail(email)) {
      this.showError(this.emailError, 'Please enter a valid email address.');
      isValid = false;
    }

    if (!isValid) {
      if (this.resultsCard) this.resultsCard.style.display = 'none';
      return;
    }

    this.performLookup(orderId, email);
  },

  performLookup(orderId, email) {
    const result = getTrackingInfo(orderId, email);
    if (!result.success) {
      this.showGeneralError(result.error);
      if (this.resultsCard) this.resultsCard.style.display = 'none';
      return;
    }

    this.renderTrackingResults(result.data);
  },

  showError(element, message) {
    if (element) {
      element.textContent = message;
      element.style.display = 'block';
    }
  },

  clearError(element) {
    if (element) {
      element.textContent = '';
      element.style.display = 'none';
    }
  },

  showGeneralError(message) {
    if (this.generalError) {
      this.generalError.textContent = message;
      this.generalError.style.display = 'block';
    }
  },

  hideGeneralError() {
    if (this.generalError) {
      this.generalError.textContent = '';
      this.generalError.style.display = 'none';
    }
  },

  renderTrackingResults(data) {
    if (!this.resultsCard) return;

    document.getElementById('result-order-id').textContent = `Order #${data.orderId}`;
    
    const badge = document.getElementById('result-status-badge');
    badge.textContent = data.status;
    badge.className = `status-badge status-${data.status.toLowerCase().replace(/\s+/g, '-')}`;

    document.getElementById('result-carrier').textContent = `Carrier: ${data.carrier}`;
    document.getElementById('result-tracking-num').textContent = `Tracking #: ${data.trackingNumber}`;
    document.getElementById('result-location').textContent = data.currentLocation;
    document.getElementById('result-delivery-date').textContent = data.estimatedDelivery;

    // Render Timeline safely
    const timelineContainer = document.getElementById('tracking-timeline');
    timelineContainer.textContent = '';

    data.timeline.forEach((stepItem) => {
      const stepDiv = document.createElement('div');
      stepDiv.className = `timeline-step ${stepItem.completed ? 'completed' : ''} ${stepItem.step === data.currentStep ? 'current' : ''}`;

      const iconDiv = document.createElement('div');
      iconDiv.className = 'step-icon';

      const icon = document.createElement('i');
      if (stepItem.completed) {
        icon.className = 'fas fa-check';
      } else {
        icon.className = 'fas fa-circle';
      }
      iconDiv.appendChild(icon);

      const contentDiv = document.createElement('div');
      contentDiv.className = 'step-content';

      const titleEl = document.createElement('h5');
      titleEl.textContent = stepItem.title;

      const dateEl = document.createElement('span');
      dateEl.textContent = stepItem.date;

      contentDiv.appendChild(titleEl);
      contentDiv.appendChild(dateEl);

      stepDiv.appendChild(iconDiv);
      stepDiv.appendChild(contentDiv);

      timelineContainer.appendChild(stepDiv);
    });

    // Render Order Items safely
    const itemsList = document.getElementById('order-items-list');
    itemsList.textContent = '';

    data.items.forEach((item) => {
      const itemRow = document.createElement('div');
      itemRow.className = 'order-item-row';

      const nameSpan = document.createElement('span');
      nameSpan.className = 'item-name';
      nameSpan.textContent = item.name;

      const qtySpan = document.createElement('span');
      qtySpan.className = 'item-qty';
      qtySpan.textContent = `Qty: ${item.qty}`;

      const priceSpan = document.createElement('span');
      priceSpan.className = 'item-price';
      priceSpan.textContent = item.price;

      itemRow.appendChild(nameSpan);
      itemRow.appendChild(qtySpan);
      itemRow.appendChild(priceSpan);

      itemsList.appendChild(itemRow);
    });

    this.resultsCard.style.display = 'block';
  }
};

document.addEventListener('DOMContentLoaded', () => {
  TrackOrderPage.init();
});
