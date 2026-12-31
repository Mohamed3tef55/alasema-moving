/* ==========================================================================
   شركة العاصمة لنقل الأثاث — Accessible Custom Hybrid Executive Select
   Replaces native OS RTL dropdowns with a polished custom menu supporting
   <optgroup>, keyboard navigation, outside-click close, and native sync.
   ========================================================================== */

(function () {
  'use strict';

  const CHEVRON_SVG =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<polyline points="6 9 12 15 18 9"></polyline></svg>';

  function closeAll(except) {
    document.querySelectorAll('.cselect.is-open').forEach(function (el) {
      if (el === except) return;
      el.classList.remove('is-open');
      const trig = el.querySelector('.cselect__trigger');
      if (trig) trig.setAttribute('aria-expanded', 'false');
    });
  }

  function buildOptionButton(opt, selectEl, wrapper, valueEl, menuEl) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'cselect__option' + (opt.selected ? ' is-selected' : '');
    btn.setAttribute('role', 'option');
    btn.setAttribute('data-value', opt.value);
    btn.setAttribute('aria-selected', opt.selected ? 'true' : 'false');

    const labelSpan = document.createElement('span');
    labelSpan.textContent = opt.textContent;
    btn.appendChild(labelSpan);

    const checkSpan = document.createElement('span');
    checkSpan.className = 'cselect__check';
    checkSpan.setAttribute('aria-hidden', 'true');
    checkSpan.textContent = opt.selected ? '✓' : '';
    btn.appendChild(checkSpan);

    btn.addEventListener('click', function () {
      selectEl.value = opt.value;
      selectEl.dispatchEvent(new Event('change', { bubbles: true }));
      valueEl.textContent = opt.textContent;

      menuEl.querySelectorAll('.cselect__option').forEach(function (item) {
        const isSel = item === btn;
        item.classList.toggle('is-selected', isSel);
        item.setAttribute('aria-selected', isSel ? 'true' : 'false');
        const chk = item.querySelector('.cselect__check');
        if (chk) chk.textContent = isSel ? '✓' : '';
      });

      wrapper.classList.remove('is-open');
      const trig = wrapper.querySelector('.cselect__trigger');
      if (trig) {
        trig.setAttribute('aria-expanded', 'false');
        trig.focus();
      }
    });

    return btn;
  }

  function populateMenu(selectEl, wrapper, valueEl, menuEl) {
    menuEl.innerHTML = '';
    const selectedOpt = selectEl.options[selectEl.selectedIndex] || selectEl.options[0];
    valueEl.textContent = selectedOpt ? selectedOpt.textContent : '';

    Array.from(selectEl.children).forEach(function (child) {
      if (child.tagName === 'OPTGROUP') {
        const groupLabel = document.createElement('div');
        groupLabel.className = 'cselect__group';
        groupLabel.setAttribute('role', 'presentation');
        groupLabel.textContent = child.label;
        menuEl.appendChild(groupLabel);

        Array.from(child.children).forEach(function (opt) {
          if (opt.tagName === 'OPTION') {
            menuEl.appendChild(buildOptionButton(opt, selectEl, wrapper, valueEl, menuEl));
          }
        });
      } else if (child.tagName === 'OPTION') {
        menuEl.appendChild(buildOptionButton(child, selectEl, wrapper, valueEl, menuEl));
      }
    });
  }

  function enhanceSelect(selectEl) {
    if (!selectEl || selectEl.dataset.cselectReady === 'true') return;
    selectEl.dataset.cselectReady = 'true';

    const wrapper = document.createElement('div');
    wrapper.className = 'cselect';

    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'cselect__trigger';
    trigger.setAttribute('aria-haspopup', 'listbox');
    trigger.setAttribute('aria-expanded', 'false');

    const valueEl = document.createElement('span');
    valueEl.className = 'cselect__value';
    if (selectEl.id) {
      valueEl.id = selectEl.id + '-value';
    }

    const labelFor = selectEl.id
      ? document.querySelector('label[for="' + selectEl.id + '"]')
      : null;
    if (labelFor) {
      if (!labelFor.id) labelFor.id = selectEl.id + '-label';
      const labelled = valueEl.id ? labelFor.id + ' ' + valueEl.id : labelFor.id;
      trigger.setAttribute('aria-labelledby', labelled);
      labelFor.addEventListener('click', function (e) {
        e.preventDefault();
        trigger.focus();
      });
    }

    const chevron = document.createElement('span');
    chevron.className = 'cselect__chevron';
    chevron.innerHTML = CHEVRON_SVG;

    trigger.appendChild(valueEl);
    trigger.appendChild(chevron);

    const menu = document.createElement('div');
    menu.className = 'cselect__menu';
    menu.setAttribute('role', 'listbox');

    selectEl.parentNode.insertBefore(wrapper, selectEl);
    wrapper.appendChild(selectEl);
    wrapper.appendChild(trigger);
    wrapper.appendChild(menu);

    selectEl.classList.add('cselect__native');
    selectEl.setAttribute('tabindex', '-1');
    selectEl.setAttribute('aria-hidden', 'true');

    populateMenu(selectEl, wrapper, valueEl, menu);

    // Sync if JS updates select.value externally
    selectEl.addEventListener('change', function () {
      const selOpt = selectEl.options[selectEl.selectedIndex];
      if (selOpt) valueEl.textContent = selOpt.textContent;
      menu.querySelectorAll('.cselect__option').forEach(function (item) {
        const isSel = item.getAttribute('data-value') === selectEl.value;
        item.classList.toggle('is-selected', isSel);
        item.setAttribute('aria-selected', isSel ? 'true' : 'false');
        const chk = item.querySelector('.cselect__check');
        if (chk) chk.textContent = isSel ? '✓' : '';
      });
    });

    function toggleOpen() {
      const willOpen = !wrapper.classList.contains('is-open');
      closeAll(wrapper);
      wrapper.classList.toggle('is-open', willOpen);
      trigger.setAttribute('aria-expanded', String(willOpen));
      if (willOpen) {
        const active = menu.querySelector('.cselect__option.is-selected') || menu.querySelector('.cselect__option');
        if (active) active.scrollIntoView({ block: 'nearest' });
      }
    }

    trigger.addEventListener('click', toggleOpen);

    trigger.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp' || e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (!wrapper.classList.contains('is-open')) {
          toggleOpen();
        }
        const first = menu.querySelector('.cselect__option.is-selected') || menu.querySelector('.cselect__option');
        if (first) first.focus();
      }
    });

    menu.addEventListener('keydown', function (e) {
      const options = Array.from(menu.querySelectorAll('.cselect__option'));
      const idx = options.indexOf(document.activeElement);
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        const next = options[(idx + 1) % options.length];
        if (next) next.focus();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        const prev = options[(idx - 1 + options.length) % options.length];
        if (prev) prev.focus();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        closeAll();
        trigger.focus();
      }
    });

    wrapper._refreshSelect = function () {
      populateMenu(selectEl, wrapper, valueEl, menu);
    };
  }

  function shouldUseNativeSelect() {
    return (
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(pointer: coarse), (max-width: 767px)').matches
    );
  }

  function enhanceAll(scope) {
    if (shouldUseNativeSelect()) return;
    (scope || document).querySelectorAll('select.select').forEach(enhanceSelect);
  }

  window.enhanceCustomSelects = enhanceAll;
  window.refreshCustomSelect = function (selectEl) {
    const wrapper = selectEl && selectEl.closest('.cselect');
    if (wrapper && typeof wrapper._refreshSelect === 'function') {
      wrapper._refreshSelect();
    }
  };

  document.addEventListener('click', function (e) {
    if (!e.target.closest('.cselect')) {
      closeAll();
    }
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      closeAll();
    }
  });

  document.addEventListener('DOMContentLoaded', function () {
    enhanceAll(document);
  });
})();
