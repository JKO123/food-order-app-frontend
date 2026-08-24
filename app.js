// ---------------------------------------------------------------
// app.js — QuickBite menu page
// Covers: dynamic menu rendering, category filtering, search,
// wishlist toggling, real-time cart updates, form validation,
// and AJAX-style data loading / order submission (no page reload).
// ---------------------------------------------------------------

// Simple client-side route guard — redirect to login if no session.
// (A real app must also verify the session server-side.)
if (!sessionStorage.getItem('quickbite_user')) {
  window.location.href = 'login.html';
}

const state = {
  items: [],          // full menu, loaded via fetch()
  category: 'all',
  query: '',
  cart: {},            // { itemId: qty }
  wishlist: new Set(), // itemIds
};

const els = {
  grid: document.getElementById('item-grid'),
  tabs: document.getElementById('category-tabs'),
  quickList: document.getElementById('quick-categories'),
  search: document.getElementById('search-input'),
  cartCount: document.getElementById('cart-count'),
  cartToggle: document.getElementById('cart-toggle'),
  cartDrawer: document.getElementById('cart-drawer'),
  cartOverlay: document.getElementById('cart-overlay'),
  cartClose: document.getElementById('cart-close'),
  cartItems: document.getElementById('cart-items'),
  cartTotal: document.getElementById('cart-total'),
  checkoutBtn: document.getElementById('checkout-btn'),
  checkoutOverlay: document.getElementById('checkout-overlay'),
  checkoutCancel: document.getElementById('checkout-cancel'),
  checkoutForm: document.getElementById('checkout-form'),
  checkoutStatus: document.getElementById('checkout-status'),
  placeOrderBtn: document.getElementById('place-order-btn'),
  toast: document.getElementById('toast'),
  logoutBtn: document.getElementById('logout-btn'),
  offersBtn: document.getElementById('offers-btn'),
  addressBtn: document.getElementById('address-btn'),
};

const CATEGORY_LABELS = {
  burger: 'Burger', burrito: 'Burrito', pizza: 'Pizza',
  donuts: 'Donuts', desserts: 'Desserts', drinks: 'Drinks',
};
const CATEGORY_ICONS = {
  burger: '🍔', burrito: '🌯', pizza: '🍕',
  donuts: '🍩', desserts: '🍰', drinks: '🥤',
};

// ---------------------------------------------------------------
// AJAX: load menu items without a page refresh
// ---------------------------------------------------------------
async function loadMenu() {
  els.grid.innerHTML = '<p class="skeleton">Loading menu…</p>';
  try {
    const res = await fetch('data/menu.json');
    if (!res.ok) throw new Error('Network response was not ok');
    state.items = await res.json();
    renderQuickCategories();
    renderGrid();
  } catch (err) {
    els.grid.innerHTML = `<p class="skeleton">Couldn't load the menu (${err.message}). 
      <button class="btn btn-ghost" id="retry-btn">Retry</button></p>`;
    document.getElementById('retry-btn')?.addEventListener('click', loadMenu);
  }
}

// ---------------------------------------------------------------
// Rendering
// ---------------------------------------------------------------
function getFilteredItems() {
  return state.items.filter((item) => {
    const matchesCategory = state.category === 'all' || item.category === state.category;
    const matchesQuery = item.name.toLowerCase().includes(state.query) ||
                          item.desc.toLowerCase().includes(state.query);
    return matchesCategory && matchesQuery;
  });
}

function renderGrid() {
  const items = getFilteredItems();
  if (items.length === 0) {
    els.grid.innerHTML = '<p class="empty-state">No dishes match your search. Try another term or category.</p>';
    return;
  }

  els.grid.innerHTML = items.map((item) => {
    const qty = state.cart[item.id] || 0;
    const wished = state.wishlist.has(item.id);
    return `
      <article class="item-card" data-id="${item.id}">
        <div class="item-card-top">
          <div class="item-icon" aria-hidden="true">${item.icon}</div>
          <button class="wishlist-btn" data-action="wishlist" aria-pressed="${wished}" aria-label="Toggle wishlist for ${item.name}">
            ${wished ? '❤️' : '🤍'}
          </button>
        </div>
        <span class="rating-chip">★ ${item.rating.toFixed(1)}</span>
        <h3 class="item-name">${item.name}</h3>
        <p class="item-desc">${item.desc}</p>
        <div class="item-footer">
          <span class="item-price">$${item.price.toFixed(2)}</span>
          ${qty === 0
            ? `<button class="add-btn" data-action="add">Add</button>`
            : `<div class="qty-stepper">
                 <button data-action="dec" aria-label="Decrease quantity">−</button>
                 <span>${qty}</span>
                 <button data-action="inc" aria-label="Increase quantity">+</button>
               </div>`
          }
        </div>
      </article>
    `;
  }).join('');
}

