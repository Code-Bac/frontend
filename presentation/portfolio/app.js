(function () {
  const lightbox = document.getElementById('lightboxDialog');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const toast = document.getElementById('toast');
  const printBtn = document.getElementById('printBtn');
  const paletteBoard = document.getElementById('paletteBoard');
  const paletteToggle = document.getElementById('paletteToggle');
  const galleryGrid = document.getElementById('galleryGrid');
  const galleryCount = document.getElementById('galleryCount');

  let toastTimer = null;
  function showToast(msg) {
    toast.textContent = msg;
    toast.classList.add('is-show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-show'), 2200);
  }

  // Reveal choreography
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-in');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08 },
    );
    reveals.forEach((el) => io.observe(el));
  } else {
    reveals.forEach((el) => el.classList.add('is-in'));
  }

  // Print
  printBtn?.addEventListener('click', () => window.print());

  // Palette Light/Dark toggle & Click-to-copy hex swatches
  paletteToggle?.addEventListener('click', () => {
    const isDark = paletteBoard.classList.toggle('is-dark');
    paletteToggle.textContent = isDark ? 'اعرض الوضع الفاتح' : 'اعرض الوضع الداكن';
  });

  async function copyHex(text) {
    if (navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch {
        // Fall through to execCommand fallback for restricted file:// origins
      }
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;top:-9999px;opacity:0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      ta.remove();
      return ok;
    } catch {
      return false;
    }
  }

  document.querySelectorAll('.swatch-btn[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const hex = btn.getAttribute('data-copy');
      const ok = await copyHex(hex);
      showToast(ok ? `تم نسخ اللون ${hex}` : `انسخ اللون يدويًا: ${hex}`);
    });
  });

  // Interactive Curtain Sliders
  document.querySelectorAll('.curtain').forEach((curtain) => {
    const range = curtain.querySelector('input[type="range"]');
    if (!range) return;
    const sync = () => curtain.style.setProperty('--pos', `${range.value}%`);
    range.addEventListener('input', sync);
    sync();
  });

  // Lightbox with light-dismiss fallback
  if (lightbox && !('closedBy' in HTMLDialogElement.prototype)) {
    lightbox.addEventListener('click', (event) => {
      if (event.target !== lightbox) return;
      const rect = lightbox.getBoundingClientRect();
      const inside =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;
      if (!inside) lightbox.close();
    });
  }

  function enhanceLightboxTrigger(el) {
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '0');
    if (!el.hasAttribute('role')) el.setAttribute('role', 'button');
    if (!el.hasAttribute('aria-label')) {
      const cap = el.getAttribute('data-caption');
      if (cap) el.setAttribute('aria-label', `معاينة: ${cap}`);
    }
  }

  function openLightboxFrom(trigger) {
    const src = trigger.getAttribute('data-lightbox');
    const caption = trigger.getAttribute('data-caption') || '';
    if (!src) return;
    lightboxImg.src = src;
    lightboxImg.alt = caption;
    lightboxTitle.textContent = caption;
    lightbox.showModal();
  }

  document.querySelectorAll('[data-lightbox]').forEach(enhanceLightboxTrigger);

  document.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-lightbox]');
    if (trigger) openLightboxFrom(trigger);
  });

  document.addEventListener('keydown', (event) => {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const trigger = event.target.closest?.('[data-lightbox]');
    if (!trigger || lightbox.open) return;
    event.preventDefault();
    openLightboxFrom(trigger);
  });

  // Filterable Complete Screenshot Gallery fed from manifest-data.js
  const CATEGORY_LABELS = {
    all: 'الكل',
    '01-landing': 'Landing',
    '02-auth': 'Auth & Errors',
    '03-student': 'Student',
    '04-parent': 'Parent',
    '05-reviewer': 'Reviewer',
    '06-admin': 'Admin',
    '07-design-system': 'Design System',
    '08-mobile': 'Mobile',
    '09-tablet': 'School Tablet',
  };

  let activeCategory = 'all';
  let activeTheme = 'all';
  let activeLang = 'all';

  function renderGallery() {
    if (!galleryGrid) return;
    const data = window.CODEBAC_MANIFEST?.shots || [];
    const filtered = data.filter((item) => {
      if (activeCategory !== 'all' && item.category !== activeCategory) return false;
      if (activeTheme !== 'all' && item.theme !== activeTheme) return false;
      if (activeLang !== 'all' && item.lang !== activeLang) return false;
      return true;
    });

    galleryCount.textContent = `${filtered.length} من ${data.length} لقطة`;
    galleryGrid.innerHTML = '';

    const frag = document.createDocumentFragment();
    filtered.forEach((shot) => {
      const card = document.createElement('article');
      card.className = 'gal-card';
      const rel = `../assets/screenshots/${shot.file}`;
      const cap = `${shot.titleAr} — ${shot.route} (${shot.lang.toUpperCase()} · ${shot.theme})`;
      card.setAttribute('data-lightbox', rel);
      card.setAttribute('data-caption', cap);
      enhanceLightboxTrigger(card);

      const thumb = document.createElement('div');
      const isPortraitDevice =
        shot.viewport === 'mobile' || shot.viewport === 'tabletPortrait';
      thumb.className = isPortraitDevice ? 'gal-thumb gal-thumb--mobile' : 'gal-thumb';
      const img = document.createElement('img');
      img.src = rel;
      img.alt = shot.titleAr || '';
      img.loading = 'lazy';
      thumb.appendChild(img);

      const meta = document.createElement('div');
      meta.className = 'gal-meta';
      const titleEl = document.createElement('strong');
      titleEl.textContent = shot.titleAr || '';
      const tags = document.createElement('div');
      tags.className = 'gal-tags';
      [String(shot.lang || '').toUpperCase(), String(shot.theme || ''), String(shot.viewport || '')].forEach(
        (label) => {
          const span = document.createElement('span');
          span.textContent = label;
          tags.appendChild(span);
        },
      );
      meta.append(titleEl, tags);
      card.append(thumb, meta);
      frag.appendChild(card);
    });
    galleryGrid.appendChild(frag);
  }

  document.querySelectorAll('[data-filter-cat]').forEach((btn) => {
    const val = btn.getAttribute('data-filter-cat');
    btn.textContent = CATEGORY_LABELS[val] || val;
    btn.addEventListener('click', () => {
      activeCategory = val;
      document
        .querySelectorAll('[data-filter-cat]')
        .forEach((b) => b.classList.toggle('is-active', b === btn));
      renderGallery();
    });
  });

  document.querySelectorAll('[data-filter-theme]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeTheme = btn.getAttribute('data-filter-theme');
      document
        .querySelectorAll('[data-filter-theme]')
        .forEach((b) => b.classList.toggle('is-active', b === btn));
      renderGallery();
    });
  });

  document.querySelectorAll('[data-filter-lang]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeLang = btn.getAttribute('data-filter-lang');
      document
        .querySelectorAll('[data-filter-lang]')
        .forEach((b) => b.classList.toggle('is-active', b === btn));
      renderGallery();
    });
  });

  renderGallery();
})();

