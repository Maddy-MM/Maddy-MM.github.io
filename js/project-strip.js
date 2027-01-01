(() => {
  const strip = document.querySelector('.project-strip');
  const cards = [...strip.children];
  const [prev, next] = document.querySelectorAll('.slide-tools button');
  const counter = document.querySelector('.slide-tools span');
  const dots = document.createElement('div');
  dots.className = 'project-dots';
  dots.setAttribute('aria-hidden', 'true');
  dots.append(...cards.map(() => document.createElement('span')));
  strip.after(dots);
  const compact = matchMedia('(max-width:720px)');
  let index, step;
  function measure() {
    step = compact.matches ? cards[1].offsetLeft - cards[0].offsetLeft : 0;
    update();
  }
  function update() {
    const current = Math.round(strip.scrollLeft / (step || (cards[0].offsetWidth + parseFloat(getComputedStyle(strip).gap))));
    if (current === index) return;
    index = current;
    prev.disabled = index <= 0;
    next.disabled = index >= cards.length - 1;
    counter.textContent = (index + 1) + ' / ' + cards.length;
    [...dots.children].forEach((dot, i) => dot.classList.toggle('active', i === index));
  }
  function go(i) {
    strip.scrollTo({left: cards[i].offsetLeft - cards[0].offsetLeft,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
  }
  prev.onclick = () => go(index - 1);
  next.onclick = () => go(index + 1);
  strip.addEventListener('scroll', update);
  window.addEventListener('resize', measure);
  const observer = new ResizeObserver(measure);
  function watchSize() {
    if (compact.matches) observer.observe(cards[0]);
    else observer.disconnect();
    measure();
  }
  compact.addEventListener('change', watchSize);
  cards.forEach((card, i) => card.addEventListener('focus', () => {
    if (strip.scrollWidth > strip.clientWidth && index !== i) go(i);
  }));
  watchSize();
})();
