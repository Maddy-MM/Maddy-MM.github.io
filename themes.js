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
    const enabled = !motion.matches;
    if(!enabled){sky.remove();return}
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
  // Warm both small SVGs before the first theme change.
  const marks = Object.keys(icons).map(mode => {
    const image = new Image();
    image.src = 'img/mm-' + mode + '.svg';
    return image.decode();
  });
  const marksReady = Promise.allSettled(marks);
  let transition;
  for(const button of buttons)button.onclick=()=>{
    choice=choice==='celestial'?'opaline':'celestial';
    transition?.skipTransition();
    if(document.startViewTransition && !motion.matches && !document.hidden){
      const current = document.startViewTransition(() => marksReady.then(apply));
      transition = current;
      current.finished.then(()=>{
        if(transition===current) transition=undefined;
      });
    }else{
      apply();
    }
    try{localStorage.setItem(key,choice)}catch{}
  };
  document.addEventListener('visibilitychange',()=>document.body.classList.toggle('paused',document.hidden));
  apply();
})();

(() => {
  const enabled = matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)');
  const cards = '.project-strip .project-card,.credential,.expertise>div,#languages,.service-list,.awards article,.hobby-card-wrapper,.other-project-card';
  for(const card of document.querySelectorAll(cards)){
    const copy = card.querySelector('.card-copy');
    let pending;
    card.addEventListener('pointermove', ({clientX,clientY,pointerType})=>{
      if(!enabled.matches || pointerType==='touch') return;
      cancelAnimationFrame(pending);
      pending=requestAnimationFrame(()=>{
        const {left,top}=card.getBoundingClientRect();
        const x=clientX-left;
        const y=copy && clientY-copy.getBoundingClientRect().top;
        card.style.setProperty('--edge-point',x+'px '+(clientY-top)+'px');
        if(copy){
          copy.style.setProperty('--glow-x',x+'px');
          copy.style.setProperty('--glow-y',Math.max(0,y)+'px');
        }
      });
    });
  }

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
    const arrivals = new IntersectionObserver(entries=>{
      for(const {target,isIntersecting} of entries){
        if(!isIntersecting) continue;
        arrivals.unobserve(target);
        if(target.tagName==='IMG'){
          if(target.complete && target.naturalWidth) target.classList.add('image-arrival');
          else target.addEventListener('load',()=>target.classList.add('image-arrival'),{once:true});
        }else target.classList.add('section-arrival');
      }
    });
    document.querySelectorAll('.portfolio-preview section[id],.cover img,.hobby-media img,.portrait img,.project-modal-img-wrap img,.avatar-modal-img').forEach(node=>arrivals.observe(node));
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
    for(const {target,isIntersecting} of entries){
      if(!isIntersecting) continue;
      skills.unobserve(target);
      target.classList.add('skills-arrived');
    }
  },{threshold:.15});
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
  for(const button of document.querySelectorAll('.palette,.copy-email-btn,.copy-phone-btn,.browser-chrome-expand')){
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
