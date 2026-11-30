/**
 * OMNISCENT — Page 13: User Account & Dashboard Logic
 * Handles dynamic order history, order detail modal, reorder to cart,
 * loyalty tier calculation, saved addresses CRUD + validation, and profile editing.
 */

(function () {
  'use strict';

  var Store = window.OmniscentStore;
  if (!Store) return;

  var state = {
    user: Store.load(Store.STORAGE_KEYS.USER, Store.DEFAULT_USER),
    orders: Store.load(Store.STORAGE_KEYS.ORDERS, Store.DEFAULT_ORDERS),
    addresses: Store.load(Store.STORAGE_KEYS.ADDRESSES, Store.DEFAULT_ADDRESSES),
    activeTab: 'overview',
    orderStatusFilter: 'All',
    orderSearch: '',
    editingAddressId: null
  };

  function calculateOrderTotal(order) {
    var subtotal = 0;
    for (var i = 0; i < order.items.length; i++) {
      subtotal += order.items[i].unitPrice * order.items[i].qty;
    }
    return Math.max(0, subtotal - (order.discount || 0) + (order.shippingCost || 0));
  }

  function calculateLoyaltyStats() {
    var deliveredOrProcessing = 0;
    var activeCount = 0;
    for (var i = 0; i < state.orders.length; i++) {
      if (state.orders[i].status !== 'Cancelled') {
        deliveredOrProcessing += calculateOrderTotal(state.orders[i]);
        activeCount++;
      }
    }
    var points = Math.floor(deliveredOrProcessing / 100);
    var tier = 'Blush Member';
    var nextTierPoints = 500;
    var nextTierName = 'Velvet Tier';

    if (points >= 1200) {
      tier = 'Omniscent Privé';
      nextTierPoints = 1200;
      nextTierName = 'Top Tier Unlocked';
    } else if (points >= 500) {
      tier = 'Velvet Tier';
      nextTierPoints = 1200;
      nextTierName = 'Omniscent Privé';
    }

    var progressPct = points >= 1200 ? 100 : Math.min(100, Math.round((points / nextTierPoints) * 100));

    return {
      totalSpent: deliveredOrProcessing,
      activeOrders: activeCount,
      points: points,
      tier: tier,
      nextTierName: nextTierName,
      nextTierPoints: nextTierPoints,
      progressPct: progressPct
    };
  }

  function renderProfileHeader() {
    var nameEl = document.getElementById('sidebar-user-name');
    var emailEl = document.getElementById('sidebar-user-email');
    var avatarEl = document.getElementById('sidebar-avatar');
    var tierBadgeEl = document.getElementById('sidebar-tier-badge');
    var welcomeEl = document.getElementById('account-welcome-name');

    var stats = calculateLoyaltyStats();
    var initials = state.user.fullName
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map(function (part) {
        return part.charAt(0).toUpperCase();
      })
      .join('');

    if (nameEl) nameEl.textContent = state.user.fullName;
    if (emailEl) emailEl.textContent = state.user.email;
    if (avatarEl) avatarEl.textContent = initials || 'OM';
    if (tierBadgeEl) tierBadgeEl.textContent = stats.tier;
    if (welcomeEl) welcomeEl.textContent = state.user.fullName.split(' ')[0] || 'Guest';

    // Top stats cards
    var totalOrdersEl = document.getElementById('stat-orders');
    var totalSpentEl = document.getElementById('stat-spent');
    var pointsEl = document.getElementById('stat-points');
    var addressCountEl = document.getElementById('stat-addresses');

    if (totalOrdersEl) totalOrdersEl.textContent = String(state.orders.length);
    if (totalSpentEl) totalSpentEl.textContent = Store.formatPKR(stats.totalSpent);
    if (pointsEl) pointsEl.textContent = stats.points.toLocaleString('en-US') + ' pts';
    if (addressCountEl) addressCountEl.textContent = String(state.addresses.length);

    // Loyalty progress in Overview tab
    var tierTitleEl = document.getElementById('loyalty-tier-title');
    var tierSubEl = document.getElementById('loyalty-tier-sub');
    var tierFillEl = document.getElementById('loyalty-bar-fill');
    if (tierTitleEl) tierTitleEl.textContent = stats.tier + ' (' + stats.points + ' pts)';
    if (tierFillEl) tierFillEl.style.width = stats.progressPct + '%';
    if (tierSubEl) {
      if (stats.points >= 1200) {
        tierSubEl.textContent = 'You enjoy complimentary gift wrapping & priority launches on every order.';
      } else {
        var remaining = stats.nextTierPoints - stats.points;
        tierSubEl.textContent =
          remaining + ' more points (' + Store.formatPKR(remaining * 100) + ' spend) to unlock ' + stats.nextTierName + '.';
      }
    }

    // Overview recent order preview
    var recentBox = document.getElementById('overview-recent-order');
    if (recentBox) {
      if (state.orders.length === 0) {
        recentBox.innerHTML = '<p class="lead-text">No recent orders found yet.</p>';
      } else {
        var latest = state.orders[0];
        var total = calculateOrderTotal(latest);
        recentBox.innerHTML =
          '<div class="order-card">' +
          '<div>' +
          '<strong>' + Store.escapeHtml(latest.id) + '</strong> ' +
          '<span class="status-pill ' + getStatusClass(latest.status) + '">' + Store.escapeHtml(latest.status) + '</span>' +
          '<div class="order-meta">' +
          '<span>Date: ' + Store.escapeHtml(latest.date) + '</span>' +
          '<span>Items: ' + latest.items.length + '</span>' +
          '<span>Total: <strong>' + Store.formatPKR(total) + '</strong></span>' +
          '</div>' +
          '</div>' +
          '<div class="order-actions">' +
          '<button type="button" class="btn btn-outline btn-sm" data-view-order="' + Store.escapeHtml(latest.id) + '">View Details</button>' +
          '</div>' +
          '</div>';
      }
    }

    // Overview default address preview
    var defaultAddrBox = document.getElementById('overview-default-address');
    if (defaultAddrBox) {
      var def = null;
      for (var i = 0; i < state.addresses.length; i++) {
        if (state.addresses[i].isDefault) {
          def = state.addresses[i];
          break;
        }
      }
      if (!def && state.addresses.length > 0) def = state.addresses[0];
      if (!def) {
        defaultAddrBox.innerHTML = '<p class="lead-text">No shipping address saved yet.</p>';
      } else {
        defaultAddrBox.innerHTML =
          '<p style="margin:0 0 0.25rem"><strong>' + Store.escapeHtml(def.recipient) + '</strong> (' + Store.escapeHtml(def.label) + ')</p>' +
          '<p class="lead-text" style="font-size:0.86rem">' + Store.escapeHtml(def.street) + ', ' + Store.escapeHtml(def.city) + ' ' + Store.escapeHtml(def.postalCode) + '</p>' +
          '<p class="lead-text" style="font-size:0.84rem; margin-top:0.25rem">' + Store.escapeHtml(def.phone) + '</p>';
      }
    }
  }

  function getStatusClass(status) {
    if (status === 'Delivered') return 'status-delivered';
    if (status === 'Processing') return 'status-processing';
    return 'status-cancelled';
  }

  function renderOrders() {
    var container = document.getElementById('orders-list');
    if (!container) return;

    var query = state.orderSearch.trim().toLowerCase();
    var filtered = state.orders.filter(function (order) {
      var matchesStatus = state.orderStatusFilter === 'All' || order.status === state.orderStatusFilter;
      if (!matchesStatus) return false;
      if (!query) return true;
      if (order.id.toLowerCase().indexOf(query) !== -1) return true;
      for (var i = 0; i < order.items.length; i++) {
        if (order.items[i].name.toLowerCase().indexOf(query) !== -1) return true;
      }
      return false;
    });

    if (filtered.length === 0) {
      container.innerHTML =
        '<div class="empty-state">' +
        '<h3 class="section-heading" style="font-size:1.35rem">No matching orders found</h3>' +
        '<p class="lead-text" style="margin:0 auto 1rem">Try clearing your search or switching the status filter.</p>' +
        '<button type="button" class="btn btn-outline btn-sm" id="reset-order-filters">Show All Orders</button>' +
        '</div>';
      var resetBtn = document.getElementById('reset-order-filters');
      if (resetBtn) {
        resetBtn.addEventListener('click', function () {
          state.orderStatusFilter = 'All';
          state.orderSearch = '';
          var searchEl = document.getElementById('order-search-input');
          if (searchEl) searchEl.value = '';
          syncFilterPills();
          renderOrders();
        });
      }
      return;
    }

    container.innerHTML = filtered
      .map(function (order) {
        var total = calculateOrderTotal(order);
        var itemSummary = order.items
          .map(function (it) {
            return it.qty + '× ' + it.name + ' (' + it.size + ')';
          })
          .join(', ');

        var cancelBtnHtml =
          order.status === 'Processing'
            ? '<button type="button" class="btn btn-danger-outline btn-sm" data-cancel-order="' +
              Store.escapeHtml(order.id) +
              '">Cancel Order</button>'
            : '';

        return (
          '<article class="order-card">' +
          '<div>' +
          '<div style="display:flex;align-items:center;gap:0.65rem;flex-wrap:wrap">' +
          '<strong style="font-size:1.02rem">' + Store.escapeHtml(order.id) + '</strong>' +
          '<span class="status-pill ' + getStatusClass(order.status) + '">' + Store.escapeHtml(order.status) + '</span>' +
          '</div>' +
          '<div class="order-meta">' +
          '<span>Placed: ' + Store.escapeHtml(order.date) + '</span>' +
          '<span>Payment: ' + Store.escapeHtml(order.paymentMethod) + '</span>' +
          '<span>Total: <strong>' + Store.formatPKR(total) + '</strong></span>' +
          '</div>' +
          '<p class="lead-text" style="font-size:0.84rem;margin-top:0.45rem">' + Store.escapeHtml(itemSummary) + '</p>' +
          '</div>' +
          '<div class="order-actions">' +
          '<button type="button" class="btn btn-outline btn-sm" data-view-order="' + Store.escapeHtml(order.id) + '">View Receipt</button>' +
          '<button type="button" class="btn btn-soft btn-sm" data-reorder="' + Store.escapeHtml(order.id) + '">Reorder</button>' +
          cancelBtnHtml +
          '</div>' +
          '</article>'
        );
      })
      .join('');
  }

  function renderAddresses() {
    var container = document.getElementById('addresses-grid');
    if (!container) return;

    if (state.addresses.length === 0) {
      container.innerHTML =
        '<div class="empty-state" style="grid-column:1/-1">' +
        '<h3 class="section-heading" style="font-size:1.35rem">No saved addresses</h3>' +
        '<p class="lead-text" style="margin:0 auto">Add a delivery address below for faster Omniscent checkout.</p>' +
        '</div>';
      return;
    }

    container.innerHTML = state.addresses
      .map(function (addr) {
        return (
          '<article class="address-card ' + (addr.isDefault ? 'is-default' : '') + '">' +
          '<div>' +
          '<div style="display:flex;align-items:center;justify-content:space-between;gap:0.5rem;margin-bottom:0.55rem">' +
          '<span class="status-pill status-rose">' + Store.escapeHtml(addr.label) + '</span>' +
          (addr.isDefault ? '<span class="status-pill status-delivered">Default Shipping</span>' : '') +
          '</div>' +
          '<h3 style="margin:0 0 0.35rem;font-size:1rem">' + Store.escapeHtml(addr.recipient) + '</h3>' +
          '<p class="lead-text" style="font-size:0.86rem">' +
          Store.escapeHtml(addr.street) + '<br>' +
          Store.escapeHtml(addr.city) + ' — ' + Store.escapeHtml(addr.postalCode) +
          '</p>' +
          '<p class="lead-text" style="font-size:0.84rem;margin-top:0.4rem">Phone: ' + Store.escapeHtml(addr.phone) + '</p>' +
          '</div>' +
          '<div style="display:flex;flex-wrap:wrap;gap:0.5rem">' +
          (!addr.isDefault
            ? '<button type="button" class="btn btn-soft btn-sm" data-default-addr="' + Store.escapeHtml(addr.id) + '">Set Default</button>'
            : '') +
          '<button type="button" class="btn btn-outline btn-sm" data-edit-addr="' + Store.escapeHtml(addr.id) + '">Edit</button>' +
          '<button type="button" class="btn btn-danger-outline btn-sm" data-delete-addr="' + Store.escapeHtml(addr.id) + '">Delete</button>' +
          '</div>' +
          '</article>'
        );
      })
      .join('');
  }

  function openOrderModal(orderId) {
    var modal = document.getElementById('order-modal');
    var body = document.getElementById('order-modal-body');
    var title = document.getElementById('order-modal-title');
    if (!modal || !body || !title) return;

    var order = null;
    for (var i = 0; i < state.orders.length; i++) {
      if (state.orders[i].id === orderId) {
        order = state.orders[i];
        break;
      }
    }
    if (!order) return;

    title.textContent = 'Order Receipt — ' + order.id;
    var subtotal = 0;
    var rows = order.items
      .map(function (it) {
        var line = it.unitPrice * it.qty;
        subtotal += line;
        return (
          '<div class="summary-line">' +
          '<span>' + Store.escapeHtml(it.name) + ' (' + Store.escapeHtml(it.size) + ' × ' + it.qty + ')</span>' +
          '<strong>' + Store.formatPKR(line) + '</strong>' +
          '</div>'
        );
      })
      .join('');

    var total = calculateOrderTotal(order);
    body.innerHTML =
      '<p style="margin:0 0 0.75rem"><span class="status-pill ' + getStatusClass(order.status) + '">' + Store.escapeHtml(order.status) + '</span> &nbsp; Placed on ' + Store.escapeHtml(order.date) + '</p>' +
      '<p class="lead-text" style="font-size:0.86rem;margin-bottom:1rem"><strong>Ship to:</strong> ' + Store.escapeHtml(order.shippingAddress) + '<br><strong>Payment:</strong> ' + Store.escapeHtml(order.paymentMethod) + '</p>' +
      '<div class="soft-surface">' +
      rows +
      '<div class="summary-line"><span>Subtotal</span><span>' + Store.formatPKR(subtotal) + '</span></div>' +
      '<div class="summary-line"><span>Discount</span><span>-' + Store.formatPKR(order.discount || 0) + '</span></div>' +
      '<div class="summary-line"><span>Delivery</span><span>' + (order.shippingCost ? Store.formatPKR(order.shippingCost) : 'Complimentary') + '</span></div>' +
      '<div class="summary-total"><span>Total Paid</span><span>' + Store.formatPKR(total) + '</span></div>' +
      '</div>' +
      '<div style="display:flex;justify-content:flex-end;gap:0.65rem;margin-top:1.25rem">' +
      '<button type="button" class="btn btn-primary btn-sm" id="modal-reorder-btn">Reorder Scents to Bag</button>' +
      '</div>';

    var reorderBtn = document.getElementById('modal-reorder-btn');
    if (reorderBtn) {
      reorderBtn.addEventListener('click', function () {
        reorderOrderItems(order.id);
        closeOrderModal();
      });
    }

    modal.classList.add('open');
    modal.setAttribute('aria-hidden', 'false');
  }

  function closeOrderModal() {
    var modal = document.getElementById('order-modal');
    if (!modal) return;
    modal.classList.remove('open');
    modal.setAttribute('aria-hidden', 'true');
  }

  function reorderOrderItems(orderId) {
    for (var i = 0; i < state.orders.length; i++) {
      if (state.orders[i].id === orderId) {
        var items = state.orders[i].items;
        var added = 0;
        for (var j = 0; j < items.length; j++) {
          if (Store.addToCart(items[j].id, items[j].size, items[j].qty)) {
            added += items[j].qty;
          }
        }
        Store.showToast(added + ' fragrance(s) from ' + orderId + ' added to bag.');
        return;
      }
    }
  }

  function switchTab(tabName) {
    state.activeTab = tabName;
    var buttons = document.querySelectorAll('.tab-btn[data-tab]');
    var panels = document.querySelectorAll('.tab-panel[data-panel]');

    for (var i = 0; i < buttons.length; i++) {
      var isMatch = buttons[i].getAttribute('data-tab') === tabName;
      buttons[i].classList.toggle('active', isMatch);
      buttons[i].setAttribute('aria-selected', String(isMatch));
    }
    for (var j = 0; j < panels.length; j++) {
      var panelMatch = panels[j].getAttribute('data-panel') === tabName;
      panels[j].classList.toggle('active', panelMatch);
    }
  }

  function syncFilterPills() {
    var pills = document.querySelectorAll('[data-order-status]');
    for (var i = 0; i < pills.length; i++) {
      var status = pills[i].getAttribute('data-order-status');
      pills[i].classList.toggle('active', status === state.orderStatusFilter);
    }
  }

  function setFieldError(inputId, errorId, message) {
    var input = document.getElementById(inputId);
    var err = document.getElementById(errorId);
    if (input) input.classList.toggle('is-invalid', Boolean(message));
    if (err) err.textContent = message || '';
  }

  function validateAddressForm() {
    var label = document.getElementById('addr-label').value.trim();
    var recipient = document.getElementById('addr-recipient').value.trim();
    var phone = document.getElementById('addr-phone').value.trim();
    var street = document.getElementById('addr-street').value.trim();
    var city = document.getElementById('addr-city').value.trim();
    var postal = document.getElementById('addr-postal').value.trim();

    var valid = true;
    if (!label) {
      setFieldError('addr-label', 'err-addr-label', 'Select a label (Home, Office, or Gift).');
      valid = false;
    } else {
      setFieldError('addr-label', 'err-addr-label', '');
    }

    if (recipient.length < 2) {
      setFieldError('addr-recipient', 'err-addr-recipient', 'Enter recipient full name (at least 2 characters).');
      valid = false;
    } else {
      setFieldError('addr-recipient', 'err-addr-recipient', '');
    }

    if (!/^(\+92|0)?3\d{2}[-\s]?\d{7}$/.test(phone)) {
      setFieldError('addr-phone', 'err-addr-phone', 'Enter a valid Pakistani mobile number (e.g. +92 300 1234567).');
      valid = false;
    } else {
      setFieldError('addr-phone', 'err-addr-phone', '');
    }

    if (street.length < 6) {
      setFieldError('addr-street', 'err-addr-street', 'Enter house/flat, street, and sector details.');
      valid = false;
    } else {
      setFieldError('addr-street', 'err-addr-street', '');
    }

    if (city.length < 2) {
      setFieldError('addr-city', 'err-addr-city', 'Enter a valid city name.');
      valid = false;
    } else {
      setFieldError('addr-city', 'err-addr-city', '');
    }

    if (!/^\d{5}$/.test(postal)) {
      setFieldError('addr-postal', 'err-addr-postal', 'Postal code must be 5 digits (e.g. 44000).');
      valid = false;
    } else {
      setFieldError('addr-postal', 'err-addr-postal', '');
    }

    return valid ? { label: label, recipient: recipient, phone: phone, street: street, city: city, postalCode: postal } : null;
  }

  function populateProfileForm() {
    var nameInput = document.getElementById('profile-name');
    var emailInput = document.getElementById('profile-email');
    var phoneInput = document.getElementById('profile-phone');
    var noteInput = document.getElementById('profile-note');
    if (nameInput) nameInput.value = state.user.fullName;
    if (emailInput) emailInput.value = state.user.email;
    if (phoneInput) phoneInput.value = state.user.phone;
    if (noteInput) noteInput.value = state.user.preferredNote;
  }

  function bindEvents() {
    // Tab navigation
    var tabButtons = document.querySelectorAll('.tab-btn[data-tab]');
    for (var i = 0; i < tabButtons.length; i++) {
      tabButtons[i].addEventListener('click', function () {
        switchTab(this.getAttribute('data-tab'));
      });
    }

    var logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
      logoutBtn.addEventListener('click', function () {
        Store.showToast('You have been signed out.');
        window.setTimeout(function () {
          window.location.href = '../index.html';
        }, 900);
      });
    }
    // Order status filters
    var statusPills = document.querySelectorAll('[data-order-status]');
    for (var s = 0; s < statusPills.length; s++) {
      statusPills[s].addEventListener('click', function () {
        state.orderStatusFilter = this.getAttribute('data-order-status');
        syncFilterPills();
        renderOrders();
      });
    }

    // Order search
    var orderSearchInput = document.getElementById('order-search-input');
    if (orderSearchInput) {
      orderSearchInput.addEventListener('input', function () {
        state.orderSearch = orderSearchInput.value;
        renderOrders();
      });
    }

    // Delegated clicks for orders & addresses
    document.addEventListener('click', function (event) {
      var viewId = event.target.getAttribute('data-view-order');
      if (viewId) {
        openOrderModal(viewId);
        return;
      }

      var reorderId = event.target.getAttribute('data-reorder');
      if (reorderId) {
        reorderOrderItems(reorderId);
        return;
      }

      var cancelId = event.target.getAttribute('data-cancel-order');
      if (cancelId) {
        for (var i = 0; i < state.orders.length; i++) {
          if (state.orders[i].id === cancelId && state.orders[i].status === 'Processing') {
            state.orders[i].status = 'Cancelled';
            Store.save(Store.STORAGE_KEYS.ORDERS, state.orders);
            renderProfileHeader();
            renderOrders();
            Store.showToast('Order ' + cancelId + ' marked as Cancelled.');
            break;
          }
        }
        return;
      }

      var defaultAddrId = event.target.getAttribute('data-default-addr');
      if (defaultAddrId) {
        for (var a = 0; a < state.addresses.length; a++) {
          state.addresses[a].isDefault = state.addresses[a].id === defaultAddrId;
        }
        Store.save(Store.STORAGE_KEYS.ADDRESSES, state.addresses);
        renderAddresses();
        renderProfileHeader();
        Store.showToast('Default shipping address updated.');
        return;
      }

      var editAddrId = event.target.getAttribute('data-edit-addr');
      if (editAddrId) {
        for (var e = 0; e < state.addresses.length; e++) {
          if (state.addresses[e].id === editAddrId) {
            var ad = state.addresses[e];
            state.editingAddressId = ad.id;
            document.getElementById('addr-label').value = ad.label;
            document.getElementById('addr-recipient').value = ad.recipient;
            document.getElementById('addr-phone').value = ad.phone;
            document.getElementById('addr-street').value = ad.street;
            document.getElementById('addr-city').value = ad.city;
            document.getElementById('addr-postal').value = ad.postalCode;
            document.getElementById('addr-default-check').checked = Boolean(ad.isDefault);
            document.getElementById('address-form-title').textContent = 'Edit Saved Address';
            document.getElementById('addr-submit-btn').textContent = 'Update Address';
            document.getElementById('addr-cancel-edit').style.display = 'inline-flex';
            document.getElementById('address-form').scrollIntoView({ behavior: 'smooth' });
            break;
          }
        }
        return;
      }

      var delAddrId = event.target.getAttribute('data-delete-addr');
      if (delAddrId) {
        state.addresses = state.addresses.filter(function (item) {
          return item.id !== delAddrId;
        });
        if (state.addresses.length > 0 && !state.addresses.some(function (x) { return x.isDefault; })) {
          state.addresses[0].isDefault = true;
        }
        Store.save(Store.STORAGE_KEYS.ADDRESSES, state.addresses);
        renderAddresses();
        renderProfileHeader();
        Store.showToast('Address removed.');
      }
    });

    // Modal close handlers
    var closeModalBtn = document.getElementById('order-modal-close');
    var modalBackdrop = document.getElementById('order-modal');
    if (closeModalBtn) closeModalBtn.addEventListener('click', closeOrderModal);
    if (modalBackdrop) {
      modalBackdrop.addEventListener('click', function (event) {
        if (event.target === modalBackdrop) closeOrderModal();
      });
    }
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') closeOrderModal();
    });

    // Address form submission
    var addressForm = document.getElementById('address-form');
    var cancelEditBtn = document.getElementById('addr-cancel-edit');
    if (cancelEditBtn) {
      cancelEditBtn.addEventListener('click', function () {
        state.editingAddressId = null;
        addressForm.reset();
        document.getElementById('address-form-title').textContent = 'Add New Address';
        document.getElementById('addr-submit-btn').textContent = 'Save Address';
        cancelEditBtn.style.display = 'none';
      });
    }

    if (addressForm) {
      addressForm.addEventListener('submit', function (event) {
        event.preventDefault();
        var data = validateAddressForm();
        if (!data) return;

        var makeDefault = document.getElementById('addr-default-check').checked || state.addresses.length === 0;
        if (makeDefault) {
          for (var i = 0; i < state.addresses.length; i++) {
            state.addresses[i].isDefault = false;
          }
        }

        if (state.editingAddressId) {
          for (var j = 0; j < state.addresses.length; j++) {
            if (state.addresses[j].id === state.editingAddressId) {
              state.addresses[j].label = data.label;
              state.addresses[j].recipient = data.recipient;
              state.addresses[j].phone = data.phone;
              state.addresses[j].street = data.street;
              state.addresses[j].city = data.city;
              state.addresses[j].postalCode = data.postalCode;
              state.addresses[j].isDefault = makeDefault;
              break;
            }
          }
          state.editingAddressId = null;
          document.getElementById('address-form-title').textContent = 'Add New Address';
          document.getElementById('addr-submit-btn').textContent = 'Save Address';
          if (cancelEditBtn) cancelEditBtn.style.display = 'none';
          Store.showToast('Address updated successfully.');
        } else {
          state.addresses.push({
            id: 'addr-' + Date.now(),
            label: data.label,
            recipient: data.recipient,
            phone: data.phone,
            street: data.street,
            city: data.city,
            postalCode: data.postalCode,
            isDefault: makeDefault
          });
          Store.showToast('New shipping address saved.');
        }

        Store.save(Store.STORAGE_KEYS.ADDRESSES, state.addresses);
        addressForm.reset();
        renderAddresses();
        renderProfileHeader();
      });
    }

    // Profile settings form
    var profileForm = document.getElementById('profile-form');
    var profileBanner = document.getElementById('profile-feedback');
    if (profileForm) {
      profileForm.addEventListener('submit', function (event) {
        event.preventDefault();
        var fullName = document.getElementById('profile-name').value.trim();
        var email = document.getElementById('profile-email').value.trim();
        var phone = document.getElementById('profile-phone').value.trim();
        var note = document.getElementById('profile-note').value;

        var ok = true;
        if (fullName.length < 2) {
          setFieldError('profile-name', 'err-profile-name', 'Name must be at least 2 characters.');
          ok = false;
        } else {
          setFieldError('profile-name', 'err-profile-name', '');
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          setFieldError('profile-email', 'err-profile-email', 'Enter a valid email address.');
          ok = false;
        } else {
          setFieldError('profile-email', 'err-profile-email', '');
        }

        if (!/^(\+92|0)?3\d{2}[-\s]?\d{7}$/.test(phone)) {
          setFieldError('profile-phone', 'err-profile-phone', 'Enter a valid Pakistani mobile number.');
          ok = false;
        } else {
          setFieldError('profile-phone', 'err-profile-phone', '');
        }

        if (!ok) return;

        state.user.fullName = fullName;
        state.user.email = email;
        state.user.phone = phone;
        state.user.preferredNote = note;
        Store.save(Store.STORAGE_KEYS.USER, state.user);
        renderProfileHeader();

        if (profileBanner) {
          profileBanner.hidden = false;
          profileBanner.className = 'alert-banner alert-success';
          profileBanner.textContent = 'Your account preferences have been saved.';
        }
        Store.showToast('Profile settings saved.');
      });
    }
  }

  document.addEventListener('DOMContentLoaded', function () {
    Store.initSharedShell();
    renderProfileHeader();
    renderOrders();
    renderAddresses();
    populateProfileForm();
    bindEvents();
  });
})();
