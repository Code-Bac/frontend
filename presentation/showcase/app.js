(() => {
  const I18N = window.SHOWCASE_I18N || {};
  const MANIFEST = window.CODEBAC_MANIFEST || { shots: [] };
  const SHOTS = Array.isArray(MANIFEST.shots) ? MANIFEST.shots : [];
  const CATEGORIES = [
    'all',
    '01-landing',
    '02-auth',
    '03-student',
    '04-parent',
    '05-reviewer',
    '06-admin',
    '07-design-system',
    '08-mobile',
    '09-tablet',
  ];

  const state = {
    lang: localStorage.getItem('codebac_showcase_lang') === 'ar' ? 'ar' : 'en',
    category: 'all',
    filterLang: 'all',
    filterTheme: 'all',
    query: '',
    filteredShots: [],
    lightboxIndex: -1,
    lightboxMode: 'single', // 'single' | 'gallery'
  };

  function getPath(obj, path) {
    return path.split('.').reduce((acc, key) => (acc && acc[key] !== undefined ? acc[key] : undefined), obj);
  }

  function t(path) {
    const dict = I18N[state.lang] || I18N.en || {};
    return getPath(dict, path) ?? path;
  }

  const toastEl = document.getElementById('toast');
  let toastTimer = 0;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toastEl.classList.remove('is-visible'), 1800);
  }

  function applyLanguage(lang) {
    state.lang = lang === 'ar' ? 'ar' : 'en';
    localStorage.setItem('codebac_showcase_lang', state.lang);
    document.documentElement.lang = state.lang;
    document.documentElement.dir = state.lang === 'ar' ? 'rtl' : 'ltr';
    document.title = t('metaTitle');

    document.querySelectorAll('[data-set-lang]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.setLang === state.lang);
    });

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const val = t(el.dataset.i18n);
      if (typeof val === 'string') el.textContent = val;
    });

    document.querySelectorAll('[data-i18n-placeholder]').forEach((el) => {
      const val = t(el.dataset.i18nPlaceholder);
      if (typeof val === 'string') el.setAttribute('placeholder', val);
    });

    // Swap featured bilingual screenshots to match active language
    document.querySelectorAll('img[data-swap-ar][data-swap-en]').forEach((img) => {
      const targetSrc = state.lang === 'ar' ? img.dataset.swapAr : img.dataset.swapEn;
      if (img.getAttribute('src') !== targetSrc) {
        img.setAttribute('src', targetSrc);
        const container = img.closest('[data-lightbox-src]');
        if (container) container.dataset.lightboxSrc = targetSrc;
      }
    });

    renderCategoryPills();
    renderGallery();
  }

  // Language switcher
  document.querySelectorAll('[data-set-lang]').forEach((btn) => {
    btn.addEventListener('click', () => applyLanguage(btn.dataset.setLang));
  });

  // Print button
  const printBtn = document.getElementById('printBtn');
  if (printBtn) {
    printBtn.addEventListener('click', () => window.print());
  }

  // Copyable color swatches
  document.querySelectorAll('.swatch[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const hex = btn.dataset.copy;
      try {
        await navigator.clipboard.writeText(hex);
      } catch {
        const temp = document.createElement('textarea');
        temp.value = hex;
        document.body.appendChild(temp);
        temp.select();
        document.execCommand('copy');
        temp.remove();
      }
      showToast(`${t('system.copied')}: ${hex.toUpperCase()}`);
    });
  });

  // Comparison sliders
  document.querySelectorAll('.compare-stage').forEach((stage) => {
    const range = stage.querySelector('.compare-range');
    if (!range) return;
    const sync = () => stage.style.setProperty('--split', `${range.value}%`);
    range.addEventListener('input', sync);
    sync();
  });

  // Scroll progress bar & active chapter spy
  const progressBar = document.getElementById('scrollProgressBar');
  const navLinks = Array.from(document.querySelectorAll('.nav-links a[href^="#"]'));
  const sections = navLinks
    .map((a) => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  function updateScrollUi() {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
    if (progressBar) progressBar.style.width = `${pct}%`;

    const offset = window.scrollY + 140;
    let activeId = '';
    for (const sec of sections) {
      if (sec.offsetTop <= offset) activeId = sec.id;
    }
    navLinks.forEach((a) => {
      a.classList.toggle('is-active', a.getAttribute('href') === `#${activeId}`);
    });
  }
  window.addEventListener('scroll', updateScrollUi, { passive: true });
  updateScrollUi();

  // Respectful IntersectionObserver reveal (never traps elements hidden)
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!reduceMotion && 'IntersectionObserver' in window) {
    const revealEls = document.querySelectorAll('.reveal');
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.remove('is-pending');
            entry.target.classList.add('is-in');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -40px 0px' }
    );
    revealEls.forEach((el) => {
      const rect = el.getBoundingClientRect();
      if (rect.top > window.innerHeight * 0.96) {
        el.classList.add('is-pending');
        io.observe(el);
      }
    });
  }

  // Gallery filtering & rendering
  const catGroup = document.getElementById('catFilterGroup');
  const galleryGrid = document.getElementById('galleryGrid');
  const galleryCount = document.getElementById('galleryCount');
  const galleryEmpty = document.getElementById('galleryEmpty');
  const searchInput = document.getElementById('gallerySearch');
  const resetBtn = document.getElementById('resetFiltersBtn');

  function renderCategoryPills() {
    if (!catGroup) return;
    catGroup.innerHTML = '';
    const labels = (I18N[state.lang] && I18N[state.lang].gallery && I18N[state.lang].gallery.cats) || {};
    CATEGORIES.forEach((cat) => {
      const count = cat === 'all' ? SHOTS.length : SHOTS.filter((s) => s.category === cat).length;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `filter-pill${state.category === cat ? ' is-active' : ''}`;
      btn.textContent = cat === 'all' ? (labels.all || `All (${count})`) : `${labels[cat] || cat} (${count})`;
      btn.addEventListener('click', () => {
        state.category = cat;
        renderCategoryPills();
        renderGallery();
      });
      catGroup.appendChild(btn);
    });
  }

  document.querySelectorAll('[data-filter-lang]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.filterLang = btn.dataset.filterLang;
      document.querySelectorAll('[data-filter-lang]').forEach((b) => b.classList.toggle('is-active', b === btn));
      renderGallery();
    });
  });

  document.querySelectorAll('[data-filter-theme]').forEach((btn) => {
    btn.addEventListener('click', () => {
      state.filterTheme = btn.dataset.filterTheme;
      document.querySelectorAll('[data-filter-theme]').forEach((b) => b.classList.toggle('is-active', b === btn));
      renderGallery();
    });
  });

  if (searchInput) {
    searchInput.addEventListener('input', () => {
      state.query = searchInput.value.trim().toLowerCase();
      renderGallery();
    });
  }

  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      state.category = 'all';
      state.filterLang = 'all';
      state.filterTheme = 'all';
      state.query = '';
      if (searchInput) searchInput.value = '';
      document.querySelectorAll('[data-filter-lang]').forEach((b) => b.classList.toggle('is-active', b.dataset.filterLang === 'all'));
      document.querySelectorAll('[data-filter-theme]').forEach((b) => b.classList.toggle('is-active', b.dataset.filterTheme === 'all'));
      renderCategoryPills();
      renderGallery();
    });
  }

  function renderGallery() {
    if (!galleryGrid) return;
    const filtered = SHOTS.filter((shot) => {
      if (state.category !== 'all' && shot.category !== state.category) return false;
      if (state.filterLang !== 'all' && shot.lang !== state.filterLang) return false;
      if (state.filterTheme !== 'all' && shot.theme !== state.filterTheme) return false;
      if (state.query) {
        const hay = `${shot.id} ${shot.titleAr || ''} ${shot.route || ''} ${shot.role || ''} ${shot.category || ''} ${shot.viewport || ''}`.toLowerCase();
        if (!hay.includes(state.query)) return false;
      }
      return true;
    });
    state.filteredShots = filtered;

    if (galleryCount) {
      galleryCount.textContent = `${t('gallery.showing')} ${filtered.length} ${t('gallery.of')} ${SHOTS.length} ${t('gallery.screens')}`;
    }

    galleryGrid.innerHTML = '';
    if (galleryEmpty) galleryEmpty.hidden = filtered.length > 0;

    filtered.forEach((shot, index) => {
      const card = document.createElement('button');
      card.type = 'button';
      card.className = 'gal-card';
      const title = state.lang === 'ar' ? (shot.titleAr || shot.id) : shot.id.replace(/-/g, ' ');
      const imgSrc = `../assets/screenshots/${shot.file}`;
      card.innerHTML = `
        <div class="gal-thumb">
          <img src="${imgSrc}" alt="${escapeHtml(title)}" loading="lazy" />
        </div>
        <div class="gal-meta">
          <span class="gal-title">${escapeHtml(title)}</span>
          <div class="gal-tags">
            <span class="gal-tag">${escapeHtml(shot.role || '')}</span>
            <span class="gal-tag">${escapeHtml((shot.lang || '').toUpperCase())}</span>
            <span class="gal-tag">${escapeHtml(shot.theme || '')}</span>
          </div>
        </div>
      `;
      card.addEventListener('click', () => openGalleryLightbox(index));
      galleryGrid.appendChild(card);
    });
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, (ch) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;',
    }[ch]));
  }

  // Native <dialog> Lightbox
  const lightbox = document.getElementById('lightbox');
  const lbTitle = document.getElementById('lbTitle');
  const lbImage = document.getElementById('lbImage');
  const lbMeta = document.getElementById('lbMeta');
  const lbPrevBtn = document.getElementById('lbPrevBtn');
  const lbNextBtn = document.getElementById('lbNextBtn');

  function setMetaChips(items) {
    if (!lbMeta) return;
    lbMeta.innerHTML = items
      .filter((x) => x.val)
      .map((x) => `<span class="gal-tag">${escapeHtml(x.label)}: ${escapeHtml(x.val)}</span>`)
      .join('');
  }

  function openSingleLightbox(src, title, route, role) {
    if (!lightbox) return;
    state.lightboxMode = 'single';
    state.lightboxIndex = -1;
    lbTitle.textContent = title || 'Screen Preview';
    lbImage.src = src;
    lbImage.alt = title || '';
    if (lbPrevBtn) lbPrevBtn.style.display = 'none';
    if (lbNextBtn) lbNextBtn.style.display = 'none';
    setMetaChips([
      { label: t('lightbox.route'), val: route },
      { label: t('lightbox.role'), val: role },
    ]);
    if (!lightbox.open) lightbox.showModal();
  }

  function openGalleryLightbox(index) {
    if (!lightbox || !state.filteredShots.length) return;
    state.lightboxMode = 'gallery';
    state.lightboxIndex = (index + state.filteredShots.length) % state.filteredShots.length;
    const shot = state.filteredShots[state.lightboxIndex];
    const title = state.lang === 'ar' ? (shot.titleAr || shot.id) : shot.id.replace(/-/g, ' ');
    lbTitle.textContent = `${title} (${state.lightboxIndex + 1}/${state.filteredShots.length})`;
    lbImage.src = `../assets/screenshots/${shot.file}`;
    lbImage.alt = title;
    if (lbPrevBtn) lbPrevBtn.style.display = '';
    if (lbNextBtn) lbNextBtn.style.display = '';
    setMetaChips([
      { label: t('lightbox.route'), val: shot.route },
      { label: t('lightbox.role'), val: shot.role },
      { label: t('lightbox.viewport'), val: shot.viewport },
      { label: t('lightbox.resolution'), val: shot.width && shot.height ? `${shot.width}×${shot.height}` : '' },
    ]);
    if (!lightbox.open) lightbox.showModal();
  }

  if (lbPrevBtn) {
    lbPrevBtn.addEventListener('click', () => {
      if (state.lightboxMode === 'gallery') openGalleryLightbox(state.lightboxIndex - 1);
    });
  }
  if (lbNextBtn) {
    lbNextBtn.addEventListener('click', () => {
      if (state.lightboxMode === 'gallery') openGalleryLightbox(state.lightboxIndex + 1);
    });
  }

  if (lightbox) {
    lightbox.addEventListener('close', () => {
      lightbox.returnValue = '';
    });
    // Safari light-dismiss fallback for <dialog closedby="any">
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      const outside = (e) => {
        const r = lightbox.getBoundingClientRect();
        return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
      };
      let pressedOutside = false;
      lightbox.addEventListener('pointerdown', (e) => { pressedOutside = outside(e); });
      lightbox.addEventListener('pointerup', (e) => { if (pressedOutside && outside(e)) lightbox.close(); });
    }
    window.addEventListener('keydown', (e) => {
      if (!lightbox.open || state.lightboxMode !== 'gallery') return;
      if (e.key === 'ArrowLeft') openGalleryLightbox(state.lightboxIndex - 1);
      if (e.key === 'ArrowRight') openGalleryLightbox(state.lightboxIndex + 1);
    });
  }

  // Wire up static showcase frames
  document.querySelectorAll('[data-lightbox-src]').forEach((el) => {
    el.setAttribute('tabindex', '0');
    el.setAttribute('role', 'button');
    const open = () => openSingleLightbox(
      el.dataset.lightboxSrc,
      el.dataset.lightboxTitle,
      el.dataset.lightboxRoute,
      el.dataset.lightboxRole
    );
    el.addEventListener('click', open);
    el.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        open();
      }
    });
  });

  // Boot
  applyLanguage(state.lang);
})();

