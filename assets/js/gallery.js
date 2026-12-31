/* ==========================================================================
   شركة العاصمة لنقل الأثاث — Phase 6: Gallery Filter & Accessible Lightbox
   ========================================================================== */

(function () {
  'use strict';

  function initGalleryFilter() {
    const filterBar = document.getElementById('gallery-filter');
    const items = document.querySelectorAll('.gallery-item[data-category]');
    if (!filterBar || items.length === 0) return;

    const buttons = filterBar.querySelectorAll('[data-filter]');
    buttons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const filter = btn.getAttribute('data-filter');
        buttons.forEach(function (b) {
          b.classList.remove('is-active');
          b.setAttribute('aria-pressed', 'false');
        });
        btn.classList.add('is-active');
        btn.setAttribute('aria-pressed', 'true');

        items.forEach(function (item) {
          const cat = item.getAttribute('data-category');
          const match = filter === 'all' || cat === filter;
          item.hidden = !match;
          if (match) item.classList.add('is-visible');
        });
      });
    });
  }

  function initLightbox() {
    const modal = document.getElementById('gallery-lightbox');
    const modalImg = document.getElementById('lightbox-img');
    const modalCap = document.getElementById('lightbox-caption');
    const closeBtn = document.getElementById('lightbox-close');
    if (!modal || !modalImg || !modalCap || !closeBtn) return;

    let lastTrigger = null;

    function openLightbox(src, alt, caption, triggerEl) {
      lastTrigger = triggerEl || document.activeElement;
      modalImg.src = src;
      modalImg.alt = alt || caption || '';
      modalCap.textContent = caption || '';
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('drawer-open');
      closeBtn.focus();
    }

    function closeLightbox() {
      if (!modal.classList.contains('is-open')) return;
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('drawer-open');
      modalImg.removeAttribute('src');
      if (lastTrigger && typeof lastTrigger.focus === 'function') {
        lastTrigger.focus();
      }
    }

    document.querySelectorAll('.gallery-item').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const img = btn.querySelector('img');
        openLightbox(
          btn.getAttribute('data-full-src') || (img ? img.src : ''),
          img ? img.alt : '',
          btn.getAttribute('data-caption') || '',
          btn
        );
      });
    });

    closeBtn.addEventListener('click', closeLightbox);
    modal.addEventListener('click', function (e) {
      if (e.target === modal) closeLightbox();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && modal.classList.contains('is-open')) {
        closeLightbox();
      }
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initGalleryFilter();
    initLightbox();
  });
})();
