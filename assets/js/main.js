/* ==========================================================================
   شركة العاصمة لنقل الأثاث — Core UI & Conversion Interactions
   ========================================================================== */

(function () {
  'use strict';

  /**
   * Analytics stub ready for GA4 / Google Ads / Meta Pixel integration.
   */
  function trackEvent(eventName, payload) {
    const data = Object.assign(
      {
        event: eventName,
        page: window.location.pathname,
        timestamp: new Date().toISOString()
      },
      payload || {}
    );

    if (Array.isArray(window.dataLayer)) {
      window.dataLayer.push(data);
    }

    if (typeof window.gtag === 'function') {
      window.gtag('event', eventName, payload || {});
    }
  }

  window.alasemaTrack = trackEvent;

  /**
   * Hydrates [data-wa-message] and [data-call-link] elements from config.
   */
  function hydrateContactLinks() {
    const cfg = window.ALASEMA_CONFIG;
    if (!cfg) return;

    document.querySelectorAll('[data-wa-message]').forEach(function (el) {
      const msg = el.getAttribute('data-wa-message');
      el.setAttribute('href', cfg.buildWhatsAppUrl(msg));
      el.setAttribute('target', '_blank');
      el.setAttribute('rel', 'noopener noreferrer');

      el.addEventListener('click', function () {
        trackEvent('whatsapp_click', {
          label: el.getAttribute('data-track-label') || 'whatsapp_cta'
        });
      });
    });

    document.querySelectorAll('[data-call-link]').forEach(function (el) {
      el.setAttribute('href', cfg.buildCallUrl());
      el.addEventListener('click', function () {
        trackEvent('phone_call_click', {
          label: el.getAttribute('data-track-label') || 'call_cta'
        });
      });
    });
  }

  /**
   * Sticky header elevation on scroll.
   */
  function initStickyHeader() {
    const header = document.querySelector('.site-header');
    if (!header) return;

    const onScroll = function () {
      if (window.scrollY > 12) {
        header.classList.add('is-scrolled');
      } else {
        header.classList.remove('is-scrolled');
      }
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /**
   * Accessible mobile navigation drawer toggle.
   */
  function initMobileDrawer() {
    const drawer = document.querySelector('.mobile-drawer');
    const openBtn = document.querySelector('[data-drawer-open]');
    const closeEls = document.querySelectorAll('[data-drawer-close]');

    if (!drawer || !openBtn) return;

    function openDrawer() {
      drawer.classList.add('is-open');
      drawer.setAttribute('aria-hidden', 'false');
      openBtn.setAttribute('aria-expanded', 'true');
      document.body.classList.add('drawer-open');
    }

    function closeDrawer() {
      drawer.classList.remove('is-open');
      drawer.setAttribute('aria-hidden', 'true');
      openBtn.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('drawer-open');
    }

    openBtn.addEventListener('click', openDrawer);
    closeEls.forEach(function (el) {
      el.addEventListener('click', closeDrawer);
    });

    drawer.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeDrawer);
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && drawer.classList.contains('is-open')) {
        closeDrawer();
      }
    });
  }

  /**
   * FAQ Accordion interaction.
   */
  function initAccordions() {
    document.querySelectorAll('.accordion-item').forEach(function (item) {
      const trigger = item.querySelector('.accordion-trigger');
      if (!trigger) return;

      trigger.addEventListener('click', function () {
        const isOpen = item.classList.contains('is-open');
        const parent = item.closest('.accordion');

        if (parent && parent.getAttribute('data-single') === 'true') {
          parent.querySelectorAll('.accordion-item.is-open').forEach(function (other) {
            if (other !== item) {
              other.classList.remove('is-open');
              const otherTrigger = other.querySelector('.accordion-trigger');
              if (otherTrigger) otherTrigger.setAttribute('aria-expanded', 'false');
            }
          });
        }

        item.classList.toggle('is-open', !isOpen);
        trigger.setAttribute('aria-expanded', String(!isOpen));
      });
    });
  }

  /**
   * Segmented button group active-state toggle (for previews & tabs).
   */
  function initSegmentGroups() {
    document.querySelectorAll('.segment-group').forEach(function (group) {
      const buttons = group.querySelectorAll('.segment-group__btn');
      buttons.forEach(function (btn) {
        btn.addEventListener('click', function () {
          buttons.forEach(function (b) {
            b.classList.remove('is-active');
            b.setAttribute('aria-pressed', 'false');
          });
          btn.classList.add('is-active');
          btn.setAttribute('aria-pressed', 'true');
        });
      });
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    hydrateContactLinks();
    initStickyHeader();
    initMobileDrawer();
    initAccordions();
    initSegmentGroups();
  });
})();
