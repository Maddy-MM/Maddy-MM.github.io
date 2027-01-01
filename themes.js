(() => {
  const root = document.documentElement;
  const key = 'portfolio.sky.mode';
  const icons = {
    celestial: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>',
    opaline: '<path d="M20.8 14A9 9 0 0 1 10 3.2 9 9 0 1 0 20.8 14Z"/>'
  };
  const buttons = [...document.querySelectorAll('.intro .resume-link,.sticky-bar-resume')].map(link => {
    const button = document.createElement('button');
    button.className = 'palette';
    button.type = 'button';
    link.before(button);
    return button;
  });
  // A sparse decorative layer. No frame loop or scroll-driven drawing.
  const sky = document.createElement('div');
  sky.id = 'sky-lights';
  sky.setAttribute('aria-hidden','true');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const points = [[4,19],[27,12],[38,75],[54,17],[61,53],[74,8],[94,29],[91,73],
    [15,88],[48,36],[68,89],[97,54],[33,62],[55,6],[82,68],[8,55]];
  points.forEach(([x,y],i)=>{
    const star = document.createElement('i');
    star.style.cssText = 'left:'+x+'%;top:'+y+'%;animation-duration:'+(3.1+i*1.79%5)+'s;animation-delay:-'+(i*1.37)+'s';
    sky.append(star);
  });
  const meteor = document.createElement('b');
  sky.append(meteor);
  const hero = document.querySelector('.intro');
  let visible = true;
  new IntersectionObserver(([entry])=>{
    visible = entry.isIntersecting;
    sky.classList.toggle('offscreen',!visible);
    schedule(true);
  }).observe(hero);
  let timer;
  function schedule(first=false){
    clearTimeout(timer);
    if (motion.matches) { sky.remove(); return }
    if(!sky.isConnected) hero.append(sky);
    if(document.hidden || !visible)return;
    timer=setTimeout(()=>{
      meteor.style.left=(42+Math.random()*55)+'%';
      meteor.style.top=(3+Math.random()*24)+'%';
      meteor.style.setProperty('--angle',(-18-Math.random()*19)+'deg');
      meteor.classList.add('passing');
      schedule();
    },first?4200:14500+Math.random()*19000);
  }
  meteor.onanimationend=()=>meteor.classList.remove('passing');
  motion.addEventListener('change',()=>schedule());
  document.addEventListener('visibilitychange',()=>schedule());

  let choice = root.dataset.theme;
  // Match supporting mobile browsers to the surface at the viewport edge.
  const chromeColor = document.querySelector('meta[name="theme-color"]');
  const sticky = document.querySelector('.sticky-bar');
  function syncChrome(){
    const pinned = sticky.classList.contains('is-visible');
    chromeColor.content = root.dataset.theme === 'celestial'
      ? (pinned ? '#1b2648' : '#0a1026')
      : (pinned ? '#e5eaff' : '#edf1ff');
  }
  new MutationObserver(syncChrome).observe(sticky,{attributes:true,attributeFilter:['class']});

  function apply(){
    const mode = choice;
    root.dataset.theme = mode;
    document.querySelector('link[rel=icon]').href = 'img/mm-' + mode + '.svg';
    const dark = mode==='celestial';
    meteor.classList.remove('passing');
    schedule(true);
    for(const button of buttons){
      button.setAttribute('aria-label',dark ? 'Switch to light mode' : 'Switch to dark mode');
      const switching = button.firstElementChild;
      button.innerHTML = '<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true">'+icons[mode]+'</svg>';
      if(switching && !motion.matches && button.getBoundingClientRect().bottom>0){
        button.firstElementChild.animate([
          {transform:'rotate('+(dark ? -55 : 55)+'deg) scale(.65)',opacity:.35},
          {transform:'none',opacity:1}
        ],{duration:360,easing:'cubic-bezier(.2,.7,.2,1)'});
      }
    }
    syncChrome();
  }
  let transition;
  let revision = 0;
  async function changeTheme(button) {
    const request = ++revision;
    const mark = new Image();
    mark.src = 'img/mm-' + choice + '.svg';
    await mark.decode().catch(() => {});
    if (request !== revision) return;
    transition?.skipTransition();
    const commit = () => {
      if (request !== revision) return;
      apply();
      try {
        localStorage.setItem(key, choice);
      } catch {}
    };
    if (document.startViewTransition && !motion.matches && !document.hidden) {
      // Cover the farthest corner even when the sticky switch is off-centre.
      const rect = button.getBoundingClientRect();
      const x = rect.left + rect.width / 2;
      const y = rect.top + rect.height / 2;
      const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      root.setAttribute('data-revealing', '');
      root.style.setProperty('--reveal-x', x + 'px');
      root.style.setProperty('--reveal-y', y + 'px');
      root.style.setProperty('--reveal-radius', Math.ceil(radius / .86) + 'px');
      const current = document.startViewTransition(commit);
      transition = current;
      await current.finished;
      if (transition === current) {
        transition = undefined;
        root.removeAttribute('data-revealing');
        for (const prop of ['--reveal-x','--reveal-y','--reveal-radius']) root.style.removeProperty(prop);
      }
    } else {
      commit();
    }
  }
  for (const button of buttons) {
    button.onclick = () => {
      choice = choice === 'celestial' ? 'opaline' : 'celestial';
      changeTheme(button);
    };
  }
  document.addEventListener('visibilitychange',()=>document.body.classList.toggle('paused',document.hidden));
  apply();
})();

