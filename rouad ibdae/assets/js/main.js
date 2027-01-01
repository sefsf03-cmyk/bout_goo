/*!
 * Rouad Ibdae — main.js
 * Lenis + GSAP/ScrollTrigger + View Transitions + Dark Mode + Reduced Motion
 */
(() => {
  'use strict';

  /* ============================== Helpers ============================== */
  const root = document.documentElement;
  const mqReduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  const mqDark = window.matchMedia('(prefers-color-scheme: dark)');

  const prefersReduced = () => mqReduce.matches;
  const hasGSAP = () => typeof window.gsap !== 'undefined';
  const hasScrollTrigger = () => typeof window.ScrollTrigger !== 'undefined';
  const hasLenis = () => typeof window.Lenis !== 'undefined';

  let lenis = null;
  let activeTweens = [];
  let activeObservers = [];
  let pageCleanups = [];
  let lenisScrollHandler = null;

  const THEME_KEY = 'ri-theme';

  /* ============================== Theme ============================== */
  function getStoredTheme() {
    try {
      return localStorage.getItem(THEME_KEY);
    } catch (_) {
      return null;
    }
  }

  function setStoredTheme(theme) {
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch (_) {}
  }

  function systemTheme() {
    return mqDark.matches ? 'dark' : 'light';
  }

  function applyTheme(theme) {
    const isDark = theme === 'dark';
    root.classList.toggle('dark', isDark);
    root.setAttribute('data-theme', theme);
    root.style.colorScheme = theme;

    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      btn.setAttribute('aria-pressed', String(isDark));
      btn.setAttribute('aria-label', isDark ? 'التبديل إلى الوضع النهاري' : 'التبديل إلى الوضع الليلي');

      const sun = btn.querySelector('.icon-sun');
      const moon = btn.querySelector('.icon-moon');
      if (sun) sun.hidden = isDark;
      if (moon) moon.hidden = !isDark;
    });

    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', isDark ? '#0b0f19' : '#ffffff');

    if (hasScrollTrigger()) window.ScrollTrigger.refresh();
  }

  function initThemeOnce() {
    applyTheme(getStoredTheme() || systemTheme());

    document.addEventListener('click', (e) => {
      const target = e.target instanceof Element ? e.target : null;
      const btn = target ? target.closest('[data-theme-toggle]') : null;
      if (!btn) return;
      e.preventDefault();
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      setStoredTheme(next);
    });

    const onSystemChange = (e) => {
      if (!getStoredTheme()) applyTheme(e.matches ? 'dark' : 'light');
    };

    if (mqDark.addEventListener) mqDark.addEventListener('change', onSystemChange);
    else if (mqDark.addListener) mqDark.addListener(onSystemChange);

    mqReduce.addEventListener?.('change', () => {
      if (prefersReduced() && lenis) lenis.destroy(), (lenis = null);
      initPage();
    });
  }

  /* ============================== Lenis ============================== */
  function initLenisOnce() {
    if (prefersReduced() || !hasLenis() || lenis) return;

    lenis = new window.Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: 'vertical',
      gestureOrientation: 'vertical',
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.6,
      infinite: false,
    });

    lenisScrollHandler = () => {
      if (hasScrollTrigger()) window.ScrollTrigger.update();
    };
    lenis.on('scroll', lenisScrollHandler);

    if (hasGSAP() && hasScrollTrigger()) {
      window.gsap.registerPlugin(window.ScrollTrigger);
      window.gsap.ticker.add((time) => lenis.raf(time * 1000));
      window.gsap.ticker.lagSmoothing(0);
    } else {
      const raf = (time) => {
        if (lenis) lenis.raf(time);
        requestAnimationFrame(raf);
      };
      requestAnimationFrame(raf);
    }

    // Scroll to top on reload/history restoration
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  }

  function scrollToElement(hash) {
    let el = null;
    try {
      el = document.querySelector(hash);
    } catch (_) {
      return;
    }
    if (!el) return;

    const header = document.querySelector('[data-header]');
    const offset = header ? header.offsetHeight + 12 : 0;
    const y = el.getBoundingClientRect().top + window.pageYOffset - offset;

    if (lenis) {
      lenis.scrollTo(y, { duration: 1.1 });
    } else {
      window.scrollTo({ top: y, behavior: prefersReduced() ? 'auto' : 'smooth' });
    }
  }

  /* ============================== Reveal ============================== */
  function initReveal() {
    if (!hasGSAP() || !hasScrollTrigger()) {
      const els = document.querySelectorAll('[data-reveal], [data-reveal-stagger] > *');
      if (!els.length) return;
      if (prefersReduced()) {
        els.forEach((el) => el.classList.add('is-revealed'));
        return;
      }
      const io = new IntersectionObserver(
        (entries, obs) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-revealed');
              obs.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.12, rootMargin: '0px 0px -8% 0px' }
      );
      els.forEach((el) => io.observe(el));
      activeObservers.push(io);
      return;
    }

    window.gsap.registerPlugin(window.ScrollTrigger);

    const fromFor = (type, distance) => {
      switch (type) {
        case 'up':
          return { y: distance };
        case 'down':
          return { y: -distance };
        case 'left':
          return { x: distance };
        case 'right':
          return { x: -distance };
        case 'scale':
          return { scale: 0.94 };
        case 'fade':
        default:
          return {};
      }
    };

    // Single elements
    document.querySelectorAll('[data-reveal]').forEach((el) => {
      if (prefersReduced()) {
        el.classList.add('is-revealed');
        return;
      }
      const type = (el.dataset.reveal || 'up').toLowerCase();
      const distance = parseFloat(el.dataset.revealDistance || '40');
      const duration = parseFloat(el.dataset.revealDuration || '0.9');
      const delay = parseFloat(el.dataset.revealDelay || '0');

      const tween = window.gsap.from(el, {
        ...fromFor(type, distance),
        opacity: 0,
        duration,
        delay,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: el,
          start: el.dataset.revealStart || 'top 88%',
          once: true,
        },
      });
      activeTweens.push(tween);
    });

    // Staggered containers
    document.querySelectorAll('[data-reveal-stagger]').forEach((container) => {
      const children = Array.from(container.children);
      if (!children.length) return;

      if (prefersReduced()) {
        children.forEach((c) => c.classList.add('is-revealed'));
        return;
      }

      const stagger = parseFloat(container.dataset.revealStagger || '0.09');
      const distance = parseFloat(container.dataset.revealDistance || '36');
      const duration = parseFloat(container.dataset.revealDuration || '0.85');
      const type = (container.dataset.revealType || 'up').toLowerCase();

      const tween = window.gsap.from(children, {
        ...fromFor(type, distance),
        opacity: 0,
        duration,
        stagger,
        ease: 'power3.out',
        clearProps: 'transform,opacity',
        scrollTrigger: {
          trigger: container,
          start: container.dataset.revealStart || 'top 86%',
          once: true,
        },
      });
      activeTweens.push(tween);
    });
  }

  /* ============================== Counters ============================== */
  function formatNumber(value, decimals, useSeparator) {
    const fixed = Number(value).toFixed(decimals);
    const parts = fixed.split('.');
    let intPart = parts[0];
    const decPart = parts[1];

    if (useSeparator) {
      intPart = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    }
    return decPart ? intPart + '.' + decPart : intPart;
  }

  function runCounter(el) {
    if (el.dataset.counted === '1') return;
    el.dataset.counted = '1';

    const rawSource =
      el.dataset.counter !== undefined && el.dataset.counter !== ''
        ? el.dataset.counter
        : el.textContent;

    const clean = String(rawSource).replace(/[^\d.\-]/g, '');
    const target = parseFloat(clean);

    if (isNaN(target)) return;

    const duration = parseFloat(el.dataset.duration || '1.8');
    const decimals = parseInt(el.dataset.decimals || '0', 10) || 0;
    const prefix = el.dataset.prefix || '';
    const suffix = el.dataset.suffix || '';
    const useSeparator = el.dataset.separator !== 'false';

    const render = (v) => {
      el.textContent = prefix + formatNumber(v, decimals, useSeparator) + suffix;
    };

    if (prefersReduced()) {
      render(target);
      return;
    }

    if (hasGSAP()) {
      const obj = { v: 0 };
      const tween = window.gsap.to(obj, {
        v: target,
        duration,
        ease: 'power2.out',
        onUpdate: () => render(obj.v),
        onComplete: () => render(target),
      });
      activeTweens.push(tween);
    } else {
      const start = performance.now();
      const step = (now) => {
        const p = Math.min(1, (now - start) / (duration * 1000));
        const eased = 1 - Math.pow(1 - p, 3);
        render(target * eased);
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }
  }

  function initCounters() {
    const els = document.querySelectorAll('[data-counter]');
    if (!els.length) return;

    const io = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            runCounter(entry.target);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.4 }
    );

    els.forEach((el) => io.observe(el));
    activeObservers.push(io);
  }

  /* ============================== Header ============================== */
  function initHeader() {
    const header = document.querySelector('[data-header]');
    if (!header) return;

    let ticking = false;
    const update = () => {
      header.classList.toggle('is-scrolled', window.scrollY > 24);
      ticking = false;
    };

    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(update);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    pageCleanups.push(() => window.removeEventListener('scroll', onScroll));
    update();
  }

  /* ============================== Page Init ============================== */
  function teardownPage() {
    activeTweens.forEach((t) => {
      try {
        t && t.kill && t.kill();
      } catch (_) {}
    });
    activeTweens = [];

    activeObservers.forEach((o) => {
      try {
        o.disconnect();
      } catch (_) {}
    });
    activeObservers = [];

    pageCleanups.forEach((fn) => {
      try {
        fn();
      } catch (_) {}
    });
    pageCleanups = [];

    if (hasScrollTrigger()) {
      try {
        window.ScrollTrigger.getAll().forEach((st) => st.kill());
      } catch (_) {}
    }
  }

  function initPage() {
    teardownPage();

    if (hasGSAP() && hasScrollTrigger()) {
      window.gsap.registerPlugin(window.ScrollTrigger);
    }

    initHeader();
    initReveal();
    initCounters();

    if (lenis) lenis.resize();

    if (hasScrollTrigger()) {
      requestAnimationFrame(() => window.ScrollTrigger.refresh());
    }
  }

  /* ============================== View Transitions ============================== */
  async function swapContent(html, url, pushState) {
    const doc = new DOMParser().parseFromString(html, 'text/html');
    if (!doc.body) throw new Error('Invalid document');

    document.title = doc.title || document.title;

    // Sync <html> lang/dir if changed
    if (doc.documentElement.lang) root.setAttribute('lang', doc.documentElement.lang);
    if (doc.documentElement.dir) root.setAttribute('dir', doc.documentElement.dir);

    // Preserve theme classes on <html>
    applyTheme(root.getAttribute('data-theme') || systemTheme());

    // Sync meta description
    const newDesc = doc.querySelector('meta[name="description"]');
    const curDesc = document.querySelector('meta[name="description"]');
    if (newDesc && curDesc) curDesc.setAttribute('content', newDesc.getAttribute('content') || '');

    // Swap body
    document.body.replaceWith(document.adoptNode(doc.body));

    if (pushState) history.pushState({ url }, '', url);

    window.scrollTo(0, 0);
    if (lenis) lenis.scrollTo(0, { immediate: true });

    initPage();

    window.dispatchEvent(new CustomEvent('page:loaded', { detail: { url } }));
  }

  async function navigate(url, pushState = true) {
    try {
      const res = await fetch(url, {
        headers: { 'X-Requested-With': 'fetch' },
        credentials: 'same-origin',
      });

      if (!res.ok) throw new Error('HTTP ' + res.status);

      const html = await res.text();

      if (document.startViewTransition && !prefersReduced()) {
        let done;
        const transition = document.startViewTransition(async () => {
          await swapContent(html, url, pushState);
        });
        if (transition && transition.finished) {
          done = transition.finished.catch(() => {});
          await done;
        }
      } else {
        await swapContent(html, url, pushState);
      }
    } catch (err) {
      window.location.href = url;
    }
  }

  function initViewTransitionsOnce() {
    // Cross-document View Transitions fallback (MPA)
    if (document.startViewTransition) {
      window.addEventListener('pageswap', (e) => {
        if (e.viewTransition && prefersReduced() && e.preventDefault) {
          /* keep native navigation */
        }
      });
    }

    document.addEventListener('click', (e) => {
      const target = e.target instanceof Element ? e.target : null;
      const link = target ? target.closest('a[href]') : null;
      if (!link) return;

      if (e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      if (link.hasAttribute('download')) return;
      if (link.target && link.target !== '_self') return;
      if (link.dataset.noTransition !== undefined) return;

      const href = link.getAttribute('href');
      if (!href) return;
      if (/^(mailto:|tel:|javascript:|data:)/i.test(href)) return;

      // Same-page anchors
      if (href.startsWith('#')) {
        e.preventDefault();
        scrollToElement(href);
        history.replaceState(null, '', href);
        return;
      }

      const url = new URL(link.href, location.href);

      if (url.origin !== location.origin) return;
      if (!/^https?:$/.test(url.protocol)) return;

      // Same page (only hash differs)
      if (url.pathname === location.pathname && url.search === location.search) {
        if (url.hash) {
          e.preventDefault();
          scrollToElement(url.hash);
          history.pushState(null, '', url.href);
        }
        return;
      }

      // Fall back to normal navigation
      if (!document.startViewTransition || prefersReduced()) return;

      e.preventDefault();
      navigate(url.href, true);
    });

    window.addEventListener('popstate', () => {
      if (!document.startViewTransition) return;
      navigate(location.href, false);
    });
  }

  /* ============================== Boot ============================== */
  function boot() {
    initThemeOnce();
    initLenisOnce();
    initViewTransitionsOnce();
    initPage();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot, { once: true });
  } else {
    boot();
  }
})();