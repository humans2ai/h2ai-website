/* H2AI website settings. Public company contact inbox. */
const SITE_CONFIG = { contactEmail: "Chaitanyak@h2ai.in" };

(() => {
  const menu = document.querySelector('.menu-toggle');
  const nav = document.getElementById('site-nav');
  const mobile = window.matchMedia('(max-width: 600px)');
  const closeMenu = () => {
    menu.setAttribute('aria-expanded', 'false');
    menu.setAttribute('aria-label', 'Open navigation');
    nav.classList.remove('is-open');
  };
  menu.addEventListener('click', () => {
    if (menu.getAttribute('aria-expanded') === 'true') closeMenu();
    else { menu.setAttribute('aria-expanded', 'true'); menu.setAttribute('aria-label', 'Close navigation'); nav.classList.add('is-open'); }
  });
  nav.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') { closeMenu(); menu.focus(); }
  });
  document.addEventListener('click', e => {
    if (!nav.contains(e.target) && !menu.contains(e.target)) closeMenu();
  });
  mobile.addEventListener('change', closeMenu);
  document.getElementById('year').textContent = new Date().getFullYear();

  const form = document.getElementById('enquiry-form');
  const interest = document.getElementById('interest');
  const status = document.getElementById('form-status');
  const panel = document.getElementById('draft-panel');
  const draft = document.getElementById('draft-text');
  const copy = document.getElementById('copy-draft');
  const email = SITE_CONFIG.contactEmail.trim();
  form.querySelector('button[type=submit]').disabled = false;
  const hasEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  if (hasEmail) {
    document.getElementById('form-note').textContent = 'Opens your email app with a draft. Nothing is sent until you send the email.';
    form.querySelector('button[type=submit]').innerHTML = 'Open email draft <span aria-hidden="true">↗</span>';
  }
  document.querySelectorAll('[data-interest]').forEach(link => link.addEventListener('click', () => {
    interest.value = link.dataset.interest;
    panel.hidden = true;
    status.textContent = '';
  }));
  form.addEventListener('input', () => { panel.hidden = true; status.textContent = ''; });
  form.addEventListener('submit', event => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const selected = interest.options[interest.selectedIndex].text;
    const subject = `H2AI enquiry — ${selected}`;
    const body = `Hello H2AI,\n\nI am interested in ${selected.toLowerCase()}.\n\n${String(data.get('message')).trim()}\n\nRegards,\n${String(data.get('name')).trim()}\n${String(data.get('email')).trim()}`;
    draft.value = `Subject: ${subject}\n\n${body}`;
    panel.hidden = false;
    if (hasEmail) {
      status.textContent = 'Your draft is ready. If your email app does not open, copy the enquiry below.';
      window.location.href = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    } else { status.textContent = 'Your draft is ready to copy. No enquiry has been sent.'; }
    draft.focus({preventScroll:true});
  });
  copy.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(draft.value); status.textContent = 'Enquiry copied to clipboard.'; }
    catch { draft.focus(); draft.select(); status.textContent = 'Select and copy the draft using your device’s copy command.'; }
  });
  document.getElementById('edit-draft').addEventListener('click', () => {
    panel.hidden = true; status.textContent = ''; document.getElementById('name').focus();
  });
})();