(() => {
  const enabled = matchMedia('(prefers-reduced-motion:no-preference)');
  const cards = '.project-strip .project-card,.credential,.expertise>div,#languages,.service-list,.awards article,.hobby-card-wrapper,.other-project-card';
  let active, frame, release, touch;
  function clear(){
    cancelAnimationFrame(frame);
    clearTimeout(release);
    active?.classList.remove('is-lit');
    active = touch = null;
  }
  function illuminate(card, x, y){
    if(active !== card) clear();
    active = card;
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--edge-point',(x-rect.left)+'px '+(y-rect.top)+'px');
    card.classList.add('is-lit');
  }
  for(const card of document.querySelectorAll(cards)){
    card.addEventListener('pointerdown', e=>{
      if(!enabled.matches || e.pointerType==='mouse') return;
      clear();
      if(!e.isPrimary) return;
      illuminate(card,e.clientX,e.clientY);
      touch = e;
    });
    card.addEventListener('pointermove', e=>{
      if(!enabled.matches) return;
      if(e.pointerType!=='mouse'){
        if(touch && Math.hypot(e.clientX-touch.clientX,e.clientY-touch.clientY)>10) clear();
        return;
      }
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(()=>illuminate(card,e.clientX,e.clientY));
    });
    card.addEventListener('pointerleave', e=>{
      if(e.pointerType==='mouse') clear();
    });
  }
  window.addEventListener('pointerup', e=>{
    if(e.pointerId===touch?.pointerId) release = setTimeout(clear,90);
  },true);
  window.addEventListener('pointercancel',clear,true);
  window.addEventListener('blur',clear);
  window.addEventListener('scroll',()=>{ if(active) clear(); },{capture:true,passive:true});
  enabled.addEventListener('change',clear);

  // The existing dialog handlers retain focus, keyboard and scroll management.
  for(const [selector,dialog] of [
    ['.project-strip .project-card','.project-modal-dialog'],
    ['#open-other-projects-btn','.other-projects-modal-dialog'],

  ]){
    const panel=document.querySelector(dialog);
    if(!panel) continue;
    for(const trigger of document.querySelectorAll(selector)){
      trigger.addEventListener('click',()=>{
        const bounds=trigger.getBoundingClientRect();
        const x=(bounds.left+bounds.width/2)/innerWidth;
        const y=(bounds.top+bounds.height/2)/innerHeight;
        panel.style.transformOrigin=(x*100)+'% '+(y*100)+'%';
      },true);
    }
  }
})();