function renderQuickCategories() {
  const cats = [...new Set(state.items.map((i) => i.category))];
  els.quickList.innerHTML = cats.map((cat) => `
    <li><button data-category="${cat}">${CATEGORY_ICONS[cat] || '🍽️'} ${CATEGORY_LABELS[cat] || cat}</button></li>
  `).join('');
}

function renderCart() {
  const entries = Object.entries(state.cart).filter(([, qty]) => qty > 0);
  const totalCount = entries.reduce((sum, [, qty]) => sum + qty, 0);
  els.cartCount.textContent = totalCount;

  if (entries.length === 0) {
    els.cartItems.innerHTML = '<p style="color:var(--muted); font-size:0.88rem;">Your cart is empty.</p>';
    els.cartTotal.textContent = '$0.00';
    els.checkoutBtn.disabled = true;
    return;
  }

  let total = 0;
  els.cartItems.innerHTML = entries.map(([id, qty]) => {
    const item = state.items.find((i) => i.id === id);
    const lineTotal = item.price * qty;
    total += lineTotal;
    return `
      <div class="ticket-row" data-id="${id}">
        <span class="ti-name">${item.icon} ${item.name} ×${qty}</span>
        <span>$${lineTotal.toFixed(2)}</span>
        <button class="ti-remove" data-action="remove">remove</button>
      </div>
    `;
  }).join('');

  els.cartTotal.textContent = `$${total.toFixed(2)}`;
  els.checkoutBtn.disabled = false;
}

// ---------------------------------------------------------------
// Event handling
// ---------------------------------------------------------------
els.grid.addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;
  const card = e.target.closest('.item-card');
  const id = card.dataset.id;
  const action = btn.dataset.action;

  if (action === 'add' || action === 'inc') {
    state.cart[id] = (state.cart[id] || 0) + 1;
  } else if (action === 'dec') {
    state.cart[id] = Math.max(0, (state.cart[id] || 0) - 1);
  } else if (action === 'wishlist') {
    state.wishlist.has(id) ? state.wishlist.delete(id) : state.wishlist.add(id);
  }
  renderGrid();
  renderCart();
});

els.tabs.addEventListener('click', (e) => {
  const btn = e.target.closest('.tab-chip');
  if (!btn) return;
  state.category = btn.dataset.category;
  [...els.tabs.children].forEach((c) => c.setAttribute('aria-pressed', c === btn));
  document.getElementById('panel-title').textContent =
    state.category === 'all' ? "Today's Menu" : CATEGORY_LABELS[state.category];
  renderGrid();
});

els.quickList.addEventListener('click', (e) => {
  const btn = e.target.closest('button');
  if (!btn) return;
  const cat = btn.dataset.category;
  const tab = els.tabs.querySelector(`[data-category="${cat}"]`);
  tab?.click();
  window.scrollTo({ top: 0, behavior: 'smooth' });
});

els.search.addEventListener('input', (e) => {
  state.query = e.target.value.trim().toLowerCase();
  renderGrid();
});

// Cart drawer open/close
function openCart() {
  els.cartDrawer.classList.add('open');
  els.cartOverlay.classList.add('open');
  els.cartDrawer.setAttribute('aria-hidden', 'false');
}
function closeCart() {
  els.cartDrawer.classList.remove('open');
  els.cartOverlay.classList.remove('open');
  els.cartDrawer.setAttribute('aria-hidden', 'true');
}
els.cartToggle.addEventListener('click', openCart);
els.cartClose.addEventListener('click', closeCart);
els.cartOverlay.addEventListener('click', closeCart);

