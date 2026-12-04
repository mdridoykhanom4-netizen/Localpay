// Localpay demo site — client-side only, no real auth or payment processing.

document.addEventListener('DOMContentLoaded', () => {
  const views = document.querySelectorAll('.view');
  const publicChrome = [document.getElementById('public-topbar'), document.getElementById('public-footer')];

  function showView(name) {
    views.forEach(v => v.classList.toggle('is-active', v.id === 'view-' + name));
    document.querySelectorAll('.nav-link').forEach(btn => {
      btn.classList.toggle('is-active', btn.dataset.nav === name);
    });
    // Hide public header/footer while inside the dashboard shell
    publicChrome.forEach(el => { if (el) el.style.display = (name === 'dashboard') ? 'none' : ''; });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  document.querySelectorAll('[data-nav]').forEach(btn => {
    btn.addEventListener('click', () => showView(btn.dataset.nav));
  });

  // Demo sign-in: no backend, just moves to dashboard
  const signinForm = document.getElementById('form-signin');
  signinForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const email = signinForm.querySelector('input[type="email"]').value || 'মার্চেন্ট';
    document.getElementById('dash-greeting').textContent = `স্বাগতম, ${email}`;
    showView('dashboard');
  });

  // Sidebar tab switching inside dashboard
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