(() => {
  const motion = matchMedia('(prefers-reduced-motion:no-preference)');
  // Play once on arrival, without hiding content while JS or images load.
  if(motion.matches){
    const entryMargin = '0px 0px -' + Math.min(100, Math.round(innerHeight * .12)) + 'px 0px';
    const arrivals = new IntersectionObserver(entries=>{
      for(const {target,isIntersecting} of entries){
        if(!isIntersecting) continue;
        arrivals.unobserve(target);
        if(target.tagName==='IMG'){
          if(target.complete && target.naturalWidth) target.classList.add('image-arrival');
          else target.addEventListener('load',()=>target.classList.add('image-arrival'),{once:true});
        } else if (target.matches('.container > *, #achievements')) {
          target.classList.add('divider-arrival');
        } else {
          target.classList.add('section-arrival');
        }
      }
    }, { rootMargin: entryMargin });
    document.querySelectorAll('.portfolio-preview .container > * + *,#achievements,.hobby-media img,.portrait img,.project-modal-img-wrap img,.avatar-modal-img').forEach(node=>arrivals.observe(node));
    if (!CSS.supports('animation-timeline: view()')) {
      document.querySelectorAll('.portfolio-preview h2, .project-strip .project-card, .credential, .expertise > div, #languages, .service-list, .awards article, .hobby-card-wrapper')
        .forEach(node => arrivals.observe(node));
    }

    const metrics = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.intersectionRatio < .5) continue;
        metrics.unobserve(entry.target);
        countUp(entry.target);
      }
    }, { threshold: .5, rootMargin: entryMargin });
    document.querySelectorAll('.credential .numbers b').forEach(node => metrics.observe(node));
  }

  function countUp(node) {
    const original = node.textContent;
    const number = original.match(/[0-9]+(?:[.][0-9]+)?/)?.[0];
    if (!number || !motion.matches) return;
    const value = Number(number);
    const decimals = number.split('.')[1]?.length || 0;
    const start = value >= 2000 && value < 2100 ? Math.floor(value / 10) * 10 : 0;
    const started = performance.now();
    const display = document.createElement('span');
    display.setAttribute('aria-hidden', 'true');
    const accessible = document.createElement('span');
    accessible.className = 'metric-label';
    accessible.textContent = original;
    node.replaceChildren(accessible, display);
    function tick(now) {
      const progress = Math.min(1, Math.max(0, now - started) / 900);
      if (!motion.matches || progress === 1) {
        node.textContent = original;
        return;
      }
      const current = value - (value - start) * (1 - progress) ** 2;
      display.textContent = original.replace(number, current.toFixed(decimals));
      requestAnimationFrame(tick);
    }
    tick(started);
  }

  // Fade the lower edge while content remains below.
  const update = el=>{
    const remaining = el.scrollHeight-el.clientHeight-el.scrollTop;
    el.classList.toggle('more-below',el.clientHeight>0 && remaining>2);
  };
  const resize = new ResizeObserver(entries=>{
    for(const {target} of entries) update(target);
  });
  document.querySelectorAll('.project-modal-content,.other-projects-modal-body,.hobby-overlay-frame').forEach(el=>{
    resize.observe(el);
    el.addEventListener('scroll',()=>update(el),{passive:true});
    el.addEventListener('load',()=>update(el),true);
  });
})();

// Follow the shared viewer's open state without changing its focus or dismissal handlers.
document.addEventListener('DOMContentLoaded',()=>{
  // Reuse skill artwork without duplicating the icon set in each project.
  const skillIcons = new Map();
  document.querySelectorAll('#skills .technology').forEach(skill => {
    skillIcons.set(skill.textContent.trim(), skill.querySelector('img,svg'));
  });
  document.querySelectorAll('.tech-stack-list .tech-chip, .project-strip .tools .tech-chip').forEach(chip => {
    const icon = skillIcons.get(chip.textContent.trim())?.cloneNode(true);
    if (!icon) return;
    icon.classList.add('stack-icon');
    icon.setAttribute('aria-hidden', 'true');
    chip.prepend(icon);
  });
  const viewer=document.querySelector('.lightbox-overlay');
  if(!viewer) return;
  const image=viewer.querySelector('img');
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  let source,zoom;
  document.addEventListener('click',event=>{
    const expand=event.target.closest('.browser-chrome-expand');
    const thumb=expand ? expand.closest('figure')?.querySelector('img') :
      event.target.closest('.main-gallery img,.side-gallery img,.hobby-media img');
    if(thumb) source=thumb;
  },true);

  function animateZoom(){
    const opening=viewer.classList.contains('is-open');
    const previous=zoom?.playState==='running' ? getComputedStyle(image).transform : null;
    zoom?.cancel();
    zoom=undefined;
    if(!source || reduced.matches || !image.naturalWidth) return;
    const from=source.getBoundingClientRect();
    const to=image.getBoundingClientRect();
    if(!from.width || !to.width || !to.height) return;
    const dx=from.left+from.width/2-to.left-to.width/2;
    const dy=from.top+from.height/2-to.top-to.height/2;
    const scale=Math.min(from.width/to.width,from.height/to.height);
    const small='translate('+dx+'px,'+dy+'px) scale('+scale+')';
    zoom=image.animate([
      {transform:previous || (opening ? small : 'none')},
      {transform:opening ? 'none' : small}
    ],{duration:opening ? 320 : 220,easing:opening ? 'cubic-bezier(.2,.75,.2,1)' : 'cubic-bezier(.4,0,.65,1)',fill:'both'});
  }
  new MutationObserver(animateZoom).observe(viewer,{attributes:true,attributeFilter:['class']});
  image.addEventListener('load',()=>{
    if(viewer.classList.contains('is-open') && !zoom) animateZoom();
  });
  reduced.addEventListener('change',()=>zoom?.cancel());
});

