(() => {
  const root = document.documentElement;
  const bar = document.querySelector('[data-bar]');
  const hero = document.querySelector('.hero');
  const menuBtn = document.querySelector('.bar__menu');
  const nav = document.getElementById('site-nav');

  /* Header: transparent over the hero, solid after it. */
  if (bar && hero && 'IntersectionObserver' in window) {
    new IntersectionObserver(([e]) => bar.classList.toggle('is-solid', !e.isIntersecting), {
      rootMargin: '-72px 0px 0px 0px'
    }).observe(hero);
  } else if (bar) {
    bar.classList.add('is-solid');
  }

  /* Mobile menu */
  const setMenu = (open) => {
    root.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.querySelector('.bar__menu-label').textContent =
      open ? (menuBtn.dataset.labelClose || 'Close') : (menuBtn.dataset.labelOpen || 'Menu');
  };
  menuBtn?.addEventListener('click', () => setMenu(!root.classList.contains('menu-open')));
  nav?.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && root.classList.contains('menu-open')) { setMenu(false); menuBtn.focus(); }
  });
  matchMedia('(min-width: 900px)').addEventListener('change', (m) => { if (m.matches) setMenu(false); });

  /* Reveal on scroll */
  const items = document.querySelectorAll('.rv');
  if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach((el) => io.observe(el));
  } else {
    items.forEach((el) => el.classList.add('in'));
  }

  /* Lightbox for the photo grid */
  const lb = document.querySelector('.lb');
  const links = [...document.querySelectorAll('[data-lb]')];
  if (lb && links.length && typeof lb.showModal === 'function') {
    const img = lb.querySelector('.lb__img');
    const cap = lb.querySelector('.lb__cap');
    let i = 0;
    let lastFocus = null;
    const show = (n) => {
      i = (n + links.length) % links.length;
      const a = links[i];
      const thumb = a.querySelector('img');
      img.src = a.href;
      img.alt = thumb ? thumb.alt : '';
      cap.textContent = `${a.dataset.caption}  ·  ${i + 1} / ${links.length}`;
    };
    links.forEach((a, n) => a.addEventListener('click', (e) => {
      e.preventDefault();
      lastFocus = a;
      show(n);
      lb.showModal();
    }));
    lb.querySelector('.lb__close').addEventListener('click', () => lb.close());
    lb.querySelector('.lb__prev').addEventListener('click', () => show(i - 1));
    lb.querySelector('.lb__next').addEventListener('click', () => show(i + 1));
    lb.addEventListener('click', (e) => { if (e.target === lb || e.target.classList.contains('lb__fig')) lb.close(); });
    lb.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') show(i - 1);
      if (e.key === 'ArrowRight') show(i + 1);
    });
    lb.addEventListener('close', () => lastFocus?.focus());
    let x0 = null;
    lb.addEventListener('touchstart', (e) => { x0 = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', (e) => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 50) show(dx < 0 ? i + 1 : i - 1);
      x0 = null;
    });
  }

  /* YouTube: load the player only when asked */
  document.querySelectorAll('[data-video]').forEach((box) => {
    const link = box.querySelector('a');
    link.addEventListener('click', (e) => {
      e.preventDefault();
      const f = document.createElement('iframe');
      f.src = `https://www.youtube-nocookie.com/embed/${box.dataset.video}?autoplay=1&rel=0`;
      f.title = box.dataset.title || link.getAttribute('aria-label');
      f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
      f.allowFullscreen = true;
      box.replaceChildren(f);
      f.focus();
    });
  });
})();
