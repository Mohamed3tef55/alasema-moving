/* ==========================================================================
   شركة العاصمة لنقل الأثاث — Signature Motion & Interactive Enhancements
   1. Architectural Curtain Reveals (IntersectionObserver)
   2. Tabular Metric Counters (once on viewport entry)
   3. Pointer-Tracked Antique Brass Sheen (.sheen-card)
   4. Interactive Floor & Winch Advisor (#floor-advisor)
   5. Scroll-Linked Hydraulic Lift Elevation Rail (#lift-timeline)
   6. Pausable Editorial Real-Work Filmstrip (.filmstrip-wrap)
   ========================================================================== */

(function () {
  'use strict';

  function prefersReduced() {
    return (
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  /* 1. Architectural Curtain Reveals */
  function initCurtainReveals() {
    const items = document.querySelectorAll('.curtain-media');
    if (!items.length) return;

    if (prefersReduced() || !('IntersectionObserver' in window)) {
      items.forEach(function (el) {
        el.classList.add('is-visible');
      });
      return;
    }

    const observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '150px 0px', threshold: 0.01 }
    );

    items.forEach(function (el) {
      observer.observe(el);
    });
  }

  /* 2. Tabular Metric Counters (smooth 0 → target with comma formatting) */
  function initMetricCounters() {
    const counters = document.querySelectorAll('[data-count-target]');
    const banners = document.querySelectorAll('.stats-banner');
    if (!counters.length) return;

    const isMobileViewport =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(max-width: 767px)').matches;

    if (prefersReduced() || isMobileViewport || !('IntersectionObserver' in window)) {
      banners.forEach(function (b) {
        b.classList.add('is-inview');
      });
      return;
    }

    const groups = new Map();
    counters.forEach(function (el) {
      const container = el.closest('section') || el.parentElement;
      if (!container) return;
      if (!groups.has(container)) groups.set(container, []);
      groups.get(container).push(el);
    });

    function animateCounter(el, idx) {
      const target = parseInt(el.getAttribute('data-count-target'), 10);
      if (isNaN(target)) return;
      const prefix = el.getAttribute('data-count-prefix') || '';
      const suffix = el.getAttribute('data-count-suffix') || '';
      const useComma = el.getAttribute('data-count-format') === 'comma';
      const duration = 650;
      const delay = idx * 60;
      const itemWrap = el.closest('.stats-banner__item');

      function formatVal(v) {
        return prefix + (useComma ? v.toLocaleString('en-US') : String(v)) + suffix;
      }

      el.textContent = formatVal(0);

      window.setTimeout(function () {
        const start = performance.now();

        function step(now) {
          const progress = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - progress, 4);
          const val = progress >= 1 ? target : Math.round(eased * target);
          el.textContent = formatVal(val);
          if (progress < 1) {
            requestAnimationFrame(step);
          } else if (itemWrap) {
            itemWrap.classList.add('is-counted');
          }
        }

        requestAnimationFrame(step);
      }, delay);
    }

    groups.forEach(function (groupEls, container) {
      const observer = new IntersectionObserver(
        function (entries) {
          if (!entries[0].isIntersecting) return;
          observer.disconnect();
          container.classList.add('is-inview');
          groupEls.forEach(function (el, idx) {
            animateCounter(el, idx);
          });
        },
        { rootMargin: '100px 0px', threshold: 0.1 }
      );
      observer.observe(container);
    });
  }

  /* 3. Pointer-Tracked Antique Brass Sheen (mouse only) */
  function initBrassSheen() {
    if (prefersReduced()) return;

    document.querySelectorAll('.sheen-card').forEach(function (card) {
      card.addEventListener(
        'pointermove',
        function (e) {
          if (e.pointerType !== 'mouse') return;
          const rect = card.getBoundingClientRect();
          card.style.setProperty('--mx', Math.round(e.clientX - rect.left) + 'px');
          card.style.setProperty('--my', Math.round(e.clientY - rect.top) + 'px');
        },
        { passive: true }
      );
    });
  }

  /* 4. Interactive Floor & Winch Advisor */
  function initFloorAdvisor() {
    const tabsWrap = document.querySelector('.advisor-tabs');
    const panel = document.getElementById('advisor-stage');
    if (!tabsWrap || !panel) return;

    const slider = tabsWrap.querySelector('.advisor-tabs__slider');
    const tabs = Array.from(tabsWrap.querySelectorAll('.advisor-tab'));
    const titleEl = document.getElementById('advisor-title');
    const descEl = document.getElementById('advisor-desc');
    const factsEl = document.getElementById('advisor-facts');
    const imgEl = document.getElementById('advisor-img');
    const ctaEl = document.getElementById('advisor-cta');

    const DATA = {
      low: {
        title: 'سيارة صندوق مغلقة + فريق نقل منظم',
        desc: 'في الأدوار المنخفضة غالبًا مش هتحتاج ونش إلا لو السلم أو المدخل ضيق أو في قطع أثاث كبيرة. ابعتلنا فيديو قصير على واتساب لتأكيد السعر النهائي فورًا.',
        facts: ['بدون معاينة في الأغلب', 'سيارة صندوق مغلقة', 'تسليم في نفس اليوم'],
        img: 'assets/images/optimized/fleet-convoy-winch-truck.webp',
        alt: 'سيارة نقل أثاث مغلقة وونش هيدروليكي جاهزان للنقل',
        msg: 'السلام عليكم شركة العاصمة، نقلي في دور أرضي إلى ثالث ومحتاج تسعير لنقل أثاث.'
      },
      mid: {
        title: 'سيارة مغلقة + ونش رفع هيدروليكي (حسب المدخل)',
        desc: 'من الرابع للسابع يُفضل الونش الهيدروليكي لحماية القطع الكبيرة ومدخل العمارة والأسانسير من أي احتكاك. صوّر الشارع والبلكونة وابعتلنا على واتساب وهنأكدلك الأنسب.',
        facts: ['ونش هيدروليك متاح', 'توفير وقت ومجهود', 'تنسيق تصريح الكمبوند'],
        img: 'assets/images/optimized/winch-compound-villa.webp',
        alt: 'ونش رفع أثاث أمام فيلا داخل كمبوند سكني',
        msg: 'السلام عليكم شركة العاصمة، نقلي في دور رابع إلى سابع وعايز أعرف لو محتاج ونش رفع.'
      },
      high: {
        title: 'ونش رفع هيدروليكي للأدوار المرتفعة + سيارة مغلقة',
        desc: 'الأبراج والأدوار المرتفعة بتحتاج ونش هيدروليكي مخصص يوصل مباشرة للبلكونة أو الشباك بأعلى أمان وسرعة في وضح النهار.',
        facts: ['تغطية الأبراج العالية', 'طبلية رفع واسعة', 'مشغّل ونش خبير'],
        img: 'assets/images/optimized/winch-tall-tower-lift.webp',
        alt: 'ونش رفع أثاث هيدروليكي أمام برج سكني مرتفع',
        msg: 'السلام عليكم شركة العاصمة، نقلي في دور ثامن فأعلى ومحتاج ونش رفع أثاث وسيارة مغلقة.'
      },
      office: {
        title: 'خطة نقل شركات ومقرات إدارية بدون تعطيل العمل',
        desc: 'متاح النقل يوم الجمعة أو بعد مواعيد الدوام، مع أوناش للمباني ذات الواجهات الزجاجية وإمكانية معاينة المقرات والشركات الكبيرة.',
        facts: ['متاح الجمعة والمساء', 'معاينة للشركات الكبيرة', 'واجهات زجاجية وأبراج إدارية'],
        img: 'assets/images/editorial/service-office-moving.webp',
        alt: 'نقل أثاث مكاتب وشركات داخل مبنى إداري بالقاهرة',
        msg: 'السلام عليكم شركة العاصمة، محتاج أنقل أثاث مكتب أو شركة وعايز أنسّق الموعد والتسعير.'
      }
    };

    function buildWa(msg) {
      if (window.ALASEMA_CONFIG && typeof window.ALASEMA_CONFIG.buildWhatsAppUrl === 'function') {
        return window.ALASEMA_CONFIG.buildWhatsAppUrl(msg);
      }
      return 'https://wa.me/201030058104?text=' + encodeURIComponent(msg);
    }

    function selectTab(btn, idx) {
      const key = btn.getAttribute('data-floor');
      const info = DATA[key];
      if (!info) return;

      tabs.forEach(function (t) {
        t.setAttribute('aria-selected', 'false');
      });
      btn.setAttribute('aria-selected', 'true');

      if (slider) {
        slider.style.transform = 'translateX(' + (-idx * 100) + '%)';
      }

      const applyContent = function () {
        if (titleEl) titleEl.textContent = info.title;
        if (descEl) descEl.textContent = info.desc;
        if (factsEl) {
          factsEl.innerHTML = info.facts
            .map(function (f) {
              return '<span class="advisor-fact">' + f + '</span>';
            })
            .join('');
        }
        if (imgEl) {
          imgEl.src = info.img;
          imgEl.alt = info.alt;
        }
        if (ctaEl) {
          ctaEl.setAttribute('data-wa-message', info.msg);
          ctaEl.setAttribute('href', buildWa(info.msg));
        }
        panel.classList.remove('is-switching');
      };

      if (prefersReduced()) {
        applyContent();
        return;
      }

      panel.classList.add('is-switching');
      window.setTimeout(applyContent, 150);

      if (typeof window.alasemaTrack === 'function') {
        window.alasemaTrack('floor_advisor_select', { floor: key });
      }
    }

    tabs.forEach(function (btn, idx) {
      btn.addEventListener('click', function () {
        selectTab(btn, idx);
      });
    });
  }

  /* 5. Scroll-Linked Hydraulic Lift Elevation Rail */
  function initHydraulicLift() {
    const zone = document.getElementById('lift-timeline');
    const fill = document.getElementById('lift-fill');
    const platform = document.getElementById('lift-platform');
    if (!zone || !fill || !platform) return;

    const steps = Array.from(zone.querySelectorAll('.lift-step'));
    let ticking = false;

    function update() {
      ticking = false;
      const rect = zone.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const total = rect.height + vh * 0.22;
      let progress = (vh * 0.72 - rect.top) / total;
      progress = Math.max(0.06, Math.min(1, progress));

      if (prefersReduced()) {
        progress = 1;
      }

      fill.style.setProperty('--lift-p', progress.toFixed(3));
      const travel = Math.max(0, zone.offsetHeight - 60);
      platform.style.setProperty('--lift-y', Math.round(progress * travel) + 'px');

      const activeIdx = Math.min(steps.length - 1, Math.floor(progress * steps.length));
      steps.forEach(function (step, idx) {
        step.classList.toggle('is-active', idx <= activeIdx);
      });
    }

    window.addEventListener(
      'scroll',
      function () {
        if (!ticking) {
          ticking = true;
          requestAnimationFrame(update);
        }
      },
      { passive: true }
    );
    window.addEventListener('resize', update, { passive: true });
    update();
  }

  /* 6. Pausable Editorial Real-Work Filmstrip */
  function initFilmstrip() {
    const viewport = document.getElementById('filmstrip-viewport');
    const toggleBtn = document.getElementById('filmstrip-toggle');
    if (!viewport || !toggleBtn) return;

    const labelEl = toggleBtn.querySelector('[data-label]');
    const setLabel = function (paused) {
      if (labelEl) {
        labelEl.textContent = paused ? 'تشغيل الشريط' : 'إيقاف الشريط';
      } else {
        toggleBtn.textContent = paused ? 'تشغيل الشريط' : 'إيقاف الشريط';
      }
      toggleBtn.setAttribute('aria-pressed', String(paused));
    };

    toggleBtn.addEventListener('click', function () {
      const paused = viewport.classList.toggle('is-paused');
      setLabel(paused);
    });

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        function (entries) {
          viewport.classList.toggle('is-offscreen', !entries[0].isIntersecting);
        },
        { threshold: 0.05 }
      );
      observer.observe(viewport);
    }

    document.addEventListener('visibilitychange', function () {
      viewport.classList.toggle('is-offscreen', document.hidden);
    });
  }

  /* 7. Seamless Infinite Customer Reviews Marquee */
  function initReviewsMarquee() {
    const marquee = document.getElementById('reviews-marquee');
    if (!marquee) return;

    const track = marquee.querySelector('.reviews-marquee__track');
    const group = marquee.querySelector('.reviews-marquee__group');
    const toggleBtn = document.getElementById('reviews-toggle');

    if (track && group && !prefersReduced() && !track.querySelector('[aria-hidden="true"]')) {
      const clone = group.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      track.appendChild(clone);
    }

    if (toggleBtn) {
      const labelEl = toggleBtn.querySelector('[data-label]');
      const setLabel = function (paused) {
        const text = paused ? 'تشغيل الحركة' : 'إيقاف الحركة';
        if (labelEl) {
          labelEl.textContent = text;
        } else {
          toggleBtn.textContent = text;
        }
        toggleBtn.setAttribute('aria-pressed', String(paused));
        toggleBtn.setAttribute('aria-label', paused ? 'تشغيل حركة آراء العملاء' : 'إيقاف حركة آراء العملاء');
      };

      toggleBtn.addEventListener('click', function () {
        const paused = marquee.classList.toggle('is-paused');
        setLabel(paused);
      });
    }

    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(
        function (entries) {
          marquee.classList.toggle('is-offscreen', !entries[0].isIntersecting);
        },
        { threshold: 0.02 }
      );
      observer.observe(marquee);
    }

    document.addEventListener('visibilitychange', function () {
      marquee.classList.toggle('is-offscreen', document.hidden);
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initCurtainReveals();
    initMetricCounters();
    initBrassSheen();
    initFloorAdvisor();
    initHydraulicLift();
    initFilmstrip();
    initReviewsMarquee();
  });
})();
