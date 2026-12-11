(() => {
  'use strict';

  const nav = document.querySelector('.quick-nav');
  if (!nav) return;

  const links = Array.from(nav.querySelectorAll('a[href^="#"]'));
  const sections = links
    .map((link) => {
      const id = link.getAttribute('href').slice(1);
      const el = document.getElementById(id);
      return el ? { link, el } : null;
    })
    .filter(Boolean);

  if (!sections.length) return;

  let currentActive = null;
  let ticking = false;

  function setActive(item) {
    if (!item || currentActive === item.link) return;
    currentActive = item.link;

    links.forEach((l) => l.classList.remove('is-active'));
    item.link.classList.add('is-active');

    // Scroll the horizontal nav bar so the active item stays centered/visible
    if (nav.scrollWidth > nav.clientWidth) {
      const targetLeft = item.link.offsetLeft - (nav.clientWidth - item.link.offsetWidth) / 2;
      nav.scrollTo({
        left: Math.max(0, targetLeft),
        behavior: 'smooth',
      });
    }
  }

  function updateActiveOnScroll() {
    ticking = false;
    const header = document.querySelector('.hero');
    const offset = (header ? header.offsetHeight : 80) + 48;

    // If scrolled to the very bottom, activate the last section
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24) {
      setActive(sections[sections.length - 1]);
      return;
    }

    let chosen = sections[0];
    for (const item of sections) {
      const rect = item.el.getBoundingClientRect();
      if (rect.top <= offset) {
        chosen = item;
      } else {
        break;
      }
    }
    setActive(chosen);
  }

  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(updateActiveOnScroll);
      }
    },
    { passive: true }
  );

  window.addEventListener('resize', updateActiveOnScroll, { passive: true });
  updateActiveOnScroll();
})();
