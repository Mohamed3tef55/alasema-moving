/* ==========================================================================
   شركة العاصمة لنقل الأثاث — Single Source of Truth Config
   Hybrid Executive (الهجين الفخم)
   ========================================================================== */

(function (global) {
  'use strict';

  const ALASEMA_CONFIG = {
    brandName: 'شركة العاصمة لنقل الأثاث',
    brandShortName: 'شركة العاصمة',
    tagline: 'لنقل وتغليف الأثاث • منذ 2014',
    foundingYear: 2014,
    yearsExperience: 12,
    phoneLocal: '01030058104',
    phoneIntl: '+201030058104',
    whatsappNumber: '201030058104',
    isWhatsAppBusiness: true,
    headquarters: 'المقطم، القاهرة',
    workingHours: 'متاح 24/7 — بدون إجازات — أفضل موعد للبدء 8 صباحًا',
    preferredStartTime: '8:00 صباحًا',
    logoConcept: 'C — أبراج العاصمة وقوس الانتقال',
    theme: 'Hybrid Executive — الهجين الفخم',

    colors: {
      obsidian: '#14161A',
      elevated: '#1E2128',
      ivory: '#F9F9F7',
      gold: '#C89B3C',
      goldLight: '#E5C675',
      goldDeep: '#A17A26',
      whatsapp: '#25D366'
    },

    districts: [
      { id: 'mokattam', name: 'المقطم', group: 'central', isHQ: true },
      { id: 'tagamoa-5', name: 'التجمع الخامس', group: 'new-cairo' },
      { id: 'tagamoa-1', name: 'التجمع الأول', group: 'new-cairo' },
      { id: 'madinaty', name: 'مدينتي', group: 'new-cairo' },
      { id: 'rehab', name: 'الرحاب', group: 'new-cairo' },
      { id: 'shorouk', name: 'الشروق', group: 'new-cairo' },
      { id: 'new-capital', name: 'العاصمة الإدارية', group: 'new-cairo' },
      { id: 'maadi', name: 'المعادي', group: 'central' },
      { id: 'zahraa-maadi', name: 'زهراء المعادي', group: 'central' },
      { id: 'nasr-city', name: 'مدينة نصر', group: 'central' },
      { id: 'helwan', name: 'حلوان', group: 'central' },
      { id: 'october', name: '6 أكتوبر', group: 'west' },
      { id: 'sheikh-zayed', name: 'الشيخ زايد', group: 'west' }
    ],

    governorates: [
      { id: 'alexandria', name: 'الإسكندرية' },
      { id: 'suez', name: 'السويس' },
      { id: 'ismailia', name: 'الإسماعيلية' },
      { id: 'mansoura', name: 'المنصورة' },
      { id: 'damietta', name: 'دمياط' },
      { id: 'coasts', name: 'السواحل' }
    ],

    services: [
      { id: 'apartments-villas', name: 'نقل الشقق والفيلات', slug: 'apartments-villas' },
      { id: 'winch', name: 'ونش رفع الأثاث الهيدروليكي', slug: 'furniture-winch' },
      { id: 'carpentry', name: 'فك وتركيب الأثاث (نجارين)', slug: 'dismantling-assembly' },
      { id: 'packing', name: 'التغليف الشامل للأثاث', slug: 'packing' },
      { id: 'appliances-ac', name: 'فك وتركيب الأجهزة والتكييفات', slug: 'appliances-ac' },
      { id: 'offices', name: 'نقل المكاتب والشركات', slug: 'offices-companies' },
      { id: 'storage', name: 'تخزين الأثاث الآمن', slug: 'furniture-storage' },
      { id: 'heavy-items', name: 'نقل القطع الثقيلة والحساسة', slug: 'heavy-fragile-items' }
    ],

    /**
     * Builds a clean WhatsApp click-to-chat URL with prefilled Arabic message.
     * @param {string} message
     * @returns {string}
     */
    buildWhatsAppUrl: function (message) {
      const defaultMsg =
        'السلام عليكم شركة العاصمة لنقل الأثاث، محتاج استفسار عن نقل عفش.';
      const text = encodeURIComponent(message || defaultMsg);
      return 'https://wa.me/' + this.whatsappNumber + '?text=' + text;
    },

    /**
     * Builds a direct tel: URL.
     * @returns {string}
     */
    buildCallUrl: function () {
      return 'tel:' + this.phoneIntl;
    }
  };

  global.ALASEMA_CONFIG = ALASEMA_CONFIG;
})(window);
