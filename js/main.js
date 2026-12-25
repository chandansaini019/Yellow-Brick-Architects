(() => {
  const header = document.querySelector('.site-header');
  const mobileToggle = document.querySelector('.mobile-toggle');
  const mobileDrawer = document.querySelector('.mobile-drawer');
  const progressBar = document.querySelector('.scroll-progress');
  const backToTop = document.querySelector('.back-to-top');
  const toast = document.getElementById('yba-toast');

  const escapeHtml = (str) =>
    String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  // Sticky header shadow, scroll progress bar, and back-to-top visibility
  const onScroll = () => {
    const scrollY = window.scrollY;
    if (header) {
      header.classList.toggle('scrolled', scrollY > 24);
    }
    if (progressBar) {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const pct = maxScroll > 0 ? Math.min(100, (scrollY / maxScroll) * 100) : 0;
      progressBar.style.width = `${pct}%`;
    }
    if (backToTop) {
      backToTop.classList.toggle('visible', scrollY > 420);
    }
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  backToTop?.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // Subtle interactive mouse parallax on the grand hero centerpiece
  const heroSection = document.querySelector('.hero-grand');
  const heroCenter = document.querySelector('.hero-grand-center');
  if (heroSection && heroCenter && window.matchMedia('(pointer: fine)').matches) {
    heroSection.addEventListener('mousemove', (e) => {
      const rect = heroSection.getBoundingClientRect();
      const dx = (e.clientX - rect.left) / rect.width - 0.5;
      const dy = (e.clientY - rect.top) / rect.height - 0.5;
      heroCenter.style.transform = `translate3d(${dx * -10}px, ${dy * -8}px, 0)`;
    });
    heroSection.addEventListener('mouseleave', () => {
      heroCenter.style.transform = 'translate3d(0, 0, 0)';
    });
  }

  // Scroll-reveal IntersectionObserver with subtle stagger
  let revealObserver = null;
  const observeReveals = (root = document) => {
    const revealTargets = root.querySelectorAll('[data-reveal]:not(.revealed)');
    if (!revealTargets.length) return;

    if ('IntersectionObserver' in window) {
      if (!revealObserver) {
        revealObserver = new IntersectionObserver(
          (entries) => {
            entries.forEach((entry) => {
              if (entry.isIntersecting) {
                entry.target.classList.add('revealed');
                revealObserver.unobserve(entry.target);
              }
            });
          },
          { threshold: 0.1, rootMargin: '0px 0px -24px 0px' }
        );
      }
      revealTargets.forEach((el, idx) => {
        const delay = el.getAttribute('data-delay');
        if (delay) {
          el.style.transitionDelay = `${delay}ms`;
        } else if (
          el.classList.contains('service-card') ||
          el.classList.contains('portfolio-card') ||
          el.classList.contains('floorplan-card')
        ) {
          el.style.transitionDelay = `${(idx % 4) * 65}ms`;
        }
        revealObserver.observe(el);
      });
    } else {
      revealTargets.forEach((el) => el.classList.add('revealed'));
    }
  };
  observeReveals(document);

  // Mobile navigation drawer
  if (mobileToggle && mobileDrawer) {
    const closeDrawer = () => {
      mobileDrawer.classList.remove('open');
      mobileToggle.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    };

    mobileToggle.addEventListener('click', () => {
      const isOpen = mobileDrawer.classList.toggle('open');
      mobileToggle.setAttribute('aria-expanded', String(isOpen));
      document.body.style.overflow = isOpen ? 'hidden' : '';
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeDrawer);
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 960 && mobileDrawer.classList.contains('open')) {
        closeDrawer();
      }
    });
  }

  // Copy-to-clipboard chips & toast helper
  let toastTimer;
  const showToast = (msg) => {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2400);
  };
  window.YBA_SHOW_TOAST = showToast;

  document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const text = btn.getAttribute('data-copy');
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text);
        showToast(`Copied: ${text}`);
      } catch {
        showToast(text);
      }
    });
  });

  // Lightbox Modal with interactive zoom toggle (supports dynamic re-binding)
  const lightbox = document.getElementById('yba-lightbox');
  let lightboxTriggers = [];
  let currentIndex = 0;

  if (lightbox) {
    const lbImg = lightbox.querySelector('.lightbox-img');
    const lbTitle = lightbox.querySelector('.lightbox-title');
    const lbClose = lightbox.querySelector('.lightbox-close');
    const lbPrev = lightbox.querySelector('.lightbox-prev');
    const lbNext = lightbox.querySelector('.lightbox-next');
    const lbZoomBtn = lightbox.querySelector('.lightbox-zoom-btn');

    const resetZoom = () => {
      lbImg.classList.remove('zoomed');
      if (lbZoomBtn) {
        lbZoomBtn.classList.remove('active');
        lbZoomBtn.textContent = 'Zoom 2x';
      }
    };

    const toggleZoom = () => {
      const zoomed = lbImg.classList.toggle('zoomed');
      if (lbZoomBtn) {
        lbZoomBtn.classList.toggle('active', zoomed);
        lbZoomBtn.textContent = zoomed ? 'Reset Zoom' : 'Zoom 2x';
      }
    };

    const showItem = (index) => {
      if (!lightboxTriggers.length) return;
      resetZoom();
      currentIndex = (index + lightboxTriggers.length) % lightboxTriggers.length;
      const item = lightboxTriggers[currentIndex];
      lbImg.src = item.getAttribute('data-lightbox-src');
      lbImg.alt = item.getAttribute('data-lightbox-title') || 'Project Preview';
      lbTitle.textContent = item.getAttribute('data-lightbox-title') || 'Project Preview';
    };

    const openLightbox = (index) => {
      showItem(index);
      lightbox.classList.add('open');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    };

    const closeLightbox = () => {
      resetZoom();
      lightbox.classList.remove('open');
      lightbox.setAttribute('aria-hidden', 'true');
      document.body.style.overflow = '';
    };

    const bindLightbox = () => {
      lightboxTriggers = Array.from(document.querySelectorAll('[data-lightbox-src]'));
      lightboxTriggers.forEach((el, idx) => {
        if (el.dataset.lbBound === '1') {
          el.dataset.lbIdx = String(idx);
          return;
        }
        el.dataset.lbBound = '1';
        el.dataset.lbIdx = String(idx);
        el.addEventListener('click', () => openLightbox(Number(el.dataset.lbIdx)));
        el.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openLightbox(Number(el.dataset.lbIdx));
          }
        });
      });
    };

    window.YBA_REFRESH_LIGHTBOX = bindLightbox;
    bindLightbox();

    lbImg.addEventListener('click', toggleZoom);
    lbZoomBtn?.addEventListener('click', toggleZoom);
    lbClose?.addEventListener('click', closeLightbox);
    lbPrev?.addEventListener('click', () => showItem(currentIndex - 1));
    lbNext?.addEventListener('click', () => showItem(currentIndex + 1));

    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox || e.target.classList.contains('lightbox-stage')) {
        closeLightbox();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (!lightbox.classList.contains('open')) return;
      if (e.key === 'Escape') closeLightbox();
      if (e.key === 'ArrowLeft') showItem(currentIndex - 1);
      if (e.key === 'ArrowRight') showItem(currentIndex + 1);
    });
  }

  // Projects filter tabs (supports dynamic items)
  let activeFilter = 'all';
  const applyProjectFilter = (filter) => {
    activeFilter = filter;
    document.querySelectorAll('[data-category]').forEach((item) => {
      const cat = item.getAttribute('data-category');
      const show =
        filter === 'all' ||
        cat === filter ||
        (filter === 'other' && (cat === 'interior' || cat === 'other'));
      item.classList.toggle('hidden', !show);
    });
  };

  const bindFilterButtons = () => {
    const filterBtns = document.querySelectorAll('[data-filter]');
    filterBtns.forEach((btn) => {
      if (btn.dataset.filterBound === '1') return;
      btn.dataset.filterBound = '1';
      btn.addEventListener('click', () => {
        const filter = btn.getAttribute('data-filter');
        document.querySelectorAll('[data-filter]').forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        applyProjectFilter(filter);
      });
    });
  };
  bindFilterButtons();

  // Dynamic Supabase portfolio rendering for Home & Projects
  const categoryLabels = {
    elevation: '3D Elevation',
    floor_plan: 'Floor Plan',
    interior: 'Interior Design',
    other: 'Architecture',
  };

  const renderElevationCard = (item, extraAttrs = '') => `
    <article class="portfolio-card revealed ${extraAttrs ? 'project-item' : ''}" ${extraAttrs} tabindex="0" role="button" data-lightbox-src="${escapeHtml(item.image_url)}" data-lightbox-title="${escapeHtml(item.title)}">
      <div class="elevation-media">
        <img src="${escapeHtml(item.image_url)}" alt="${escapeHtml(item.subtitle || item.title)}" loading="lazy">
        <span class="portfolio-tag">${escapeHtml(categoryLabels[item.category] || 'Design')}</span>
        <span class="portfolio-zoom-hint" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg>
        </span>
      </div>
      <div class="portfolio-caption">
        <span class="portfolio-caption-title">${escapeHtml(item.title)}</span>
        <span class="portfolio-caption-meta">Zoom &rarr;</span>
      </div>
    </article>
  `;

  const renderFloorPlanCardDark = (item) => `
    <article class="floorplan-card revealed" tabindex="0" role="button" data-lightbox-src="${escapeHtml(item.image_url)}" data-lightbox-title="${escapeHtml(item.title)}">
      <div class="floorplan-mat">
        <img src="${escapeHtml(item.image_url)}" alt="${escapeHtml(item.subtitle || item.title)}" loading="lazy">
      </div>
      <div class="floorplan-footer">
        <h3>${escapeHtml(item.title)}</h3>
        <span>View Full Plan &rarr;</span>
      </div>
    </article>
  `;

  const renderProjectsGridCard = (item) => {
    const isFloorPlan = item.category === 'floor_plan';
    const mediaHtml = isFloorPlan
      ? `<div class="floorplan-mat" style="border-radius:0;">
           <img src="${escapeHtml(item.image_url)}" alt="${escapeHtml(item.subtitle || item.title)}" loading="lazy">
           <span class="portfolio-tag">Floor Plan</span>
         </div>`
      : `<div class="elevation-media">
           <img src="${escapeHtml(item.image_url)}" alt="${escapeHtml(item.subtitle || item.title)}" loading="lazy">
           <span class="portfolio-tag">${escapeHtml(categoryLabels[item.category] || 'Design')}</span>
         </div>`;

    return `
      <article class="portfolio-card project-item revealed" data-category="${escapeHtml(item.category)}" tabindex="0" role="button" data-lightbox-src="${escapeHtml(item.image_url)}" data-lightbox-title="${escapeHtml(item.title)}">
        ${mediaHtml}
        <div class="portfolio-caption">
          <span class="portfolio-caption-title">${escapeHtml(item.title)}</span>
          <span class="portfolio-caption-meta">Zoom &rarr;</span>
        </div>
      </article>
    `;
  };

  const loadSupabasePortfolio = async () => {
    if (!window.YBA_SUPABASE) return;

    const homeElevationsGrid = document.getElementById('home-elevations-grid');
    const homeFloorplansGrid = document.getElementById('home-floorplans-grid');
    const projectsGrid = document.getElementById('projects-gallery-grid');

    if (!homeElevationsGrid && !homeFloorplansGrid && !projectsGrid) return;

    try {
      const isHome = Boolean(homeElevationsGrid || homeFloorplansGrid);
      const items = await window.YBA_SUPABASE.fetchPublishedPortfolio(isHome);
      if (!items.length) return;

      if (homeElevationsGrid) {
        const elevations = items.filter((i) => i.category !== 'floor_plan');
        if (elevations.length) {
          homeElevationsGrid.innerHTML = elevations.map((i) => renderElevationCard(i)).join('');
        }
      }

      if (homeFloorplansGrid) {
        const plans = items.filter((i) => i.category === 'floor_plan');
        if (plans.length) {
          homeFloorplansGrid.innerHTML = plans.map(renderFloorPlanCardDark).join('');
        }
      }

      if (projectsGrid) {
        projectsGrid.innerHTML = items.map(renderProjectsGridCard).join('');
        const total = items.length;
        const elevCount = items.filter((i) => i.category === 'elevation').length;
        const planCount = items.filter((i) => i.category === 'floor_plan').length;
        const otherCount = items.filter((i) => i.category === 'interior' || i.category === 'other').length;

        const allBtn = document.querySelector('[data-filter="all"]');
        const elevBtn = document.querySelector('[data-filter="elevation"]');
        const planBtn = document.querySelector('[data-filter="floor_plan"]');
        let otherBtn = document.querySelector('[data-filter="other"]');

        if (allBtn) allBtn.textContent = `All Projects (${total})`;
        if (elevBtn) elevBtn.textContent = `3D Elevations (${elevCount})`;
        if (planBtn) planBtn.textContent = `2D Floor Plans (${planCount})`;

        if (otherCount > 0) {
          if (!otherBtn) {
            otherBtn = document.createElement('button');
            otherBtn.type = 'button';
            otherBtn.className = 'filter-btn';
            otherBtn.setAttribute('data-filter', 'other');
            document.querySelector('.filter-bar')?.appendChild(otherBtn);
            bindFilterButtons();
          }
          otherBtn.textContent = `Interiors & More (${otherCount})`;
          otherBtn.style.display = '';
        } else if (otherBtn) {
          otherBtn.style.display = 'none';
        }

        applyProjectFilter(activeFilter);
      }

      if (typeof window.YBA_REFRESH_LIGHTBOX === 'function') {
        window.YBA_REFRESH_LIGHTBOX();
      }
      observeReveals(document);
    } catch (err) {
      console.warn('Supabase portfolio sync fallback to static assets:', err?.message || err);
    }
  };

  loadSupabasePortfolio();
})();