els.cartItems.addEventListener('click', (e) => {
  const btn = e.target.closest('[data-action="remove"]');
  if (!btn) return;
  const id = e.target.closest('.ticket-row').dataset.id;
  delete state.cart[id];
  renderGrid();
  renderCart();
});

// ---------------------------------------------------------------
// Checkout modal + validation + simulated AJAX order submission
// ---------------------------------------------------------------
function setFieldError(fieldId, errorId, message) {
  const field = document.getElementById(fieldId);
  const error = document.getElementById(errorId);
  field.classList.toggle('has-error', Boolean(message));
  error.textContent = message || '';
}

function validateCheckout() {
  const name = document.getElementById('cust-name').value.trim();
  const phone = document.getElementById('cust-phone').value.trim();
  const addr = document.getElementById('cust-addr').value.trim();

  const nameErr = name.length < 2 ? 'Enter your full name.' : '';
  const phoneErr = !/^[+\d][\d\s-]{6,}$/.test(phone) ? 'Enter a valid phone number.' : '';
  const addrErr = addr.length < 5 ? 'Enter a delivery address.' : '';

  setFieldError('name-field', 'name-error', nameErr);
  setFieldError('phone-field', 'phone-error', phoneErr);
  setFieldError('addr-field', 'addr-error', addrErr);

  return !nameErr && !phoneErr && !addrErr;
}

// Simulated AJAX order submission. Swap for a real fetch() to
// POST /api/orders on your backend; the calling code doesn't change.
function fakeSubmitOrder(payload) {
  return new Promise((resolve) => {
    setTimeout(() => resolve({ ok: true, orderId: 'QB-' + Math.floor(Math.random() * 90000 + 10000) }), 900);
  });
}

els.checkoutBtn.addEventListener('click', () => {
  closeCart();
  els.checkoutOverlay.classList.add('open');
});
els.checkoutCancel.addEventListener('click', () => els.checkoutOverlay.classList.remove('open'));

els.checkoutForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!validateCheckout()) return;

  els.placeOrderBtn.disabled = true;
  els.placeOrderBtn.textContent = 'Placing order…';
  els.checkoutStatus.className = 'auth-status';
  els.checkoutStatus.textContent = '';

  const payload = {
    customer: {
      name: document.getElementById('cust-name').value.trim(),
      phone: document.getElementById('cust-phone').value.trim(),
      address: document.getElementById('cust-addr').value.trim(),
    },
    items: Object.entries(state.cart).filter(([, q]) => q > 0),
  };

  try {
    // Real implementation:
    // const res = await fetch('/api/orders', {
    //   method: 'POST',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify(payload)
    // });
    // const data = await res.json();

    const data = await fakeSubmitOrder(payload);

    els.checkoutStatus.classList.add('success');
    els.checkoutStatus.textContent = `Order ${data.orderId} placed!`;
    showToast(`Order ${data.orderId} placed — thank you!`);

    state.cart = {};
    renderGrid();
    renderCart();

    setTimeout(() => {
      els.checkoutOverlay.classList.remove('open');
      els.checkoutForm.reset();
      els.checkoutStatus.textContent = '';
      els.placeOrderBtn.disabled = false;
      els.placeOrderBtn.textContent = 'Place order';
    }, 1200);
  } catch (err) {
    els.checkoutStatus.classList.add('error');
    els.checkoutStatus.textContent = 'Order failed. Please try again.';
    els.placeOrderBtn.disabled = false;
    els.placeOrderBtn.textContent = 'Place order';
  }
});

// ---------------------------------------------------------------
// Misc UI: toast, offers/address placeholders, logout
// ---------------------------------------------------------------
function showToast(message) {
  els.toast.textContent = message;
  els.toast.classList.add('show');
  setTimeout(() => els.toast.classList.remove('show'), 2600);
}

els.offersBtn.addEventListener('click', () => showToast('No active offers right now — check back soon!'));
els.addressBtn.addEventListener('click', () => showToast('Address book coming soon.'));
els.logoutBtn.addEventListener('click', () => {
  sessionStorage.removeItem('quickbite_user');
  window.location.href = 'login.html';
});

document.getElementById('side-nav')?.addEventListener('click', () => {});

// ---------------------------------------------------------------
// Init
// ---------------------------------------------------------------
loadMenu();
