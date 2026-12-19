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
    const statusEl = document.getElementById('qq-status');

    populateAreaSelect(fromSelect, 'المقطم');
    populateAreaSelect(toSelect, 'التجمع الخامس');

    form.addEventListener('submit', function (e) {
      e.preventDefault();

      const unit = unitSelect ? unitSelect.value : 'شقة سكنية';
      const fromArea = fromSelect ? fromSelect.value : 'المقطم';
      const toArea = toSelect ? toSelect.value : 'التجمع الخامس';

      const selectedServices = [];
      form.querySelectorAll('input[name="qq-service"]:checked').forEach(function (cb) {
        selectedServices.push(cb.value);
      });

      const lines = [
        'السلام عليكم شركة العاصمة لنقل الأثاث،',
        'محتاج تسعير لنقل أثاث:',
        '• نوع النقل: ' + unit,
        '• من: ' + fromArea,
        '• إلى: ' + toArea
      ];

      if (selectedServices.length > 0) {
        lines.push('• الخدمات المطلوبة: ' + selectedServices.join(' + '));
      }

      lines.push('أرجو إفادتي بالسعر النهائي والموعد المتاح.');

      const message = lines.join('\n');
      const waUrl = cfg.buildWhatsAppUrl(message);

      if (typeof window.alasemaTrack === 'function') {
        window.alasemaTrack('quick_quote_submit', {
          unit: unit,
          from: fromArea,
          to: toArea,
          services: selectedServices.join(',')
        });
      }

      window.open(waUrl, '_blank', 'noopener,noreferrer');

      if (statusEl) {
        statusEl.textContent =
          '✓ تم تجهيز رسالتك وفتح واتساب (' +
          cfg.phoneLocal +
          ') — تقدر تبعت صور أو فيديو سريع للعفش عشان نرد عليك بالسعر النهائي.';
      }
    });
  }

  document.addEventListener('DOMContentLoaded', initQuickQuoteBridge);
})();
