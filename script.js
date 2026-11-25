/* arena.js - add with <script src="arena.js"></script> at the bottom of index.html
   (and delete the old features-3d script: the part that starts with
   "const section = document.getElementById('features3d')" up to "// How it Works") */

document.documentElement.classList.add('js');
console.log('arena.js loaded');

/* A. CHOOSE YOUR ARENA: cards fall one after another, grid tilts flat on scroll, mouse tilt + shine */
(function () {
  const grid = document.getElementById('arenaGrid');
  if (!grid) return;
  const cards = grid.querySelectorAll('.Booking-Card');

  const io = new IntersectionObserver((entries) => {
    if (entries[0].isIntersecting) {
      cards.forEach((c, i) => {
        c.style.setProperty('--delay', i * 0.45 + 's');
        c.classList.add('fall');
      });
      io.disconnect();
    }
  }, { threshold: 0.25 });
  io.observe(grid);

  function tilt() {
    const top = grid.getBoundingClientRect().top;
    const p = Math.min(1, Math.max(0, (innerHeight - top) / (innerHeight * 0.9)));
    grid.style.setProperty('--scroll-tilt', 16 * (1 - p) + 'deg');
  }
  addEventListener('scroll', tilt, { passive: true });
  tilt();

  if (matchMedia('(hover: hover)').matches) {
    cards.forEach((card) => {
      const inner = card.querySelector('.Booking-inner');
      card.addEventListener('pointermove', (e) => {
        const b = card.getBoundingClientRect();
        const x = (e.clientX - b.left) / b.width;
        const y = (e.clientY - b.top) / b.height;
        inner.style.setProperty('--tilt-y', (x - 0.5) * 22 + 'deg');
        inner.style.setProperty('--tilt-x', (0.5 - y) * 22 + 'deg');
        inner.style.setProperty('--mx', x * 100 + '%');
        inner.style.setProperty('--my', y * 100 + '%');
      });
      card.addEventListener('pointerleave', () => {
        inner.style.setProperty('--tilt-x', '0deg');
        inner.style.setProperty('--tilt-y', '0deg');
      });
    });
  }
})();

/* B. BOOK THE COURT: each facility page flips away like a book page as you scroll */
(function () {
  const track = document.getElementById('facilityDeck');
  if (!track) return;
  const slides = [...track.querySelectorAll('.p-slide')];
  const dots = [...track.querySelectorAll('#pdots button')];
  const count = document.getElementById('pcount');
  const N = slides.length - 1;

  function deck() {
    const r = track.getBoundingClientRect();
    const total = r.height - innerHeight;
    const p = Math.min(1, Math.max(0, -r.top / total));
    const pos = p * N;

    slides.forEach((s, i) => {
      const t = pos - i;
      let tf, op;
      if (t > 0) {                      // flipping away
        const k = Math.min(1, t);
        tf = `translateX(${-k * 5}%) rotateY(${-k * 105}deg)`;
        op = 1 - Math.max(0, (k - 0.55) / 0.45);
      } else {                          // waiting behind, stacked in depth
        const d = -t;
        tf = `translateZ(${-d * 70}px) translateY(${d * 18}px) scale(${1 - d * 0.03})`;
        op = Math.max(0, 1 - d * 0.2);
      }
      s.style.transform = tf;
      s.style.opacity = op.toFixed(2);
      s.style.zIndex = 100 - i;
      s.style.pointerEvents = (t > -0.5 && t < 0.5) ? 'auto' : 'none';
    });

    const idx = Math.round(pos);
    dots.forEach((d, i) => d.classList.toggle('on', i === idx));
    if (count) count.textContent = '0' + (idx + 1) + ' / 0' + slides.length;
  }

  dots.forEach((d, i) => d.addEventListener('click', () => {
    const r = track.getBoundingClientRect();
    const total = r.height - innerHeight;
    scrollTo({ top: scrollY + r.top + total * (i / N), behavior: 'smooth' });
  }));

  addEventListener('scroll', deck, { passive: true });
  addEventListener('resize', deck);
  deck();
})();
