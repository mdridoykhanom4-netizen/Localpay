// Localpay demo site — client-side only, no real auth backend or payment processing.
// Accounts are only created through the Admin panel (or the seeded demo account below);
// there is no public self sign-up form, by design.

const STORAGE_KEY = 'localpay_demo_accounts';
const ADMIN_ID = 'admin';
const ADMIN_PASSWORD = 'admin123';

function loadAccounts() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch (err) {
    return [];
  }
}

function saveAccounts(accounts) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(accounts));
  } catch (err) {
    console.error('Could not save accounts:', err);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  // Seed one demo merchant account so the login form can be tried without
  // visiting the admin panel first.
  let accounts = loadAccounts();
  if (!accounts.some(a => a.id === 'demo')) {
    accounts.push({ name: 'Demo Merchant', id: 'demo', password: 'demo123' });
    saveAccounts(accounts);
  }

  const views = document.querySelectorAll('.view');
  const publicChrome = [document.getElementById('public-topbar'), document.getElementById('public-footer')];

  function showView(name) {
    views.forEach(v => v.classList.toggle('is-active', v.id === 'view-' + name));
    document.querySelectorAll('.nav-link').forEach(btn => {
      btn.classList.toggle('is-active', btn.dataset.nav === name);
    });
    publicChrome.forEach(el => {
      if (el) el.style.display = (name === 'dashboard' || name === 'admin') ? 'none' : '';
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  document.querySelectorAll('[data-nav]').forEach(btn => {
    btn.addEventListener('click', () => showView(btn.dataset.nav));
  });

  // Login tab switching (Merchant / Admin)
  const authTabs = document.querySelectorAll('.auth-tab');
  const authForms = document.querySelectorAll('#view-login .auth-form');
  authTabs.forEach(tab => {
    tab.addEventListener('click', () => {
      authTabs.forEach(t => t.classList.remove('is-active'));
      tab.classList.add('is-active');
      authForms.forEach(f => f.classList.toggle('is-active', f.id === 'form-' + tab.dataset.form));
    });
  });

  // Merchant login — checks against admin-created accounts only
  const merchantForm = document.getElementById('form-merchant');
  const merchantError = document.getElementById('merchant-error');
  merchantForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const id = document.getElementById('merchant-id').value.trim();
    const password = document.getElementById('merchant-password').value;
    const match = loadAccounts().find(a => a.id === id && a.password === password);
    if (match) {
      merchantError.hidden = true;
      document.getElementById('dash-greeting').textContent = `Welcome, ${match.name}`;
      showView('dashboard');
      merchantForm.reset();
    } else {
      merchantError.hidden = false;
    }
  });

  // Admin login — fixed demo credentials, leads to the admin panel
  const adminForm = document.getElementById('form-admin');
  const adminError = document.getElementById('admin-error');
  adminForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const id = document.getElementById('admin-id').value.trim();
    const password = document.getElementById('admin-password').value;
    if (id === ADMIN_ID && password === ADMIN_PASSWORD) {
      adminError.hidden = true;
      renderAccountsTable();
      showView('admin');
      adminForm.reset();
    } else {
      adminError.hidden = false;
    }
  });

  // Admin: create a new merchant account
  const createForm = document.getElementById('form-create-account');
  const createMessage = document.getElementById('create-account-message');
  createForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('new-merchant-name').value.trim();
    const id = document.getElementById('new-merchant-id').value.trim();
    const password = document.getElementById('new-merchant-password').value;
    const current = loadAccounts();

    if (current.some(a => a.id === id)) {
      createMessage.textContent = `Login ID "${id}" is already taken — choose another.`;
      return;
    }
    current.push({ name, id, password });
    saveAccounts(current);
    createMessage.textContent = `Account created for ${name}. Share the ID and password with them directly.`;
    createForm.reset();
    renderAccountsTable();
  });

  function renderAccountsTable() {
    const body = document.getElementById('accounts-body');
    const accounts = loadAccounts();
    if (accounts.length === 0) {
      body.innerHTML = '<tr><td colspan="2" class="empty-row">No accounts yet — create one on the left.</td></tr>';
      return;
    }
    body.innerHTML = accounts
      .map(a => `<tr><td>${escapeHtml(a.name)}</td><td>${escapeHtml(a.id)}</td></tr>`)
      .join('');
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  // Sidebar tab switching inside the merchant dashboard
  const sideLinks = document.querySelectorAll('.side-link');
  const tabs = document.querySelectorAll('.dash-tab');
  sideLinks.forEach(link => {
    link.addEventListener('click', () => {
      sideLinks.forEach(l => l.classList.remove('is-active'));
      link.classList.add('is-active');
      tabs.forEach(t => t.classList.toggle('is-active', t.id === 'tab-' + link.dataset.tab));
    });
  });
});
