/* =========================================================
   Nimbus Tobacco: site behaviour
   - welcome screen (home page only, once per visit)
   - header background on scroll
   - mobile menu
   - fade between pages
   ========================================================= */
(() => {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- footer year ---------- */
  const yr = document.getElementById('yr');
  if (yr) yr.textContent = new Date().getFullYear();

  /* ---------- welcome screen ---------- */
  const welcome = document.getElementById('welcome');
  if (welcome) {
    let seen = false;
    try { seen = sessionStorage.getItem('nimbus-in') === '1'; } catch (e) {}

    if (seen) {
      welcome.remove();
    } else {
      document.body.style.overflow = 'hidden';

      const enter = document.getElementById('enter');
      enter.focus({ preventScroll: true });
      enter.addEventListener('click', () => {
        welcome.classList.add('gone');
        document.body.style.overflow = '';
        try { sessionStorage.setItem('nimbus-in', '1'); } catch (e) {}
        setTimeout(() => welcome.remove(), 900);
      });
    }
  }

  /* ---------- header ---------- */
  const header = document.getElementById('top');
  const onScroll = () => header.classList.toggle('solid', scrollY > 40);
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- mobile menu ---------- */
  const nav = document.getElementById('nav');
  const menuBtn = document.getElementById('menuBtn');
  function closeMenu() {
    nav.classList.remove('open');
    document.body.style.overflow = '';
    header.classList.remove('menu-open');
    menuBtn.setAttribute('aria-expanded', 'false');
    menuBtn.textContent = 'Menu';
  }
  menuBtn.addEventListener('click', () => {
    const open = !nav.classList.contains('open');
    nav.classList.toggle('open', open);
    document.body.style.overflow = open ? 'hidden' : '';  // stop the page scrolling behind the open menu
    header.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.textContent = open ? 'Close' : 'Menu';
  });
  addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

  /* ---------- fade between pages ---------- */
  document.querySelectorAll('a[href$=".html"]').forEach(a => {
    a.addEventListener('click', e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey || a.target === '_blank') return;
      const href = a.getAttribute('href');
      if (reduce) return;
      e.preventDefault();
      document.body.classList.add('leaving');
      setTimeout(() => { location.href = href; }, 350);
    });
  });
  // coming back with the browser's back button: make sure the page is visible
  addEventListener('pageshow', () => document.body.classList.remove('leaving'));
})();
