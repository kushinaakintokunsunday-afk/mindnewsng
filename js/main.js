// ── Mobile Menu Toggle ──────────────────────────────────────────
(function() {
  const burger = document.getElementById('burgerBtn');
  const nav = document.getElementById('mainNav');
  const searchBtn = document.getElementById('searchBtn');
  const searchOverlay = document.getElementById('searchOverlay');
  const searchClose = document.getElementById('searchClose');
  const searchForm = document.getElementById('searchForm');
  const searchInput = document.getElementById('searchInput');
  const searchResults = document.getElementById('searchResults');

  // Make nav collapsible on mobile
  if (nav) nav.classList.add('collapsed');
  if (burger) {
    burger.addEventListener('click', () => {
      burger.classList.toggle('active');
      const ul = nav.querySelector('ul');
      if (ul) ul.classList.toggle('open');
    });
  }

  // Search overlay
  if (searchBtn && searchOverlay) {
    searchBtn.addEventListener('click', () => {
      searchOverlay.classList.add('open');
      if (searchInput) searchInput.focus();
    });
  }
  if (searchClose && searchOverlay) {
    searchClose.addEventListener('click', () => searchOverlay.classList.remove('open'));
  }
  if (searchOverlay) {
    searchOverlay.addEventListener('click', (e) => {
      if (e.target === searchOverlay) searchOverlay.classList.remove('open');
    });
  }

  // Search functionality — searches loaded articles
  if (searchForm) {
    searchForm.addEventListener('submit', (e) => {
      e.preventDefault();
      performSearch();
    });
  }
  if (searchInput) {
    let debounce;
    searchInput.addEventListener('input', () => {
      clearTimeout(debounce);
      debounce = setTimeout(performSearch, 250);
    });
  }

  async function loadArticlesIndex() {
    if (window.__ARTICLES_PROMISE__) return window.__ARTICLES_PROMISE__;
    window.__ARTICLES_PROMISE__ = (async () => {
      try {
        const r = await fetch('/data/articles-index.json', { cache: 'force-cache' });
        if (!r.ok) return [];
        const data = await r.json();
        window.__ARTICLES__ = data;
        return data;
      } catch (e) {
        return [];
      }
    })();
    return window.__ARTICLES_PROMISE__;
  }

  async function performSearch() {
    if (!searchResults || !searchInput) return;
    const q = searchInput.value.trim().toLowerCase();
    if (q.length < 2) { searchResults.innerHTML = ''; return; }

    const articles = window.__ARTICLES__ || (await loadArticlesIndex());
    const matches = articles.filter(a =>
      (a.title && a.title.toLowerCase().includes(q)) ||
      (a.category && a.category.toLowerCase().includes(q))
    ).slice(0, 10);

    if (matches.length === 0) {
      searchResults.innerHTML = '<p style="color:#aaa;padding:20px;text-align:center">No results found</p>';
      return;
    }

    searchResults.innerHTML = matches.map(a => {
      const p = window.location.pathname;
      const deep = /\/pages\/|\/articles\/|\/authors\//.test(p) && !p.endsWith('/');
      const prefix = deep ? '../' : '';
      return '<a href="' + prefix + 'articles/' + a.slug + '.html">' + highlightText(a.title, q) + '</a>';
    }).join('');
  }

  function highlightText(text, query) {
    if (!query) return text;
    const re = new RegExp('(' + query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'gi');
    return text.replace(re, '<strong style="color:#ffe57b">$1</strong>');
  }

  // Newsletter capture was removed until a real provider is connected, so the
  // page no longer shows a success message it cannot honour.

  // Keyboard shortcut: Escape to close search
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && searchOverlay) {
      searchOverlay.classList.remove('open');
    }
  });

  // Close mobile menu on link click
  if (nav) {
    nav.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', () => {
        burger && burger.classList.remove('active');
        const ul = nav.querySelector('ul');
        if (ul) ul.classList.remove('open');
      });
    });
  }

  // Back to top
  const backToTop = document.getElementById('backToTop');
  if (backToTop) {
    const toggleBtt = () => {
      if (window.scrollY > 500) backToTop.classList.add('show');
      else backToTop.classList.remove('show');
    };
    window.addEventListener('scroll', toggleBtt, { passive: true });
    toggleBtt();
    backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  }

  // ── GA4 events (measurement only; no collection filters, no ID change) ──
  const track = (name, params) => {
    if (typeof window.gtag === 'function') window.gtag('event', name, params || {});
  };
  const once = (key, fn) => {
    const k = 'mn_' + key;
    try {
      if (sessionStorage.getItem(k)) return;
      sessionStorage.setItem(k, '1');
    } catch (e) { /* storage blocked: fall through and fire once per load */ }
    fn();
  };
  const pagePath = location.pathname;

  if (document.querySelector('.article-content')) {
    setTimeout(() => once('article_read_30s', () => track('article_read_30s', { page_path: pagePath })), 30000);
  }

  let scrolled90 = false;
  window.addEventListener('scroll', () => {
    if (scrolled90) return;
    const h = document.documentElement.scrollHeight - window.innerHeight;
    if (h > 0 && window.scrollY / h >= 0.9) {
      scrolled90 = true;
      once('scroll_90', () => track('scroll_90', { page_path: pagePath }));
    }
  }, { passive: true });

  document.addEventListener('click', (e) => {
    const target = e.target;
    if (target && target.closest && target.closest('.ad, ins.adsbygoogle')) {
      once('ad_click', () => track('ad_click', { page_path: pagePath }));
      return;
    }
    const a = target && target.closest ? target.closest('a[href]') : null;
    if (!a) return;
    let u;
    try { u = new URL(a.getAttribute('href'), location.href); } catch (err) { return; }
    if (u.protocol !== 'http:' && u.protocol !== 'https:') return;
    if (u.hostname === location.hostname) return;
    once('outbound_click', () => track('outbound_click', { link_url: u.href, link_domain: u.hostname, page_path: pagePath }));
  }, true);

})();
