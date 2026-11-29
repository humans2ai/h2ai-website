/* Configure the deployed Google Apps Script /exec URL. Do not put secrets here. */
const SITE_CONFIG = { enquiryEndpoint: "https://script.google.com/macros/s/AKfycbwPiYl3UYnF0sSf9T5SzpzRDU7BmOnimjy9QPbC8qYZD5TNP3XnI5Ws87V8ubzxIwq_/exec", previewMode: false };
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
  const status = document.getElementById('form-status');
  const submit = form.querySelector('button[type=submit]');
  const phone = document.getElementById('phone');
  const interest = document.getElementById('interest');
  const messageField = document.getElementById('message');
  const interests = ['training', 'consulting', 'both', 'other'];
  document.querySelectorAll('[data-interest]').forEach(link => link.addEventListener('click', () => {
    if (!busy) { interest.value = link.dataset.interest; interest.dispatchEvent(new Event('change', {bubbles:true})); }
  }));
  const endpoint = SITE_CONFIG.enquiryEndpoint.trim();
  const configured = /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(endpoint);
  const preview = SITE_CONFIG.previewMode;
  let busy = false, pendingId = '', pendingKey = '';
  function show(message, state = '') { status.textContent = message; status.dataset.state = state; }
  function validPhone(value) { const digits = value.replace(/\D/g, ''); return /^\+?[0-9 ()-]+$/.test(value) && digits.length >= 7 && digits.length <= 15; }
  function requestId() { return globalThis.crypto?.randomUUID?.() || Array.from(crypto.getRandomValues(new Uint8Array(16)), n => n.toString(16).padStart(2,'0')).join(''); }
  if (preview) {
    submit.disabled = false;
    show('Preview only — sample submissions are not saved.');
    document.getElementById('form-note').textContent = 'Preview mode. Please use sample details only; nothing is sent or stored.';
  } else if (configured) submit.disabled = false;
  else show('Online enquiries are not yet available. Please contact us by phone or WhatsApp.');
  form.addEventListener('input', () => { phone.setCustomValidity(''); messageField.setCustomValidity(''); if (!busy && (configured || preview)) show(preview ? 'Preview only — sample submissions are not saved.' : ''); });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (busy || (!configured && !preview)) return;
    const data = new FormData(form);
    const name = String(data.get('name')).trim(), email = String(data.get('email')).trim(), number = String(data.get('phone')).trim();
    const topic = String(data.get('interest') || ''), message = String(data.get('message') || '').trim();
    if (!name) { show('Please enter your name.', 'error'); document.getElementById('name').focus(); return; }
    phone.setCustomValidity(validPhone(number) ? '' : 'Please enter a valid phone number (7–15 digits).');
    messageField.setCustomValidity(message ? '' : 'Please tell us how we can help.');
    if (!form.reportValidity() || !interests.includes(topic)) return;
    if (preview) { show('Preview complete. No information was transmitted or stored.', 'success'); form.reset(); return; }
    const key = JSON.stringify([name,email,number,topic,message]);
    if (key !== pendingKey || !pendingId) { pendingKey = key; pendingId = requestId(); }
    const body = new URLSearchParams({ name, email, phone: number, interest: topic, message, website: String(data.get('website') || ''), requestId: pendingId });
    busy = true; submit.disabled = true; form.setAttribute('aria-busy','true');
    const fields = [...form.querySelectorAll('input, textarea')]; fields.forEach(el => el.readOnly = true); interest.disabled = true;
    submit.textContent = 'Submitting…'; show('');
    const controller = new AbortController(); const timeout = setTimeout(() => controller.abort(), 25000);
    try {
      const response = await fetch(endpoint, { method: 'POST', body, credentials: 'omit', redirect: 'follow', signal: controller.signal });
      if (!response.ok) throw new Error('HTTP error');
      const result = await response.json();
      if (result.ok !== true || result.requestId !== pendingId) throw new Error('Unconfirmed submission');
      form.reset(); pendingId = ''; pendingKey = ''; show('Thank you! Your details have been received. Our team will be in touch.', 'success');
    } catch {
      show('We could not confirm your submission. Please retry or contact us by phone or WhatsApp. Your details remain in the form.', 'error');
    } finally {
      clearTimeout(timeout); busy = false; fields.forEach(el => el.readOnly = false); interest.disabled = false; form.removeAttribute('aria-busy'); submit.disabled = false; submit.innerHTML = 'Submit enquiry <span aria-hidden="true">↗</span>';
    }
  });
})();
