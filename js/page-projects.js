/* ============================================================
   PAGE: PROJECTS — breach entrance, grid, filters, modal
   ============================================================ */
(function () {
  'use strict';
  const REDUCE_MOTION = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hasAnime = typeof anime !== 'undefined';

  /* ---------------- Breach — plays on page load, once per session ---------------- */
  function spawnFragments(container) {
    if (!hasAnime) return;
    const rect = container.getBoundingClientRect();
    const centerX = rect.width / 2;
    const centerY = rect.height * 0.46;
    const frags = [];
    for (let i = 0; i < 16; i++) {
      const f = document.createElement('div');
      f.className = 'breach__fragment';
      f.style.left = centerX + 'px';
      f.style.top = centerY + 'px';
      container.appendChild(f);
      frags.push(f);
    }
    anime({
      targets: frags,
      translateX: () => anime.random(-240, 240),
      translateY: () => anime.random(-170, 50),
      rotate: () => anime.random(-360, 360),
      opacity: [1, 0], scale: [1, 0.35],
      duration: () => anime.random(700, 1150),
      easing: 'easeOutCubic', delay: anime.stagger(10),
      complete: () => frags.forEach((f) => f.remove())
    });
    anime({
      targets: container,
      translateX: [{ value: -9, duration: 55 }, { value: 7, duration: 55 }, { value: -5, duration: 55 }, { value: 3, duration: 55 }, { value: 0, duration: 55 }],
      easing: 'easeInOutSine'
    });
  }

  function setupBreach() {
    const breach = document.getElementById('breach');
    const boulder = document.getElementById('boulder');
    if (!breach) return;

    let already = false;
    try { already = sessionStorage.getItem('breachPlayed') === '1'; } catch (e) {}

    if (REDUCE_MOTION || already) { breach.classList.add('is-breaking'); return; }

    setTimeout(() => {
      breach.classList.add('is-breaking');
      try { sessionStorage.setItem('breachPlayed', '1'); } catch (e) {}
    }, 500);

    if (boulder) {
      boulder.addEventListener('animationend', (e) => { if (e.animationName === 'boulderFall') spawnFragments(breach); });
    }
  }

  /* ---------------- Grid render, filter, tilt ---------------- */
  function setupTilt(cards) {
    cards.forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width - 0.5;
        const py = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.setProperty('--tiltX', (py * -6) + 'deg');
        card.style.setProperty('--tiltY', (px * 6) + 'deg');
      });
      card.addEventListener('mouseleave', () => { card.style.setProperty('--tiltX', '0deg'); card.style.setProperty('--tiltY', '0deg'); });
    });
  }

  function setupFilters() {
    const btns = document.querySelectorAll('.filter-btn');
    if (!btns.length) return;
    const status = document.createElement('p');
    status.className = 'visually-hidden';
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    document.getElementById('filters').appendChild(status);
    btns.forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.classList.contains('is-active') ? 'true' : 'false');
      btn.addEventListener('click', () => {
        btns.forEach((b) => { b.classList.remove('is-active'); b.setAttribute('aria-pressed', 'false'); });
        btn.classList.add('is-active');
        btn.setAttribute('aria-pressed', 'true');
        const filter = btn.dataset.filter;
        let shown = 0;
        document.querySelectorAll('.project-card').forEach((card) => {
          const show = filter === 'all' || card.dataset.cat === filter;
          card.classList.toggle('is-hidden', !show);
          if (show) shown += 1;
        });
        status.textContent = shown + (shown === 1 ? ' project' : ' projects') + ' shown: ' + btn.textContent.trim();
      });
    });
  }

  let lastFocused = null;

  function openModal(p) {
    lastFocused = document.activeElement;
    document.getElementById('modalNum').textContent = 'FIELD REPORT ' + p.num;
    document.getElementById('modalTitle').textContent = p.title;
    document.getElementById('modalDetail').textContent = p.detail || p.desc;
    document.getElementById('modalStack').innerHTML = p.stack.map((s) => `<span>${s}</span>`).join('');
    const live = document.getElementById('modalLive');
    if (p.live) { live.href = p.live; live.style.display = 'inline-flex'; } else { live.style.display = 'none'; }
    document.getElementById('modalOverlay').classList.add('is-open');
    document.body.style.overflow = 'hidden';
    document.getElementById('modalClose').focus();
  }
  function closeModal() {
    const overlay = document.getElementById('modalOverlay');
    if (!overlay.classList.contains('is-open')) return;
    overlay.classList.remove('is-open');
    document.body.style.overflow = '';
    if (lastFocused && document.contains(lastFocused)) lastFocused.focus();
    lastFocused = null;
  }
  function trapModalTab(e) {
    const overlay = document.getElementById('modalOverlay');
    if (!overlay.classList.contains('is-open') || e.key !== 'Tab') return;
    const focusable = Array.from(overlay.querySelectorAll('button, a[href]'))
      .filter((el) => el.offsetParent !== null);
    if (!focusable.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  function renderProjects() {
    const grid = document.getElementById('projectsGrid');
    if (!grid || typeof projectData === 'undefined') return;

    grid.innerHTML = projectData.map((p) => `
      <article class="project-card reveal" data-cat="${p.cat}" data-title="${p.title}" tabindex="0" role="button" aria-label="Open the full report for ${p.title}">
        <div class="project-card__top">
          <span class="project-card__num">${p.num}</span>
          ${p.live ? '<span class="project-card__live">LIVE</span>' : ''}
        </div>
        <h3 class="project-card__title">${p.title}</h3>
        <p class="project-card__desc">${p.desc}</p>
        <div class="project-card__stack">${p.stack.map((s) => `<span>${s}</span>`).join('')}</div>
        <span class="project-card__link">Full report <svg width="14" height="14"><use href="#i-arrow-up-right"/></svg></span>
      </article>
    `).join('');

    grid.querySelectorAll('.project-card').forEach((card) => {
      const open = () => {
        const p = projectData.find((x) => x.title === card.dataset.title);
        if (p) openModal(p);
      };
      card.addEventListener('click', open);
      card.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); }
      });
    });

    if (window.Core) window.Core.observeReveals(grid.querySelectorAll('.reveal'));
    setupTilt(grid.querySelectorAll('.project-card'));
  }

  function setupModal() {
    const overlay = document.getElementById('modalOverlay');
    const closeBtn = document.getElementById('modalClose');
    if (!overlay) return;
    closeBtn.addEventListener('click', closeModal);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) closeModal(); });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeModal();
      trapModalTab(e);
    });
  }

  function boot() {
    setupBreach();
    renderProjects();
    setupFilters();
    setupModal();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
