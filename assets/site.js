// Hace aparecer las secciones al llegar a ellas con el scroll.
{
  const items = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window)) {
    items.forEach((el) => el.classList.add('is-in'));
  } else {
    const io = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      }
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    items.forEach((el) => io.observe(el));
  }
}

// Barra superior: se esconde al bajar, vuelve al subir y se oscurece sobre la Cara B.
{
  const bar = document.querySelector('.top');
  const dark = document.querySelector('.side-b');
  if (bar) {
    let lastY = window.scrollY;
    let ticking = false;
    const update = () => {
      const y = window.scrollY;
      const h = bar.offsetHeight;
      const goingDown = y > lastY + 4;
      const goingUp = y < lastY - 4;
      if (y < h * 2 || goingUp) bar.classList.remove('is-hidden');
      else if (goingDown && !bar.contains(document.activeElement)) bar.classList.add('is-hidden');
      if (goingDown || goingUp) lastY = y;
      if (dark) {
        const r = dark.getBoundingClientRect();
        bar.classList.toggle('on-dark', r.top <= h / 2 && r.bottom >= h / 2);
      }
      ticking = false;
    };
    window.addEventListener('scroll', () => {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    bar.addEventListener('focusin', () => bar.classList.remove('is-hidden'));
    update();
  }
}
