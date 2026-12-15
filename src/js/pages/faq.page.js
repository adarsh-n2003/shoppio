/**
 * @fileoverview FAQ Page Controller for Shoppio
 * @description Manages FAQ data, category filtering, search input, and empty state rendering
 */

'use strict';

const FAQData = [
    {
        id: 1,
        category: 'Shipping',
        question: 'How long does shipping take?',
        answer: 'Standard shipping typically takes 3-5 business days. Express shipping options are available at checkout for 1-2 business day delivery.'
    },
    {
        id: 2,
        category: 'Shipping',
        question: 'Do you ship internationally?',
        answer: 'Yes, we ship to over 50 countries worldwide. International shipping times range from 7-14 business days depending on destination.'
    },
    {
        id: 3,
        category: 'Shipping',
        question: 'How can I track my order?',
        answer: 'Once your order has shipped, you will receive a tracking confirmation email containing your tracking number and carrier link.'
    },
    {
        id: 4,
        category: 'Returns',
        question: 'What is your return policy?',
        answer: 'We offer a 30-day hassle-free return policy for all unused items in original packaging with receipt.'
    },
    {
        id: 5,
        category: 'Returns',
        question: 'How do I initiate a return?',
        answer: 'Log in to your Shoppio account, go to My Orders, select the item you wish to return, and click Request Return to generate a pre-paid shipping label.'
    },
    {
        id: 6,
        category: 'Orders',
        question: 'Can I cancel or modify my order after it is placed?',
        answer: 'Orders can be modified or cancelled within 1 hour of placement from your account dashboard before warehouse processing begins.'
    },
    {
        id: 7,
        category: 'Orders',
        question: 'What should I do if my order arrives damaged?',
        answer: 'Please contact our customer support team within 48 hours of delivery with photos of the damaged item and packaging for an immediate replacement or refund.'
    },
    {
        id: 8,
        category: 'Payments',
        question: 'What payment methods do you accept?',
        answer: 'We accept Visa, Mastercard, American Express, PayPal, Apple Pay, Google Pay, and Shoppio Store Credit.'
    },
    {
        id: 9,
        category: 'Payments',
        question: 'Is my payment information secure?',
        answer: 'Yes, all transactions are processed through 256-bit SSL encryption and PCI-DSS compliant payment gateways. We never store raw card numbers.'
    }
];

const FAQPage = {
    activeCategory: 'All',
    searchTerm: '',

    init() {
        this.cacheDOM();
        this.bindEvents();
        this.render();
    },

    cacheDOM() {
        this.faqList = document.getElementById('faq-list');
        this.searchInput = document.getElementById('faq-search-input');
        this.categoriesContainer = document.getElementById('faq-categories');
        this.emptyState = document.getElementById('faq-empty-state');
    },

    bindEvents() {
        if (this.searchInput) {
            this.searchInput.addEventListener('input', (e) => {
                this.searchTerm = e.target.value.trim().toLowerCase();
                this.render();
            });
        }

        if (this.categoriesContainer) {
            this.categoriesContainer.addEventListener('click', (e) => {
                const btn = e.target.closest('.category-btn');
                if (!btn) return;

                const categoryButtons = this.categoriesContainer.querySelectorAll('.category-btn');
                categoryButtons.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                this.activeCategory = btn.dataset.category || 'All';
                this.render();
            });
        }
    },

    getFilteredItems() {
        return FAQData.filter(item => {
            const matchesCategory = this.activeCategory === 'All' || item.category === this.activeCategory;
            
            // Plain case-insensitive text matching
            const q = item.question.toLowerCase();
            const a = item.answer.toLowerCase();
            const term = this.searchTerm;
            const matchesSearch = !term || q.includes(term) || a.includes(term);

            return matchesCategory && matchesSearch;
        });
    },

    render() {
        if (!this.faqList || !this.emptyState) return;

        const filtered = this.getFilteredItems();

        if (filtered.length === 0) {
            this.faqList.style.display = 'none';
            this.emptyState.style.display = 'block';
            this.faqList.innerHTML = '';
            return;
        }

        this.emptyState.style.display = 'none';
        this.faqList.style.display = 'block';

        this.faqList.innerHTML = filtered.map(item => `
            <div class="faq-item" data-category="${item.category}">
                <button class="faq-question" aria-expanded="false">
                    <div>
                        <span class="faq-category-badge">${item.category}</span>
                        <div>${item.question}</div>
                    </div>
                    <i class="fas fa-chevron-down"></i>
                </button>
                <div class="faq-answer">
                    <p>${item.answer}</p>
                </div>
            </div>
        `).join('');
    }
};

document.addEventListener('DOMContentLoaded', () => {
    FAQPage.init();
});
