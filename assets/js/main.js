/* =========================================================
   MAIN.JS — Theme, RTL, Parallax, Scroll Reveal, Header
   Handmade Urns & Memorial Keepsakes Studio
   ========================================================= */

(() => {
  'use strict';

  /* ── Shared Component Loader ─────────────────────────── */
  async function loadComponent(selector, url) {
    const el = document.querySelector(selector);
    if (!el) return;
    try {
      const res = await fetch(url);
      if (!res.ok) return;
      el.innerHTML = await res.text();
      el.querySelector && el.dispatchEvent(new Event('component:loaded'));
    } catch (e) { console.warn('Component load failed:', url, e); }
  }

  /* ── Theme ───────────────────────────────────────────── */
  function initTheme() {
    const saved = localStorage.getItem('ems-theme') || 'light';
    applyTheme(saved, false);
  }

  function applyTheme(theme, animate = true) {
    if (animate) document.documentElement.style.transition = 'background 0.3s,color 0.3s';
    document.documentElement.classList.toggle('dark', theme === 'dark');
    localStorage.setItem('ems-theme', theme);
    updateThemeIcons(theme);
    if (animate) setTimeout(() => document.documentElement.style.transition = '', 350);
  }

  function toggleTheme() {
    const current = document.documentElement.classList.contains('dark') ? 'dark' : 'light';
    applyTheme(current === 'dark' ? 'light' : 'dark');
  }

  function updateThemeIcons(theme) {
    document.querySelectorAll('.icon-sun').forEach(i => i.style.display = theme === 'dark' ? 'none' : '');
    document.querySelectorAll('.icon-moon').forEach(i => i.style.display = theme === 'dark' ? '' : 'none');
  }

  /* ── RTL ─────────────────────────────────────────────── */
  function initDir() {
    const saved = localStorage.getItem('ems-dir') || 'ltr';
    applyDir(saved);
  }

  function applyDir(dir) {
    document.documentElement.setAttribute('dir', dir);
    localStorage.setItem('ems-dir', dir);
  }

  function toggleDir() {
    const current = document.documentElement.getAttribute('dir') || 'ltr';
    applyDir(current === 'ltr' ? 'rtl' : 'ltr');
  }

  /* ── Header Scroll ───────────────────────────────────── */
  function initHeaderScroll() {
    const header = document.getElementById('siteHeader');
    if (!header) return;
    const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 40);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ── Active Nav Link ─────────────────────────────────── */
  function highlightNav() {
    const page = location.pathname.split('/').pop() || 'index.html';
    document.querySelectorAll('.nav-link').forEach(link => {
      const href = link.getAttribute('href');
      link.classList.toggle('active', href === page);
    });
  }

  /* ── Mobile Drawer ───────────────────────────────────── */
  function initDrawer() {
    const hamburger = document.getElementById('hamburger');
    const drawer    = document.getElementById('mobileDrawer');
    const overlay   = document.getElementById('drawerOverlay');
    if (!hamburger || !drawer) return;

    function openDrawer() {
      hamburger.classList.add('open');
      drawer.classList.add('open');
      overlay && overlay.classList.add('visible');
      hamburger.setAttribute('aria-expanded', 'true');
      drawer.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    }
    function closeDrawer() {
      hamburger.classList.remove('open');
      drawer.classList.remove('open');
      overlay && overlay.classList.remove('visible');
      hamburger.setAttribute('aria-expanded', 'false');
      drawer.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    }

    hamburger.addEventListener('click', () =>
      drawer.classList.contains('open') ? closeDrawer() : openDrawer()
    );
    overlay && overlay.addEventListener('click', closeDrawer);
    document.addEventListener('keydown', e => e.key === 'Escape' && closeDrawer());
  }

  /* ── Cart Count ──────────────────────────────────────── */
  window.syncCartCount = function() {
    const cart = JSON.parse(localStorage.getItem('ems-cart') || '[]');
    const count = cart.reduce((sum, item) => sum + (item.qty || 1), 0);
    document.querySelectorAll('.cart-count').forEach(el => {
      el.textContent = count;
      el.style.display = count > 0 ? 'flex' : 'none';
    });
  };

  function initCartClick() {
    document.querySelectorAll('#cartBtn, #cartBtnM').forEach(btn => {
      btn.addEventListener('click', () => {
        window.location.href = 'checkout.html';
      });
    });
  }

  /* ── Parallax ────────────────────────────────────────── */
  function initParallax() {
    const layers = document.querySelectorAll('[data-parallax]');
    if (!layers.length) return;

    let ticking = false;
    function onScroll() {
      if (ticking) return;
      requestAnimationFrame(() => {
        const scrollY = window.scrollY;
        layers.forEach(el => {
          const speed  = parseFloat(el.dataset.parallax) || 0.3;
          const offset = scrollY * speed;
          el.style.transform = `translate3d(0, ${offset}px, 0)`;
        });
        ticking = false;
      });
      ticking = true;
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  /* ── Scroll Reveal ───────────────────────────────────── */
  function initScrollReveal() {
    const revealEls = document.querySelectorAll('.reveal');
    if (!revealEls.length) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

    revealEls.forEach(el => observer.observe(el));
  }

  /* ── Stagger Children ────────────────────────────────── */
  function initStagger() {
    document.querySelectorAll('[data-stagger]').forEach(container => {
      const children = container.children;
      Array.from(children).forEach((child, i) => {
        child.classList.add('reveal');
        child.style.transitionDelay = `${i * 80}ms`;
      });
    });
  }

  /* ── Counter Animation ───────────────────────────────── */
  function initCounters() {
    const counters = document.querySelectorAll('[data-count]');
    if (!counters.length) return;
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        const target = parseInt(el.dataset.count);
        const suffix = el.dataset.suffix || '';
        let current = 0;
        const step = Math.ceil(target / 60);
        const timer = setInterval(() => {
          current = Math.min(current + step, target);
          el.textContent = current.toLocaleString() + suffix;
          if (current >= target) clearInterval(timer);
        }, 25);
        observer.unobserve(el);
      });
    }, { threshold: 0.5 });
    counters.forEach(el => observer.observe(el));
  }

  /* ── Icon Button Events (delegated) ─────────────────── */
  function bindIconButtons() {
    // Theme buttons
    ['themeBtn', 'themeBtnM', 'authThemeBtn'].forEach(id => {
      const btn = document.getElementById(id);
      btn && btn.addEventListener('click', toggleTheme);
    });
    // RTL buttons
    ['rtlBtn', 'rtlBtnM', 'authRtlBtn'].forEach(id => {
      const btn = document.getElementById(id);
      btn && btn.addEventListener('click', toggleDir);
    });
  }

  /* ── Smooth Anchor Scroll ────────────────────────────── */
  function initAnchorScroll() {
    document.querySelectorAll('a[href^="#"]').forEach(link => {
      link.addEventListener('click', e => {
        const target = document.querySelector(link.getAttribute('href'));
        if (!target) return;
        e.preventDefault();
        const offset = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 76;
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      });
    });
  }

  /* ── Add to Cart Logic ───────────────────────────────── */
  window.addToCart = function(id, name, price, img) {
    const cart = JSON.parse(localStorage.getItem('ems-cart') || '[]');
    const existing = cart.find(i => i.id === id);
    if (existing) {
      existing.qty++;
    } else {
      cart.push({ id, name, price, img, qty: 1 });
    }
    localStorage.setItem('ems-cart', JSON.stringify(cart));
    syncCartCount();
    window.showToast(`${name} added to cart!`, 'success');
  };

  /* ── Toast Notification ──────────────────────────────── */
  window.showToast = function(msg, type = 'success') {
    let toast = document.getElementById('ems-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'ems-toast';
      toast.style.cssText = `
        position:fixed;bottom:24px;right:24px;z-index:9999;
        padding:14px 24px;border-radius:6px;font-size:0.875rem;
        font-family:var(--font-sans);font-weight:500;
        box-shadow:var(--shadow-lg);transition:all 0.3s ease;
        transform:translateY(20px);opacity:0;pointer-events:none;
      `;
      document.body.appendChild(toast);
    }
    toast.style.background = type === 'success' ? 'var(--gold)' : '#e74c3c';
    toast.style.color = '#fff';
    toast.textContent = msg;
    requestAnimationFrame(() => {
      toast.style.transform = 'translateY(0)';
      toast.style.opacity = '1';
    });
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => {
      toast.style.transform = 'translateY(20px)';
      toast.style.opacity = '0';
    }, 3000);
  };

  /* ── Component Loader ────────────────────────────────── */
  async function loadComponent(selector, url) {
    const el = document.querySelector(selector);
    if (!el) return;
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const html = await res.text();
      el.innerHTML = html;
      // Dispatch event for any page-specific inits
      el.dispatchEvent(new Event('component:loaded', { bubbles: true }));
    } catch (e) {
      console.error(`Failed to load component [${url}] into [${selector}]:`, e);
    }
  }

  /* ── Init ────────────────────────────────────────────── */
  async function init() {
    initTheme();
    initDir();

    // Load shared components
    await Promise.all([
      loadComponent('#header-placeholder', 'components/header.html'),
      loadComponent('#footer-placeholder', 'components/footer.html')
    ]);

    // Post-load inits
    initHeaderScroll();
    initDrawer();
    highlightNav();
    bindIconButtons();
    window.syncCartCount();
    initCartClick();
    initParallax();
    initScrollReveal();
    initStagger();
    initCounters();
    initAnchorScroll();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
