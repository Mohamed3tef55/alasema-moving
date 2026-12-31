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
   * Lazy-loads GA4 (gtag.js) only when a real Measurement ID is configured,
   * deferred to idle time so LCP/INP stay completely unaffected.
   */
  function initAnalytics() {
    const cfg = window.ALASEMA_CONFIG;
    if (!cfg || !cfg.ga4MeasurementId || !/^G-[A-Z0-9]+$/i.test(cfg.ga4MeasurementId)) {
      return;
    }
    if (typeof window.gtag === 'function') {
      return;
    }

    const measurementId = cfg.ga4MeasurementId;
    window.dataLayer = window.dataLayer || [];
    window.gtag = function () {
      window.dataLayer.push(arguments);
    };

    const loadScript = function () {
      const s = document.createElement('script');
      s.async = true;
      s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(measurementId);
      document.head.appendChild(s);
      window.gtag('js', new Date());
      window.gtag('config', measurementId);
    };

    if (typeof window.requestIdleCallback === 'function') {
      window.requestIdleCallback(loadScript, { timeout: 2500 });
    } else {
      window.setTimeout(loadScript, 1500);
    }
  }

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

    const panel = drawer.querySelector('.mobile-drawer__panel');
    const closeBtn = drawer.querySelector('.mobile-drawer__close');
    let lastFocused = null;

    function getFocusable() {
      if (!panel) return [];
      return Array.from(
        panel.querySelectorAll('a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])')
      ).filter(function (el) {
        return el.offsetParent !== null;
      });
    }

    function openDrawer() {
      lastFocused = document.activeElement;
      drawer.classList.add('is-open');
      drawer.setAttribute('aria-hidden', 'false');
      openBtn.setAttribute('aria-expanded', 'true');
      document.body.classList.add('drawer-open');
      window.setTimeout(function () {
        if (closeBtn) closeBtn.focus();
      }, 40);
    }

    function closeDrawer(restoreFocus) {
      if (!drawer.classList.contains('is-open')) return;
      drawer.classList.remove('is-open');
      drawer.setAttribute('aria-hidden', 'true');
      openBtn.setAttribute('aria-expanded', 'false');
      document.body.classList.remove('drawer-open');
      if (restoreFocus !== false) {
        const target = lastFocused && typeof lastFocused.focus === 'function' ? lastFocused : openBtn;
        target.focus();
      }
    }

    openBtn.addEventListener('click', openDrawer);
    closeEls.forEach(function (el) {
      el.addEventListener('click', function () {
        closeDrawer(true);
      });
    });

    drawer.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        closeDrawer(false);
      });
    });

    document.addEventListener('keydown', function (e) {
      if (!drawer.classList.contains('is-open')) return;
      if (e.key === 'Escape') {
        e.preventDefault();
        closeDrawer(true);
        return;
      }
      if (e.key === 'Tab') {
        const focusables = getFocusable();
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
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

  /**
   * Persistent Dark / Light theme toggle injected cleanly into header actions.
   */
  function initThemeToggle() {
    const STORAGE_KEY = 'alasema-theme';
    const SUN_SVG =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<circle cx="12" cy="12" r="4"></circle>' +
      '<line x1="12" y1="2" x2="12" y2="4"></line><line x1="12" y1="20" x2="12" y2="22"></line>' +
      '<line x1="4.93" y1="4.93" x2="6.34" y2="6.34"></line><line x1="17.66" y1="17.66" x2="19.07" y2="19.07"></line>' +
      '<line x1="2" y1="12" x2="4" y2="12"></line><line x1="20" y1="12" x2="22" y2="12"></line>' +
      '<line x1="4.93" y1="19.07" x2="6.34" y2="17.66"></line><line x1="17.66" y1="6.34" x2="19.07" y2="4.93"></line></svg>';
    const MOON_SVG =
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
      '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>';

    function getCurrentTheme() {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved === 'dark' || saved === 'light') return saved;
      } catch (e) {}
      return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
    }

    function applyTheme(theme, headerBtn, drawerBtn) {
      document.documentElement.setAttribute('data-theme', theme);
      const isDark = theme === 'dark';
      const label = isDark ? 'تفعيل الوضع الفاتح' : 'تفعيل الوضع الداكن';
      const text = isDark ? 'الوضع الفاتح' : 'الوضع الداكن';
      if (headerBtn) {
        headerBtn.innerHTML = isDark ? SUN_SVG : MOON_SVG;
        headerBtn.setAttribute('aria-label', label);
        headerBtn.setAttribute('title', text);
        headerBtn.setAttribute('aria-pressed', String(isDark));
      }
      if (drawerBtn) {
        drawerBtn.innerHTML = (isDark ? SUN_SVG : MOON_SVG) + '<span>' + text + '</span>';
        drawerBtn.setAttribute('aria-label', label);
        drawerBtn.setAttribute('aria-pressed', String(isDark));
      }
    }

    const actions = document.querySelector('.header-actions');
    const drawerSlot = document.querySelector('.mobile-drawer__footer-theme');
    const initialTheme = getCurrentTheme();
    let toggleBtn = null;
    let drawerToggleBtn = null;

    function handleToggle() {
      const next = document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next, toggleBtn, drawerToggleBtn);
      try {
        localStorage.setItem(STORAGE_KEY, next);
      } catch (e) {}
      trackEvent('theme_toggle', { theme: next });
    }

    if (actions) {
      toggleBtn = document.createElement('button');
      toggleBtn.type = 'button';
      toggleBtn.className = 'theme-toggle';

      const menuToggle = actions.querySelector('.menu-toggle');
      if (menuToggle) {
        actions.insertBefore(toggleBtn, menuToggle);
      } else {
        actions.appendChild(toggleBtn);
      }

      toggleBtn.addEventListener('click', handleToggle);
    }

    if (drawerSlot) {
      drawerToggleBtn = document.createElement('button');
      drawerToggleBtn.type = 'button';
      drawerToggleBtn.className = 'mobile-drawer__theme-btn';
      drawerSlot.appendChild(drawerToggleBtn);
      drawerToggleBtn.addEventListener('click', handleToggle);
    }

    applyTheme(initialTheme, toggleBtn, drawerToggleBtn);
  }

  /**
   * Scroll-gated mobile sticky conversion bar on homepage (hidden while hero is visible).
   */
  function initScrollGatedMobileBar() {
    if (!document.body.classList.contains('home-page')) return;
    const bar = document.querySelector('.mobile-sticky-bar');
    const hero = document.querySelector('.hero');
    if (!bar || !hero) return;

    const setVisible = function (show) {
      bar.classList.toggle('is-visible', show);
    };

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        function (entries) {
          setVisible(!entries[0].isIntersecting);
        },
        { threshold: 0.08 }
      );
      observer.observe(hero);
      return;
    }

    const onScroll = function () {
      const threshold = Math.max(120, hero.offsetHeight - 80);
      setVisible(window.scrollY > threshold);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initThemeToggle();
    hydrateContactLinks();
    initStickyHeader();
    initMobileDrawer();
    initAccordions();
    initSegmentGroups();
    initScrollGatedMobileBar();
    initAnalytics();
  });
})();
