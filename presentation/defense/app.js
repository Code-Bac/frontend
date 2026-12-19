(function () {
  const stage = document.getElementById('deckStage');
  const slides = Array.from(document.querySelectorAll('.slide'));
  const total = slides.length;
  const counterEl = document.getElementById('slideCounter');
  const progressFill = document.getElementById('progressFill');
  const titleHint = document.getElementById('slideTitleHint');
  const dotsTrack = document.getElementById('dotsTrack');
  const prevBtn = document.getElementById('prevBtn');
  const nextBtn = document.getElementById('nextBtn');
  const notesDrawer = document.getElementById('notesDrawer');
  const notesText = document.getElementById('notesText');
  const overviewDialog = document.getElementById('overviewDialog');
  const overviewGrid = document.getElementById('overviewGrid');
  const lightboxDialog = document.getElementById('lightboxDialog');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const themeBtn = document.getElementById('themeBtn');
  const notesBtn = document.getElementById('notesBtn');
  const overviewBtn = document.getElementById('overviewBtn');
  const fullscreenBtn = document.getElementById('fullscreenBtn');
  const printBtn = document.getElementById('printBtn');

  let current = 0;

  function fitStage() {
    if (!stage || window.matchMedia('print').matches) return;
    const viewport = document.querySelector('.deck-viewport');
    if (!viewport) return;
    const availW = viewport.clientWidth - 48;
    const availH = viewport.clientHeight - 24;
    const scale = Math.min(availW / 1280, availH / 720, 1.35);
    stage.style.transform = `scale(${Math.max(0.3, scale)})`;
  }

  function buildDotsAndOverview() {
    dotsTrack.innerHTML = '';
    overviewGrid.innerHTML = '';
    slides.forEach((slide, idx) => {
      const title = slide.dataset.title || `Slide ${idx + 1}`;
      const dot = document.createElement('button');
      dot.type = 'button';
      dot.className = 'dot-btn';
      dot.setAttribute('aria-label', `${idx + 1}: ${title}`);
      dot.addEventListener('click', () => goTo(idx));
      dotsTrack.appendChild(dot);

      const ov = document.createElement('button');
      ov.type = 'button';
      ov.className = 'ov-card';
      const ovNum = document.createElement('span');
      ovNum.textContent = `${String(idx + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
      const ovLabel = document.createElement('strong');
      ovLabel.textContent = title;
      ov.append(ovNum, ovLabel);
      ov.addEventListener('click', () => {
        goTo(idx);
        overviewDialog.close();
      });
      overviewGrid.appendChild(ov);
    });
  }

  function goTo(index, updateHash = true) {
    const next = Math.max(0, Math.min(total - 1, index));
    current = next;
    slides.forEach((slide, i) => {
      slide.classList.toggle('is-active', i === current);
      slide.setAttribute('aria-hidden', i === current ? 'false' : 'true');
    });
    const dots = dotsTrack.querySelectorAll('.dot-btn');
    dots.forEach((d, i) => d.classList.toggle('is-active', i === current));
    const ovCards = overviewGrid.querySelectorAll('.ov-card');
    ovCards.forEach((c, i) => c.classList.toggle('is-current', i === current));

    const activeSlide = slides[current];
    counterEl.textContent = `${String(current + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
    progressFill.style.width = `${((current + 1) / total) * 100}%`;
    titleHint.textContent = activeSlide.dataset.title || '';
    notesText.textContent =
      activeSlide.dataset.notes || 'مفيش ملاحظات إضافية للشريحة دي.';

    prevBtn.disabled = current === 0;
    nextBtn.disabled = current === total - 1;

    if (updateHash) {
      history.replaceState(null, '', `#slide-${current + 1}`);
    }
  }

  function initHash() {
    const m = location.hash.match(/#slide-(\d+)/);
    if (m) {
      const idx = Number(m[1]) - 1;
      if (idx >= 0 && idx < total) {
        goTo(idx, false);
        return;
      }
    }
    goTo(0, false);
  }

  // Controls
  prevBtn.addEventListener('click', () => goTo(current - 1));
  nextBtn.addEventListener('click', () => goTo(current + 1));

  notesBtn.addEventListener('click', () => {
    notesDrawer.classList.toggle('is-open');
  });
  document.getElementById('closeNotesBtn').addEventListener('click', () => {
    notesDrawer.classList.remove('is-open');
  });

  overviewBtn.addEventListener('click', () => overviewDialog.showModal());
  fullscreenBtn.addEventListener('click', () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  });

  printBtn.addEventListener('click', () => window.print());

  themeBtn.addEventListener('click', () => {
    const root = document.documentElement;
    const isDark = root.getAttribute('data-theme') === 'dark';
    const next = isDark ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    themeBtn.textContent = next === 'dark' ? 'الوضع الفاتح' : 'الوضع الداكن';
  });

  // Fallback light-dismiss for browsers without <dialog closedby="any">
  [overviewDialog, lightboxDialog].forEach((dialog) => {
    if (!dialog) return;
    if (!('closedBy' in HTMLDialogElement.prototype)) {
      dialog.addEventListener('click', (event) => {
        if (event.target !== dialog) return;
        const rect = dialog.getBoundingClientRect();
        const inside =
          rect.top <= event.clientY &&
          event.clientY <= rect.top + rect.height &&
          rect.left <= event.clientX &&
          event.clientX <= rect.left + rect.width;
        if (!inside) dialog.close();
      });
    }
  });

  // Accessible lightbox triggers (click + Enter/Space)
  function openLightboxFrom(trigger) {
    const src = trigger.getAttribute('data-lightbox');
    const caption = trigger.getAttribute('data-caption') || '';
    if (!src) return;
    lightboxImg.src = src;
    lightboxImg.alt = caption;
    lightboxTitle.textContent = caption;
    lightboxDialog.showModal();
  }

  document.querySelectorAll('[data-lightbox]').forEach((el) => {
    if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '0');
    if (!el.hasAttribute('role')) el.setAttribute('role', 'button');
    if (!el.hasAttribute('aria-label')) {
      const cap = el.getAttribute('data-caption');
      if (cap) el.setAttribute('aria-label', `معاينة: ${cap}`);
    }
  });

  document.addEventListener('click', (event) => {
    const trigger = event.target.closest('[data-lightbox]');
    if (trigger) openLightboxFrom(trigger);
  });

  document.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const trigger = event.target.closest?.('[data-lightbox]');
    if (!trigger || overviewDialog.open || lightboxDialog.open) return;
    event.preventDefault();
    openLightboxFrom(trigger);
  });

  // Interactive curtain comparison sliders
  document.querySelectorAll('.compare-box').forEach((box) => {
    const range = box.querySelector('.compare-range');
    if (!range) return;
    const sync = () => box.style.setProperty('--pos', `${range.value}%`);
    range.addEventListener('input', sync);
    sync();
  });

  // Keyboard navigation (RTL-aware: ArrowLeft advances forward, ArrowRight goes back)
  document.addEventListener('keydown', (event) => {
    if (overviewDialog.open || lightboxDialog.open) return;
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const tag = event.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (event.target.closest?.('[data-lightbox]') && event.key === ' ') return;

    if (event.key === 'ArrowLeft' || event.key === 'PageDown' || event.key === ' ') {
      event.preventDefault();
      goTo(current + 1);
    } else if (event.key === 'ArrowRight' || event.key === 'PageUp') {
      event.preventDefault();
      goTo(current - 1);
    } else if (event.key === 'Home') {
      event.preventDefault();
      goTo(0);
    } else if (event.key === 'End') {
      event.preventDefault();
      goTo(total - 1);
    } else if (event.key.toLowerCase() === 'g') {
      overviewDialog.showModal();
    } else if (event.key.toLowerCase() === 'n') {
      notesDrawer.classList.toggle('is-open');
    } else if (event.key.toLowerCase() === 'f') {
      fullscreenBtn.click();
    }
  });

  // Touch swipe support
  let touchStartX = null;
  stage.addEventListener(
    'touchstart',
    (e) => {
      if (e.target.closest('.compare-range')) return;
      touchStartX = e.changedTouches[0]?.clientX ?? null;
    },
    { passive: true },
  );
  stage.addEventListener(
    'touchend',
    (e) => {
      if (touchStartX === null) return;
      const dx = (e.changedTouches[0]?.clientX ?? touchStartX) - touchStartX;
      touchStartX = null;
      if (Math.abs(dx) < 55) return;
      // In RTL, swipe right advances forward
      if (dx > 0) goTo(current + 1);
      else goTo(current - 1);
    },
    { passive: true },
  );

  window.addEventListener('resize', fitStage);
  window.addEventListener('hashchange', initHash);
  buildDotsAndOverview();
  initHash();
  fitStage();
})();

