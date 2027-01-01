/* ============================================================
   PAGE: CONTACT — transmission visual + embers
   ============================================================ */
(function () {
  'use strict';

  function setupTransmission() {
    const box = document.getElementById('transmission');
    if (!box) return;
    const rings = box.querySelectorAll('.transmission__ring');
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) rings.forEach((r) => r.classList.add('is-active'));
        else rings.forEach((r) => r.classList.remove('is-active'));
      });
    }, { threshold: 0.3 });
    io.observe(box);
  }

  function setupCopyEmail() {
    const btn = document.getElementById('copyEmail');
    const value = document.getElementById('copyEmailValue');
    if (!btn || !value) return;
    btn.addEventListener('click', async () => {
      const email = btn.dataset.email;
      try {
        await navigator.clipboard.writeText(email);
        value.textContent = 'Copied: ' + email;
      } catch (err) {
        value.textContent = email;
      }
      setTimeout(() => { value.textContent = 'Tap to copy the address'; }, 2600);
    });
  }

  function setupEmbers() {
    if (typeof EmberField === 'undefined') return;
    const c1 = document.getElementById('ember-canvas');
    const c2 = document.getElementById('ember-canvas-contact');
    if (c1) new EmberField(c1, { count: 40, minSpeed: 8, maxSpeed: 22 });
    if (c2) new EmberField(c2, { count: 40, minSpeed: 6, maxSpeed: 18 });
  }

  function boot() { setupTransmission(); setupCopyEmail(); setupEmbers(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
