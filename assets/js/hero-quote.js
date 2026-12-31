/* ==========================================================================
   شركة العاصمة لنقل الأثاث — Floating Quick-Quote Bridge Logic
   Populates all 13 Cairo areas + 6 governorates from ALASEMA_CONFIG and
   constructs a structured Arabic WhatsApp message to 01030058104.
   ========================================================================== */

(function () {
  'use strict';

  function populateAreaSelect(selectEl, defaultVal) {
    const cfg = window.ALASEMA_CONFIG;
    if (!selectEl || !cfg) return;

    selectEl.innerHTML = '';

    const cairoGroup = document.createElement('optgroup');
    cairoGroup.label = 'القاهرة الكبرى والمدن الجديدة';
    cfg.districts.forEach(function (d) {
      const opt = document.createElement('option');
      opt.value = d.name;
      opt.textContent = d.isHQ ? d.name + ' (مقرنا الرئيسي)' : d.name;
      if (d.name === defaultVal) opt.selected = true;
      cairoGroup.appendChild(opt);
    });
    selectEl.appendChild(cairoGroup);

    const govGroup = document.createElement('optgroup');
    govGroup.label = 'المحافظات والسفر';
    cfg.governorates.forEach(function (g) {
      const opt = document.createElement('option');
      opt.value = g.name;
      opt.textContent = g.name;
      if (g.name === defaultVal) opt.selected = true;
      govGroup.appendChild(opt);
    });
    selectEl.appendChild(govGroup);

    const otherOpt = document.createElement('option');
    otherOpt.value = 'منطقة أخرى';
    otherOpt.textContent = 'منطقة أو محافظة أخرى';
    selectEl.appendChild(otherOpt);
  }

  function initQuickQuoteBridge() {
    const form = document.getElementById('quick-quote-form');
    const cfg = window.ALASEMA_CONFIG;
    if (!form || !cfg) return;

    const unitSelect = document.getElementById('qq-unit');
    const fromSelect = document.getElementById('qq-from');
    const toSelect = document.getElementById('qq-to');
    const fromLabel = document.getElementById('qq-from-label');
    const toField = document.getElementById('qq-to-field');
    const fromOtherWrap = document.getElementById('qq-from-other-wrap');
    const fromOtherInput = document.getElementById('qq-from-other');
    const toOtherWrap = document.getElementById('qq-to-other-wrap');
    const toOtherInput = document.getElementById('qq-to-other');
    const statusBox = document.getElementById('qq-status');

    populateAreaSelect(fromSelect, 'المقطم');
    populateAreaSelect(toSelect, 'التجمع الخامس');

    function syncOtherInput(selectEl, wrapEl, inputEl) {
      if (!selectEl || !wrapEl) return;
      const isOther = selectEl.value === 'منطقة أخرى';
      wrapEl.hidden = !isOther;
      if (isOther && inputEl) {
        inputEl.focus();
      }
    }

    function syncWinchMode() {
      if (!unitSelect) return;
      const isWinchOnly = unitSelect.value === 'ونش رفع أثاث فقط';
      if (toField) toField.hidden = isWinchOnly;
      if (fromLabel) {
        fromLabel.textContent = isWinchOnly ? 'منطقة العمارة / البرج' : 'من منطقة';
      }
      if (isWinchOnly && toOtherWrap) {
        toOtherWrap.hidden = true;
      } else if (!isWinchOnly && toSelect && toOtherWrap) {
        toOtherWrap.hidden = toSelect.value !== 'منطقة أخرى';
      }
    }

    if (unitSelect) unitSelect.addEventListener('change', syncWinchMode);
    if (fromSelect) {
      fromSelect.addEventListener('change', function () {
        syncOtherInput(fromSelect, fromOtherWrap, fromOtherInput);
      });
    }
    if (toSelect) {
      toSelect.addEventListener('change', function () {
        syncOtherInput(toSelect, toOtherWrap, toOtherInput);
      });
    }

    syncWinchMode();

    function resolveArea(selectEl, otherInput) {
      const val = selectEl ? selectEl.value : '';
      if (val === 'منطقة أخرى') {
        const custom = otherInput ? otherInput.value.trim() : '';
        return custom || 'منطقة أخرى (سأوضحها في الرسالة)';
      }
      return val;
    }

    function showStatusFallback(waUrl, message) {
      if (!statusBox) return;
      statusBox.textContent = '';

      const msgText = document.createElement('span');
      msgText.textContent = 'تم تجهيز طلبك! لو واتساب ما فتحش تلقائيًا:';
      statusBox.appendChild(msgText);

      const actions = document.createElement('div');
      actions.className = 'quote-bridge-status__actions';

      const openLink = document.createElement('a');
      openLink.href = waUrl;
      openLink.target = '_blank';
      openLink.rel = 'noopener noreferrer';
      openLink.className = 'btn btn--whatsapp btn--sm';
      openLink.textContent = 'افتح واتساب الآن';
      actions.appendChild(openLink);

      const copyBtn = document.createElement('button');
      copyBtn.type = 'button';
      copyBtn.className = 'btn btn--outline-dark btn--sm';
      copyBtn.textContent = 'نسخ نص الطلب';
      copyBtn.addEventListener('click', function () {
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          navigator.clipboard.writeText(message).then(
            function () {
              copyBtn.textContent = 'تم النسخ ✓';
            },
            function () {
              copyBtn.textContent = 'تعذر النسخ';
            }
          );
        } else {
          copyBtn.textContent = 'انسخ من واتساب';
        }
      });
      actions.appendChild(copyBtn);

      statusBox.appendChild(actions);
      statusBox.hidden = false;
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      const unit = unitSelect ? unitSelect.value : 'شقة سكنية';
      const isWinchOnly = unit === 'ونش رفع أثاث فقط';
      const fromArea = resolveArea(fromSelect, fromOtherInput) || 'المقطم';
      const toArea = isWinchOnly ? '' : (resolveArea(toSelect, toOtherInput) || 'التجمع الخامس');

      const lines = [
        'السلام عليكم شركة العاصمة لنقل الأثاث،',
        'محتاج تسعير لنقل أثاث:',
        '• نوع النقل: ' + unit
      ];

      if (isWinchOnly) {
        lines.push('• المنطقة: ' + fromArea);
      } else if (fromArea === toArea) {
        lines.push('• النقل داخل: ' + fromArea);
      } else {
        lines.push('• من: ' + fromArea);
        lines.push('• إلى: ' + toArea);
      }

      lines.push('أرجو إفادتي بالسعر النهائي والموعد المتاح.');

      const message = lines.join('\n');
      const waUrl = cfg.buildWhatsAppUrl(message);

      if (typeof window.alasemaTrack === 'function') {
        window.alasemaTrack('quick_quote_submit', {
          unit: unit,
          from: fromArea,
          to: isWinchOnly ? 'winch_only' : toArea
        });
      }

      showStatusFallback(waUrl, message);

      const isMobileTouch =
        typeof window.matchMedia === 'function' &&
        window.matchMedia('(pointer: coarse), (max-width: 767px)').matches;

      if (isMobileTouch) {
        window.setTimeout(function () {
          window.location.href = waUrl;
        }, 120);
      } else {
        window.open(waUrl, '_blank', 'noopener,noreferrer');
      }
    });
  }

  document.addEventListener('DOMContentLoaded', initQuickQuoteBridge);
})();
