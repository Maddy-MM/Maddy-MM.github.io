(() => {
  const strip = document.querySelector('.project-strip');
  const cards = [...strip.children];
  const [prev, next] = document.querySelectorAll('.slide-tools button');
  let index = 0;
  function update() {
    index = Math.round(strip.scrollLeft / (cards[0].offsetWidth + parseFloat(getComputedStyle(strip).gap)));
    prev.disabled = index <= 0;
    next.disabled = index >= cards.length - 1;
    document.querySelector('.slide-tools span').textContent = (index + 1) + ' / ' + cards.length;
  }
  function go(i) {
    strip.scrollTo({left: cards[i].offsetLeft - cards[0].offsetLeft,
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth'});
  }
  prev.onclick = () => go(index - 1);
  next.onclick = () => go(index + 1);
  strip.addEventListener('scroll', update);
  window.addEventListener('resize', update);
  cards.forEach((card, i) => card.addEventListener('focus', () => {
    if (strip.scrollWidth > strip.clientWidth && index !== i) go(i);
  }));
  update();
})();
