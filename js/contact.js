/**
 * OMNISCENT — Page 15: Contact Us & Support Logic
 * Handles validated inquiry form + saved ticket history in localStorage,
 * 14-day return eligibility calculator, boutique location filter, and FAQ accordion.
 */

(function () {
  'use strict';

  var Store = window.OmniscentStore;
  if (!Store) return;

  var state = {
    inquiries: Store.load(Store.STORAGE_KEYS.INQUIRIES, []),
    selectedCity: 'All',
    faqQuery: ''
  };

  function setError(inputId, errId, msg) {
    var input = document.getElementById(inputId);
    var err = document.getElementById(errId);
    if (input) input.classList.toggle('is-invalid', Boolean(msg));
    if (err) err.textContent = msg || '';
  }

  function renderInquiries() {
    var list = document.getElementById('recent-tickets-list');
    if (!list) return;

    if (state.inquiries.length === 0) {
      list.innerHTML =
        '<p class="lead-text" style="font-size:0.86rem">No support tickets submitted from this browser yet. Submitted inquiries appear here for quick reference.</p>';
      return;
    }

    list.innerHTML = state.inquiries
      .slice(0, 5)
      .map(function (tkt) {
        return (
          '<article class="soft-surface" style="padding:1rem;margin-bottom:0.75rem">' +
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;flex-wrap:wrap">' +
          '<strong>' + Store.escapeHtml(tkt.ticketId) + ' — ' + Store.escapeHtml(tkt.topic) + '</strong>' +
          '<span class="status-pill status-processing">Open · ' + Store.escapeHtml(tkt.date) + '</span>' +
          '</div>' +
          '<p class="lead-text" style="font-size:0.84rem;margin-top:0.35rem">' + Store.escapeHtml(tkt.message) + '</p>' +
          '<p class="lead-text" style="font-size:0.78rem;margin-top:0.35rem">Reply via ' + Store.escapeHtml(tkt.channel) + ' (' + Store.escapeHtml(tkt.email) + ')' +
          (tkt.orderId ? ' · Order ' + Store.escapeHtml(tkt.orderId) : '') + '</p>' +
          '</article>'
        );
      })
      .join('');
  }

  function renderStores() {
    var grid = document.getElementById('stores-grid');
    if (!grid) return;

    var filtered = Store.STORES.filter(function (store) {
      return state.selectedCity === 'All' || store.city === state.selectedCity;
    });

    grid.innerHTML = filtered
      .map(function (store) {
        var services = store.services
          .map(function (srv) {
            return '<span class="status-pill status-rose">' + Store.escapeHtml(srv) + '</span>';
          })
          .join(' ');
        return (
          '<article class="store-card">' +
          '<span class="eyebrow-row" style="font-size:0.68rem">' + Store.escapeHtml(store.city) + '</span>' +
          '<h3 style="font-family:var(--font-serif);font-size:1.25rem;margin:0.2rem 0">' + Store.escapeHtml(store.name) + '</h3>' +
          '<p class="lead-text" style="font-size:0.86rem">' + Store.escapeHtml(store.address) + '</p>' +
          '<p class="lead-text" style="font-size:0.84rem"><strong>Hours:</strong> ' + Store.escapeHtml(store.hours) + '</p>' +
          '<p class="lead-text" style="font-size:0.84rem"><strong>Phone:</strong> ' + Store.escapeHtml(store.phone) + '</p>' +
          '<div style="display:flex;flex-wrap:wrap;gap:0.4rem;margin-top:0.35rem">' + services + '</div>' +
          '</article>'
        );
      })
      .join('');
  }

  function renderFaqs() {
    var list = document.getElementById('faq-accordion');
    if (!list) return;

    var q = state.faqQuery.trim().toLowerCase();
    var filtered = Store.FAQS.filter(function (faq) {
      if (!q) return true;
      return (
        faq.question.toLowerCase().indexOf(q) !== -1 ||
        faq.answer.toLowerCase().indexOf(q) !== -1 ||
        faq.category.toLowerCase().indexOf(q) !== -1
      );
    });

    if (filtered.length === 0) {
      list.innerHTML =
        '<div class="empty-state">' +
        '<p class="lead-text" style="margin:0 auto">No FAQ entries match "' + Store.escapeHtml(state.faqQuery) + '".</p>' +
        '</div>';
      return;
    }

    list.innerHTML = filtered
      .map(function (faq, index) {
        var openByDefault = index === 0 && !q;
        return (
          '<div class="accordion-item">' +
          '<button type="button" class="accordion-trigger" aria-expanded="' + String(openByDefault) + '" aria-controls="panel-' + faq.id + '">' +
          '<span>' + Store.escapeHtml(faq.question) + '</span>' +
          '<span aria-hidden="true">' + (openByDefault ? '−' : '+') + '</span>' +
          '</button>' +
          '<div id="panel-' + faq.id + '" class="accordion-panel ' + (openByDefault ? 'open' : '') + '">' +
          '<p style="margin:0">' + Store.escapeHtml(faq.answer) + '</p>' +
          '</div>' +
          '</div>'
        );
      })
      .join('');
  }

  function bindEvents() {
    // Character counter on message textarea
    var msgInput = document.getElementById('contact-message');
    var charCounter = document.getElementById('message-char-count');
    if (msgInput && charCounter) {
      msgInput.addEventListener('input', function () {
        var len = msgInput.value.length;
        charCounter.textContent = len + ' / 500 characters';
      });
    }

    // Contact inquiry form validation & submit
    var form = document.getElementById('contact-form');
    var banner = document.getElementById('contact-feedback');
    if (form) {
      form.addEventListener('submit', function (event) {
        event.preventDefault();
        var name = document.getElementById('contact-name').value.trim();
        var email = document.getElementById('contact-email').value.trim();
        var orderId = document.getElementById('contact-order-id').value.trim().toUpperCase();
        var topic = document.getElementById('contact-topic').value;
        var channel = document.getElementById('contact-channel').value;
        var message = document.getElementById('contact-message').value.trim();

        var valid = true;

        if (name.length < 2) {
          setError('contact-name', 'err-contact-name', 'Please enter your full name (at least 2 characters).');
          valid = false;
        } else {
          setError('contact-name', 'err-contact-name', '');
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          setError('contact-email', 'err-contact-email', 'Enter a valid email address (e.g. name@domain.com).');
          valid = false;
        } else {
          setError('contact-email', 'err-contact-email', '');
        }

        if (orderId && !/^OMN-\d{4}(?:-\d{4})?$/.test(orderId)) {
          setError('contact-order-id', 'err-contact-order', 'Enter a valid Omniscent order ID (for example OMN-2618 or OMN-2026-1234), or leave blank.');
          valid = false;
        } else {
          setError('contact-order-id', 'err-contact-order', '');
        }

        if (!topic) {
          setError('contact-topic', 'err-contact-topic', 'Please select an inquiry topic.');
          valid = false;
        } else {
          setError('contact-topic', 'err-contact-topic', '');
        }

        if (message.length < 15) {
          setError('contact-message', 'err-contact-message', 'Please describe your inquiry in at least 15 characters.');
          valid = false;
        } else {
          setError('contact-message', 'err-contact-message', '');
        }

        if (!valid) return;

        var ticketId = 'TKT-' + Math.floor(1000 + Math.random() * 9000);
        var ticket = {
          ticketId: ticketId,
          name: name,
          email: email,
          orderId: orderId,
          topic: topic,
          channel: channel,
          message: message,
          date: new Date().toISOString().slice(0, 10)
        };

        state.inquiries.unshift(ticket);
        Store.save(Store.STORAGE_KEYS.INQUIRIES, state.inquiries);
        renderInquiries();
        form.reset();
        if (charCounter) charCounter.textContent = '0 / 500 characters';

        if (banner) {
          banner.hidden = false;
          banner.className = 'alert-banner alert-success';
          banner.textContent =
            'Thank you, ' + name + '! Ticket ' + ticketId + ' has been logged. Our concierge responds within 4 business hours.';
        }
        Store.showToast('Support ticket ' + ticketId + ' submitted.');
      });
    }

    // 14-day Return Eligibility Calculator
    var returnForm = document.getElementById('return-calc-form');
    var returnOut = document.getElementById('return-calc-result');
    if (returnForm && returnOut) {
      returnForm.addEventListener('submit', function (event) {
        event.preventDefault();
        var dateStr = document.getElementById('return-date').value;
        var sealed = document.getElementById('return-sealed').checked;

        if (!dateStr) {
          returnOut.hidden = false;
          returnOut.className = 'alert-banner alert-error';
          returnOut.textContent = 'Please select your delivery date first.';
          return;
        }

        var delivered = new Date(dateStr + 'T00:00:00');
        var today = new Date();
        today.setHours(0, 0, 0, 0);
        var diffDays = Math.floor((today.getTime() - delivered.getTime()) / (1000 * 60 * 60 * 24));

        returnOut.hidden = false;
        if (diffDays < 0) {
          returnOut.className = 'alert-banner alert-error';
          returnOut.textContent = 'Delivery date cannot be in the future.';
          return;
        }
        if (!sealed) {
          returnOut.className = 'alert-banner alert-error';
          returnOut.textContent =
            'Not eligible for standard return: cellophane seal must be intact (unless bottle arrived damaged).';
          return;
        }
        if (diffDays <= 14) {
          var remaining = 14 - diffDays;
          returnOut.className = 'alert-banner alert-success';
          returnOut.textContent =
            'Eligible for Return or Exchange! Delivered ' + diffDays + ' day(s) ago (' + remaining + ' day(s) left in your 14-day window).';
        } else {
          returnOut.className = 'alert-banner alert-error';
          returnOut.textContent =
            'Outside 14-day return window (' + diffDays + ' days since delivery). Contact our concierge for special cases.';
        }
      });
    }

    // Store city filters
    var cityPills = document.querySelectorAll('[data-store-city]');
    for (var i = 0; i < cityPills.length; i++) {
      cityPills[i].addEventListener('click', function () {
        state.selectedCity = this.getAttribute('data-store-city');
        for (var j = 0; j < cityPills.length; j++) {
          cityPills[j].classList.toggle('active', cityPills[j] === this);
        }
        renderStores();
      });
    }

    // FAQ search
    var faqSearch = document.getElementById('faq-search-input');
    if (faqSearch) {
      faqSearch.addEventListener('input', function () {
        state.faqQuery = faqSearch.value;
        renderFaqs();
      });
    }

    // FAQ accordion toggle
    document.addEventListener('click', function (event) {
      var trigger = event.target.closest('.accordion-trigger');
      if (!trigger) return;
      var panelId = trigger.getAttribute('aria-controls');
      var panel = document.getElementById(panelId);
      if (!panel) return;

      var isExpanded = trigger.getAttribute('aria-expanded') === 'true';
      trigger.setAttribute('aria-expanded', String(!isExpanded));
      panel.classList.toggle('open', !isExpanded);
      var icon = trigger.querySelector('span[aria-hidden="true"]');
      if (icon) icon.textContent = isExpanded ? '+' : '−';
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    Store.initSharedShell();
    renderInquiries();
    renderStores();
    renderFaqs();
    bindEvents();
  });
})();
