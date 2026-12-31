/* ==========================================================================
   شركة العاصمة لنقل الأثاث — Blog Hub Search & Category Filter
   Arabic-normalized client-side filtering (zero dependencies)
   ========================================================================== */

(function () {
  'use strict';

  function normalizeArabic(str) {
    return (str || '')
      .toLowerCase()
      .replace(/[\u064B-\u065F\u0670]/g, '')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ة/g, 'ه')
      .replace(/ى/g, 'ي')
      .replace(/\s+/g, ' ')
      .trim();
  }

  function initBlogFilter() {
    const cards = Array.from(document.querySelectorAll('.blog-grid .blog-card'));
    if (!cards.length) return;

    const filterBtns = Array.from(document.querySelectorAll('.blog-filter-btn'));
    const searchInput = document.getElementById('blog-search');
    const countEl = document.getElementById('blog-count');
    const emptyEl = document.getElementById('blog-empty');
    const resetBtn = document.getElementById('blog-reset');
    const featuredEl = document.getElementById('blog-featured');

    let activeCat = 'all';

    function applyFilter() {
      const q = normalizeArabic(searchInput ? searchInput.value : '');
      let visible = 0;

      cards.forEach(function (card) {
        const cat = card.getAttribute('data-category') || '';
        const haystack = normalizeArabic(card.getAttribute('data-search') || card.textContent);
        const matchesCat = activeCat === 'all' || cat === activeCat;
        const matchesSearch = !q || haystack.indexOf(q) !== -1;
        const show = matchesCat && matchesSearch;
        card.hidden = !show;
        if (show) visible += 1;
      });

      if (featuredEl) {
        featuredEl.hidden = activeCat !== 'all' || Boolean(q);
      }

      if (countEl) {
        countEl.textContent = 'عرض ' + visible + ' من ' + cards.length + ' مقال';
      }

      if (emptyEl) {
        emptyEl.hidden = visible !== 0;
      }
    }

    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeCat = btn.getAttribute('data-cat') || 'all';
        filterBtns.forEach(function (b) {
          const isCurrent = b === btn;
          b.classList.toggle('is-active', isCurrent);
          b.setAttribute('aria-pressed', String(isCurrent));
        });
        applyFilter();
      });
    });

    if (searchInput) {
      searchInput.addEventListener('input', applyFilter);
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', function () {
        activeCat = 'all';
        if (searchInput) searchInput.value = '';
        filterBtns.forEach(function (b) {
          const isAll = (b.getAttribute('data-cat') || '') === 'all';
          b.classList.toggle('is-active', isAll);
          b.setAttribute('aria-pressed', String(isAll));
        });
        applyFilter();
      });
    }

    applyFilter();
  }

  document.addEventListener('DOMContentLoaded', initBlogFilter);
})();
