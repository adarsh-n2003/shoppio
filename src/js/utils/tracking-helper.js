/**
 * Order Tracking Helper Utilities
 */

const SAMPLE_ORDERS = {
  'SHP250112345': {
    orderId: 'SHP250112345',
    email: 'user@example.com',
    status: 'In Transit',
    currentStep: 3,
    carrier: 'ExpressCourier',
    trackingNumber: 'EXP987654321IN',
    estimatedDelivery: '2026-12-24',
    currentLocation: 'Mumbai Hub',
    items: [
      { name: 'Wireless Headphones', qty: 1, price: '₹2,499' }
    ],
    timeline: [
      { step: 1, title: 'Order Placed', date: '2026-12-20', completed: true },
      { step: 2, title: 'Packed', date: '2026-12-21', completed: true },
      { step: 3, title: 'Shipped', date: '2026-12-21', completed: true },
      { step: 4, title: 'Out for Delivery', date: '2026-12-24', completed: false },
      { step: 5, title: 'Delivered', date: 'Expected 2026-12-24', completed: false }
    ]
  },
  'SHP250199999': {
    orderId: 'SHP250199999',
    email: 'john@example.com',
    status: 'Delivered',
    currentStep: 5,
    carrier: 'SwiftLogistics',
    trackingNumber: 'SWF123456789IN',
    estimatedDelivery: '2026-12-19',
    currentLocation: 'Delivered to Recipient',
    items: [
      { name: 'Smart Watch Series 5', qty: 1, price: '₹4,999' }
    ],
    timeline: [
      { step: 1, title: 'Order Placed', date: '2026-12-15', completed: true },
      { step: 2, title: 'Packed', date: '2026-12-16', completed: true },
      { step: 3, title: 'Shipped', date: '2026-12-17', completed: true },
      { step: 4, title: 'Out for Delivery', date: '2026-12-19', completed: true },
      { step: 5, title: 'Delivered', date: '2026-12-19', completed: true }
    ]
  }
};

function validateOrderId(orderId) {
  if (!orderId || typeof orderId !== 'string') return false;
  const regex = /^SHP\d{9}$/;
  return regex.test(orderId.trim().toUpperCase());
}

function validateEmail(email) {
  if (!email || typeof email !== 'string') return false;
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email.trim());
}

function getTrackingInfo(orderId, email) {
  const cleanOrderId = orderId ? orderId.trim().toUpperCase() : '';
  const cleanEmail = email ? email.trim().toLowerCase() : '';

  if (!validateOrderId(cleanOrderId)) {
    return { success: false, error: 'Invalid Order ID format. Expected format: SHP followed by 9 digits (e.g. SHP250112345).' };
  }

  if (!validateEmail(cleanEmail)) {
    return { success: false, error: 'Please enter a valid email address.' };
  }

  const record = SAMPLE_ORDERS[cleanOrderId];
  if (!record) {
    return { success: false, error: 'Order not found. Please verify your Order ID and Email.' };
  }

  return {
    success: true,
    data: record
  };
}

if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    SAMPLE_ORDERS,
    validateOrderId,
    validateEmail,
    getTrackingInfo
  };
}