// Measure the source only when opening, keeping both directions on the same path.
(() => {
  const source=document.querySelector('.portrait');
  const view=document.querySelector('.portrait-view');
  source.addEventListener('click',()=>{
    const box=source.getBoundingClientRect();
    const x=box.left+box.width/2-innerWidth/2;
    const y=box.top+box.height/2-innerHeight/2;
    const scale=Math.min(box.width/view.offsetWidth,box.height/view.offsetHeight);
    view.style.transition='none';
    view.style.setProperty('--from-photo','translate('+x+'px,'+y+'px) rotate(3deg) scale('+scale+')');
    void view.offsetWidth;
    view.style.removeProperty('transition');
  },true);
})();

document.querySelectorAll('.project-strip .cover,.project-modal-gallery').forEach(frame=>{
  const img=frame.querySelector('img');
  if(img) frame.style.setProperty('--reflection','url("'+img.src+'")');
});

if(matchMedia('(prefers-reduced-motion:no-preference)').matches){
  const skills = new IntersectionObserver(entries=>{
    for(const {target,intersectionRatio} of entries){
      if(intersectionRatio < .3) continue;
      skills.unobserve(target);
      target.classList.add('skills-arrived');
    }
  },{threshold:.3});
  document.querySelectorAll('.expertise > div').forEach(group=>{
    group.querySelectorAll('.technology').forEach((badge,index)=>badge.style.setProperty('--order',index));
    skills.observe(group);
  });
}

// Track only the two destinations linked from the hero and footer.
(() => {
  const links = document.querySelectorAll('nav a:is([href="#projects"],[href="#experience"])');
  const active = new IntersectionObserver(entries => {
    for (const entry of entries) {
      for (const link of links) {
        if (link.hash !== '#' + entry.target.id) continue;
        if (entry.isIntersecting) link.setAttribute('aria-current', 'location');
        else link.removeAttribute('aria-current');
      }
    }
  }, {rootMargin:'-24% 0px -75% 0px'});
  document.querySelectorAll('#projects, #experience').forEach(section => active.observe(section));
})();

// One floating label stays clear of the clipped image frames and sticky bar.
document.addEventListener('DOMContentLoaded', () => {
  const tip = document.createElement('span');
  tip.className = 'control-tip';
  tip.hidden = true;
  tip.setAttribute('aria-hidden','true');
  document.body.append(tip);
  let timer;
  function dismiss(){
    clearTimeout(timer);
    tip.hidden = true;
  }
  for(const button of document.querySelectorAll('button.palette,.copy-email-btn,.copy-phone-btn,.browser-chrome-expand')){
    button.removeAttribute('title');
    function show(){
      dismiss();
      timer = setTimeout(() => {
        const box = button.getBoundingClientRect();
        if(!box.width) return;
        tip.textContent = button.matches('.copy-email-btn') ? 'Copy email' :
          button.matches('.copy-phone-btn') ? 'Copy phone number' : button.getAttribute('aria-label');
        tip.hidden = false;
        const x = box.left + (box.width-tip.offsetWidth)/2;
        tip.style.left = Math.max(8,Math.min(x,document.documentElement.clientWidth-tip.offsetWidth-8))+'px';
        tip.style.top = (box.top > tip.offsetHeight+16 ? box.top-tip.offsetHeight-8 : box.bottom+8)+'px';
      },350);
    }
    button.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse') show()});
    button.addEventListener('focus',()=>{if(button.matches(':focus-visible')) show()});
    for(const event of ['pointerleave','blur','click']) button.addEventListener(event,dismiss);
  }
  window.addEventListener('scroll',dismiss,{capture:true,passive:true});
  window.addEventListener('resize',dismiss);
  document.addEventListener('keydown',dismiss);
});

// Fade the previous photo over its replacement, below the caption and tabs.
(() => {
  const panels = document.querySelector('.hobby-panels-container');
  if (!panels) return;
  const motion = matchMedia('(prefers-reduced-motion:no-preference)');
  const current = () => panels.querySelector('.is-active .hobby-media img');
  let previous = current();
  let layer;
  new MutationObserver(() => {
    const next = current();
    if (!next || next === previous) return;
    const old = previous;
    previous = next;
    layer?.remove();
    if (!motion.matches || !old?.naturalWidth) return;
    const ghost = document.createElement('span');
    layer = ghost;
    ghost.setAttribute('aria-hidden','true');
    ghost.style.cssText = 'position:absolute;inset:0;pointer-events:none;background:center/cover no-repeat';
    ghost.style.backgroundImage = 'url("' + old.currentSrc + '")';
    next.after(ghost);
    const fade = () => {
      if (!ghost.isConnected) return;
      const animation = ghost.animate([{opacity:1},{opacity:0}],{duration:260,easing:'ease-out'});
      animation.onfinish = animation.oncancel = () => ghost.remove();
    };
    if (next.complete) fade();
    else next.decode().then(fade,()=>ghost.remove());
  }).observe(panels,{subtree:true,attributes:true,attributeFilter:['class']});
})();
