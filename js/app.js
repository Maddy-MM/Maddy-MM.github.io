document.addEventListener("DOMContentLoaded", () => {
  initStickyBar();
  initIntroMotion();
  document.querySelectorAll(".intro, .page-footer").forEach(initPointerGlow);


  initLightbox();
  initCopyEmail();
  initContactCard();
  initResume();
  initMediaStates();
  initHobbyTabs();
  initProjectCarousel();
  initProjectModal();
  initOtherProjectsModal();
  initMobileSidebarDrawer();
  initAvatarModal();
  initSectionNavigation();
  initMobilePress();
  initMobileDismissal();
});

const mobileLayout = matchMedia("(max-width:720px)");

function initMobileDismissal() {
  const reduced = matchMedia("(prefers-reduced-motion:reduce)");
  const surfaces = document.querySelectorAll(
    ".project-modal-dialog, .other-projects-modal-dialog, .portrait-view, .hobby-overlay-panel, .lightbox-overlay"
  );
  let drag;

  function finish(cancel = false) {
    if (!drag) return;
    const { surface, sheet, distance, start } = drag;
    drag = null;
    if (!distance) return;
    const dismiss = !cancel && (distance >= Math.min(110, innerHeight * .14) ||
      (distance > 45 && performance.now() - start < 240));
    const offset = sheet.style.translate;
    sheet.style.removeProperty("translate");
    if (!reduced.matches && offset) {
      const exit = Math.min(distance * .72, 160) + 32;
      sheet.animate([{ translate:offset }, { translate:dismiss ? "0 " + exit + "px" : "0 0" }],
        { duration:dismiss ? 200 : 230, easing:"cubic-bezier(.2,.75,.25,1)" });
    }
    if (dismiss) surface.querySelector(".project-modal-close,.other-projects-modal-close,.avatar-modal-close,.hobby-overlay-close-btn,.lightbox-close").click();
  }

  function begin(event) {
    finish(true);
    const target = event.target;
    if (!mobileLayout.matches || target.closest("a,button") || window.getSelection()?.toString()) return;
    const surface = event.currentTarget;
    const touch = event.touches?.[0];
    if (event.touches && event.touches.length !== 1) return;
    if (!touch && (event.pointerType !== "mouse" || event.button !== 0 ||
      !target.closest(".project-modal-header,.other-projects-modal-header,.hobby-overlay-header,.portrait-view,.lightbox-overlay"))) return;
    const scroller = target.closest(".project-modal-content,.other-projects-modal-body,.hobby-overlay-frame");
    if (scroller?.scrollTop > 0) return;
    const image = surface.matches(".lightbox-overlay") && surface.querySelector("img");
    if (image && Number(image.style.scale) > 1) return;
    if (!touch) {
      event.preventDefault();
      target.setPointerCapture(event.pointerId);
    }
    const point = touch || event;
    drag = { surface, sheet:image || surface, x:point.clientX, y:point.clientY,
      start:performance.now(), distance:0, mouse:!touch };
  }

  function move(event) {
    if (!drag || drag.mouse !== (event.pointerType === "mouse")) return;
    const point = event.touches?.[0] || event;
    const dx = point.clientX - drag.x;
    const dy = point.clientY - drag.y;
    if (!drag.distance) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 8) return;
      if (dy < Math.abs(dx) * 1.35) return finish(true);
    }
    if (event.touches && (!event.cancelable || event.touches.length !== 1)) return finish(true);
    if (event.cancelable) event.preventDefault();
    drag.distance = Math.max(0, dy);
    if (!reduced.matches) drag.sheet.style.translate = "0 " + Math.min(drag.distance * .72, 160) + "px";
  }

  function bind() {
    finish(true);
    const method = mobileLayout.matches ? "addEventListener" : "removeEventListener";
    for (const surface of surfaces) {
      surface[method]("touchstart", begin, { passive:true });
      surface[method]("touchmove", move, { passive:false });
      surface[method]("touchend", endTouch);
      surface[method]("touchcancel", cancel);
      surface[method]("pointerdown", beginMouse);
      surface[method]("pointermove", moveMouse);
      surface[method]("pointerup", endMouse);
      surface[method]("pointercancel", cancelMouse);
    }
    window[method]("blur", cancel);
  }
  function cancel() { finish(true); }
  function endTouch() { if (drag && !drag.mouse) finish(); }
  function beginMouse(event) { if (event.pointerType === "mouse") begin(event); }
  function moveMouse(event) { if (drag?.mouse) move(event); }
  function endMouse() { if (drag?.mouse) finish(); }
  function cancelMouse() { if (drag?.mouse) cancel(); }
  mobileLayout.addEventListener("change", bind);
  bind();
}

function initMobilePress() {
  const reduced = matchMedia("(prefers-reduced-motion:reduce)");
  let press;

  function clear() {
    if (!press) return;
    press.animation.cancel();
    press = null;
  }

  function start(event) {
    clear();
    if (!event.isPrimary || event.button !== 0) return;
    const target = event.target.closest("button:enabled, a[href], .hobby-media img, .project-modal-gallery img");
    if (!target || target.closest(".section-backdrop, [inert], [aria-disabled=true]")) return;
    const large = target.matches(".project-card, .portrait, img");
    const effect = { opacity: large ? .94 : .86 };
    if (!reduced.matches) effect.scale = large ? .989 : .965;
    const animation = target.animate([{}, effect], {
      duration: 85, easing: "ease-out", fill: "forwards"
    });
    press = { animation, target, effect, id:event.pointerId, x:event.clientX, y:event.clientY };
  }

  function move(event) {
    if (press?.id === event.pointerId && Math.hypot(event.clientX - press.x, event.clientY - press.y) > 9) clear();
  }

  function release(event) {
    if (press?.id !== event.pointerId) return;
    const { target, effect, animation } = press;
    const remaining = Math.max(0, 85 - animation.currentTime);
    const style = getComputedStyle(target);
    const current = { opacity:style.opacity };
    if (effect.scale) current.scale = style.scale;
    clear();
    // Finish even a very short tap, then return to the underlying styles.
    const duration = remaining + 155;
    target.animate([
      { ...current, offset:0 },
      { ...effect, offset:remaining / duration, easing:"ease-out" },
      { offset:1 }
    ], { duration });
  }

  function bind() {
    clear();
    const method = mobileLayout.matches ? "addEventListener" : "removeEventListener";
    for (const [type, handler] of Object.entries({
      pointerdown:start, pointermove:move, pointerup:release, pointercancel:clear
    })) window[method](type, handler, { capture:true, passive:true });
    window[method]("blur", clear);
  }
  mobileLayout.addEventListener("change", bind);
  bind();
}

function initIntroMotion() {
  const intro = document.querySelector(".intro");
  if (!intro) return;
  const portrait = intro.querySelector(".portrait");
  if (portrait) {
    const tiltMotion = matchMedia("(prefers-reduced-motion: no-preference)");
    const clearTilt = () => portrait.classList.remove("is-tilting");

    function tilt(event) {
      if (!tiltMotion.matches) return;
      const strength = mobileLayout.matches ? 9 : 18;
      const rect = portrait.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      if (Math.abs(x) > 0.5 || Math.abs(y) > 0.5) return clearTilt();
      portrait.style.setProperty("--tilt-x", -y * strength + "deg");
      portrait.style.setProperty("--tilt-y", x * strength + "deg");
      portrait.classList.add("is-tilting");
    }

    portrait.addEventListener("pointerdown", tilt);
    portrait.addEventListener("pointermove", tilt);
    portrait.addEventListener("pointerleave", clearTilt);
    portrait.addEventListener("pointercancel", clearTilt);
    portrait.addEventListener("pointerup", clearTilt);
    window.addEventListener("blur", clearTilt);
    tiltMotion.addEventListener("change", clearTilt);
  }
}

function initPointerGlow(surface) {
  const motion = matchMedia("(any-hover: hover) and (prefers-reduced-motion: no-preference)");
  let frame = 0;

  function reset() {
    cancelAnimationFrame(frame);
    surface.classList.remove("is-tracking");
  }

  surface.addEventListener("pointermove", ({ clientX, clientY, pointerType }) => {
    if (!motion.matches || pointerType === "touch") return;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const bounds = surface.getBoundingClientRect();
      surface.style.setProperty("--spot-x", clientX - bounds.left + "px");
      surface.style.setProperty("--spot-y", clientY - bounds.top + "px");
      surface.classList.add("is-tracking");
    });
  });
  surface.addEventListener("pointerleave", reset);
  surface.addEventListener("pointercancel", reset);
  window.addEventListener("blur", reset);
  motion.addEventListener("change", reset);
}

function imageControls(overlay, image) {
  const title = document.createElement("strong");
  title.className = "image-title";
  const tools = document.createElement("div");
  tools.className = "image-tools";
  tools.innerHTML = `
    <button type="button" aria-label="Previous image">‹</button>
    <button type="button" aria-label="Next image">›</button>`;
  tools.firstElementChild.onclick = () => step(-1);
  tools.lastElementChild.onclick = () => step(1);
  const pointers = new Map();
  let scale = 1, x = 0, y = 0, swipe, lastTap;
  let images = [], index = 0;
  title.setAttribute("aria-live", "polite");
  function caption() {
    title.textContent = (images.length > 1 ? (index + 1) + " / " + images.length + " · " : "") + image.alt;
    overlay.setAttribute("aria-label", image.alt || "Image preview");
  }
  function step(direction) {
    if (images.length < 2) return;
    index = (index + direction + images.length) % images.length;
    const item = images[index];
    zoom(1);
    image.src = item.src;
    image.alt = item.alt;
    caption();
    if (!matchMedia("(prefers-reduced-motion:reduce)").matches) {
      image.animate([{opacity:.45, translate:direction * 16 + "px 0"}, {opacity:1, translate:"0 0"}],
        {duration:220, easing:"ease-out"});
    }
  }
  document.addEventListener("keydown", event => {
    if (!overlay.classList.contains("is-open")) return;
    const value = {"+":scale + .5, "=":scale + .5, "-":scale - .5, "0":1}[event.key];
    const direction = event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
    if ((!value && !direction) || event.ctrlKey || event.metaKey || event.altKey) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (direction) step(direction);
    else zoom(value);
  });

  function draw() {
    const limitX = Math.max(0, (image.offsetWidth * scale - overlay.clientWidth) / 2);
    const limitY = Math.max(0, (image.offsetHeight * scale - overlay.clientHeight) / 2 + 76);
    x = Math.max(-limitX, Math.min(limitX, x));
    y = Math.max(-limitY, Math.min(limitY, y));
    image.style.translate = x + "px " + y + "px";
    image.style.scale = scale;
    image.style.cursor = scale > 1 ? "grab" : "zoom-in";
  }
  function zoom(value, cx = 0, cy = 0) {
    const next = Math.min(5, Math.max(1, value));
    x = cx + (x - cx) * next / scale;
    y = cy + (y - cy) * next / scale;
    scale = next;
    if (scale === 1) x = y = 0;
    draw();
  }
  image.addEventListener("dblclick", event => {
    if (event.pointerType === "touch" || event.sourceCapabilities?.firesTouchEvents) return;
    zoom(scale > 1 ? 1 : 2.5, event.clientX - innerWidth / 2, event.clientY - innerHeight / 2);
  });
  image.addEventListener("pointerdown", event => {
    if (event.button !== 0 || pointers.size >= 2) return;
    swipe = pointers.size ? null : event;
    if (!swipe) lastTap = null;
    image.setPointerCapture(event.pointerId);
    pointers.set(event.pointerId, event);
  });
  image.addEventListener("pointerup", event => {
    if (!swipe || swipe.pointerId !== event.pointerId) return;
    const dx = event.clientX - swipe.clientX, dy = event.clientY - swipe.clientY;
    const tap = event.pointerType === "touch" && event.timeStamp - swipe.timeStamp < 260 && Math.hypot(dx, dy) < 10;
    swipe = null;
    if (tap && lastTap && event.timeStamp - lastTap.timeStamp < 320 &&
        Math.hypot(event.clientX - lastTap.clientX, event.clientY - lastTap.clientY) < 32) {
      zoom(scale > 1 ? 1 : 2.5, event.clientX - innerWidth / 2, event.clientY - innerHeight / 2);
      lastTap = null;
      return;
    }
    lastTap = tap ? event : null;
    if (scale === 1 && Math.abs(dx) > Math.max(48, Math.abs(dy) * 1.6)) step(dx < 0 ? 1 : -1);
  });
  image.addEventListener("lostpointercapture", event => pointers.delete(event.pointerId));
  image.addEventListener("pointermove", event => {
    const old = pointers.get(event.pointerId);
    if (!old) return;
    pointers.set(event.pointerId, event);
    const other = [...pointers.values()].find(p => p.pointerId !== event.pointerId);
    if (!other && scale === 1) return;
    x += (event.clientX - old.clientX) / pointers.size;
    y += (event.clientY - old.clientY) / pointers.size;
    if (other) {
      const distance = p => Math.hypot(p.clientX - other.clientX, p.clientY - other.clientY);
      zoom(scale * distance(event) / Math.max(1, distance(old)),
        (event.clientX + other.clientX - innerWidth) / 2,
        (event.clientY + other.clientY - innerHeight) / 2);
    } else draw();
  });
  function sync(source) {
    pointers.clear();
    swipe = lastTap = null;
    if (overlay.classList.contains("is-open")) {
      if (source) {
        images = [...document.querySelectorAll(source.closest(".hobby-media") ?
          ".hobby-media img" : ".main-gallery img, .side-gallery img")];
        index = images.indexOf(source);
      }
      caption();
      overlay.append(title, tools);
      image.draggable = false;
      zoom(1);
    } else if (tools.isConnected) {
      title.remove();
      tools.remove();
      image.removeAttribute("draggable");
      image.style.removeProperty("scale");
      image.style.removeProperty("translate");
    }
  }
  window.addEventListener("resize", () => {
    if (overlay.classList.contains("is-open")) sync();
  });
  return sync;
}

function initLightbox() {
  const overlay = document.createElement("div");
  overlay.className = "lightbox-overlay";
  overlay.innerHTML = `
    <button class="lightbox-close" aria-label="Close image">&times;</button>
    <img alt="" decoding="async" />
  `;
  document.body.appendChild(overlay);

  const overlayImg = overlay.querySelector("img");
  const closeBtn = overlay.querySelector(".lightbox-close");
  const syncControls = imageControls(overlay, overlayImg);
  const status = document.createElement("span");
  status.className = "preview-status";
  status.setAttribute("role", "status");
  overlay.append(status);
  let pending;
  overlayImg.addEventListener("error", () => {
    if (overlayImg.hasAttribute("src")) status.textContent = "Image unavailable";
  });
  new MutationObserver(() => {
    clearTimeout(pending);
    status.textContent = "";
    if (!overlayImg.hasAttribute("src")) return;
    pending = setTimeout(() => {
      status.textContent = !overlayImg.complete ? "Loading image…" :
        overlayImg.naturalWidth ? "" : "Image unavailable";
    }, 180);
  }).observe(overlayImg, {attributes:true, attributeFilter:["src"]});
  overlayImg.addEventListener("load", () => { status.textContent = ""; });

  let returnFocus, previousOverflow;
  function openLightbox(source) {
    const {src, alt} = source;
    previousOverflow = document.body.style.overflow;
    returnFocus = source.closest("figure")?.querySelector(".browser-chrome-expand") || source;
    overlayImg.src = src;
    overlayImg.alt = alt;
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-modal", "true");
    overlay.classList.add("is-open");
    syncControls(source);
    document.body.classList.add("modal-open");
    document.documentElement.classList.add("modal-open");
    document.body.style.overflow = "hidden";
    closeBtn.focus({preventScroll:true});
  }

  function closeLightbox() {
    overlay.classList.remove("is-open");
    syncControls();
    if (!document.querySelector(".project-modal-overlay.is-open")) {
      document.body.classList.remove("modal-open");
      document.documentElement.classList.remove("modal-open");
    }
    returnFocus?.focus({ preventScroll: true });
    document.body.style.overflow = previousOverflow;
    setTimeout(() => {
      if (!overlay.classList.contains("is-open")) {
        overlayImg.removeAttribute("src");
      }
    }, 300);
  }

  document.querySelectorAll(".main-gallery img, .side-gallery img, .hobby-media img").forEach((img) => {
    if (img.closest(".hobby-media")) {
      img.tabIndex = 0;
      img.setAttribute("role", "button");
      img.setAttribute("aria-label", "Enlarge " + img.alt);
      img.addEventListener("keydown", e => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          img.click();
        }
      });
    }
    img.addEventListener("click", () => openLightbox(img));
  });

  document.querySelectorAll(".browser-chrome-expand").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const figure = btn.closest("figure");
      const img = figure ? figure.querySelector("img") : null;
      if (img) openLightbox(img);
    });
  });

  closeBtn.addEventListener("click", closeLightbox);
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) closeLightbox();
  });
  document.addEventListener("keydown", (e) => {
    if (!overlay.classList.contains("is-open")) return;
    e.stopImmediatePropagation();
    if (e.key === "Tab") {
      e.preventDefault();
      const buttons = [...overlay.querySelectorAll("button:enabled:not([hidden])")];
      const i = buttons.indexOf(document.activeElement);
      buttons[(i + (e.shiftKey ? -1 : 1) + buttons.length) % buttons.length].focus();
    }
    if (e.key === "Escape") closeLightbox();
  });
}

function initSectionNavigation() {
  const sections = [...document.querySelectorAll(".intro, .portfolio-preview section[id]:has(h2), #contact")];
  if (sections.length < 3) return;
  const nav = document.createElement("nav");
  nav.className = "section-nav";
  nav.setAttribute("aria-label", "Page sections");
  nav.innerHTML = `
    <div id="section-links"></div>
    <button type="button" class="section-toggle" aria-controls="section-links">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <rect x="3" y="4" width="18" height="16" rx="3"/>
        <path d="M14 4v16"/>
        <path class="panel-fill" d="M14 4h4a3 3 0 0 1 3 3v10a3 3 0 0 1-3 3h-4z"/>
      </svg>
    </button>`;
  const list = nav.firstElementChild;
  const toggle = nav.querySelector("button");
  const backdrop = document.createElement("button");
  backdrop.type = "button";
  backdrop.className = "section-backdrop";
  backdrop.setAttribute("aria-label", "Close section navigation");
  backdrop.addEventListener("click", () => {
    resetMenu();
    lastTrigger.focus({ preventScroll:true });
  });
  nav.prepend(backdrop);
  document.querySelector(".sticky-toggle").before(toggle);
  const mainToggle = toggle.cloneNode(true);
  document.querySelector(".intro .resume-link").before(mainToggle);
  const toggles = [mainToggle, toggle];
  let lastTrigger = mainToggle;
  const wide = matchMedia("(min-width: 1320px) and (min-height: 620px) and (hover:hover)");
  let railEnabled = false;
  let dismissed = false;
  let atTop = scrollY <= 0;
  let selected = location.hash.slice(1);
  let landingPosition;

  function displayMenu(open) {
    list.inert = !open;
    nav.classList.toggle("expanded", open && !wide.matches);
    for (const button of toggles) {
      button.setAttribute("aria-expanded", String(open));
      button.title = open ? "Hide section navigation" : "Show section navigation";
      button.setAttribute("aria-label", button.title);
    }
  }
  function resetMenu() {
    displayMenu(wide.matches && railEnabled);
  }
  for (const button of toggles) {
    button.addEventListener("click", event => {
      lastTrigger = button;
      if (wide.matches) {
        railEnabled = list.inert;
        dismissed = !railEnabled;
      }
      displayMenu(list.inert);
      if (mobileLayout.matches && !list.inert) updateCurrent();
      if (!list.inert && event.detail === 0) list.querySelector("a").focus({ preventScroll: true });
    });
  }
  wide.addEventListener("change", resetMenu);
  document.addEventListener("pointerdown", event => {
    if (mobileLayout.matches && list.inert) return;
    if (!nav.contains(event.target) && !toggles.some(button => button.contains(event.target))) resetMenu();
  });
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && nav.classList.contains("expanded")) {
      resetMenu();
      lastTrigger.focus({ preventScroll: true });
    }
  });

  const links = sections.map(section => {
    const id = section.id || "top";
    const link = document.createElement("a");
    link.href = "#" + id;
    const heading = section.querySelector("h2");
    const label = document.createElement("span");
    label.textContent = id === "top" ? "Back to top" : id === "contact" ? "Contact" : heading.textContent.trim();
    const icon = heading?.querySelector("svg");
    if (icon) link.append(icon.cloneNode(true));
    else {
      const path = id === "top" ? "M5 12l7-7 7 7M12 5v15" : "M2 5h20v14H2zM2 5l10 8L22 5";
      link.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;
    }
    link.append(label);
    list.append(link);
    return link;
  });
  document.body.append(nav);
  resetMenu();

  let currentLink;
  function highlight(link) {
    if (currentLink === link) return;
    currentLink?.removeAttribute("aria-current");
    currentLink = link;
    link.setAttribute("aria-current", "location");
  }
  // Use the same motion and active section for every internal navigation link.
  document.querySelectorAll('.section-nav a, .intro a[href^="#"], .page-footer a[href^="#"]').forEach(link => {
    const index = links.findIndex(item => item.hash === link.hash);
    if (index < 0) return;
    const section = sections[index];
    const id = link.hash.slice(1);
    link.addEventListener("click", event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      resumeTracking();
      selected = id;
      highlight(links[index]);
      resetMenu();
      if (location.hash !== link.hash) {
        const destination = new URL(location.href);
        destination.hash = id;
        history.pushState(null, "", destination);
      }
      const target = section.querySelector("h1,h2");
      target.tabIndex = -1;
      target.focus({ preventScroll: true });
      section.scrollIntoView({ behavior:"instant", block:"start" });
      landingPosition = scrollY;
    });
  });

  function resumeTracking() {
    landingPosition = undefined;
    selected = "";
  }
  function updateCurrent() {
    // Open past the hero, but keep the rail available throughout the return trip.
    const reachedTop = scrollY <= 0;
    if (reachedTop && !atTop) {
      railEnabled = false;
      displayMenu(false);
    } else if (!reachedTop && !dismissed && !railEnabled && sections[0].getBoundingClientRect().bottom <= 1) {
      railEnabled = true;
      if (wide.matches) displayMenu(true);
    }
    atTop = reachedTop;
    if (landingPosition === scrollY) return;
    if (landingPosition !== undefined) resumeTracking();
    const line = innerHeight * .32;
    const bounds = sections.map(section => section.getBoundingClientRect());
    let active = 0;
    bounds.forEach((rect, index) => {
      if (rect.top <= line && rect.top > bounds[active].top) active = index;
    });
    // Keep a chosen column active when two headings share the same row.
    const chosen = sections.findIndex(section => section.id === selected);
    if (chosen >= 0 && bounds[chosen].top >= -80 && bounds[chosen].top < innerHeight * .75 && scrollY > 0) {
      active = chosen;
    } else if (scrollY + innerHeight >= document.documentElement.scrollHeight - 2) {
      active = sections.length - 1;
    }
    highlight(links[active]);
  }
  window.addEventListener("scroll", () => {
    // The phone menu refreshes on open, so it needs no section measurements while hidden.
    if (mobileLayout.matches && list.inert) {
      atTop = scrollY <= 0;
      if (landingPosition !== undefined && landingPosition !== scrollY) resumeTracking();
      return;
    }
    updateCurrent();
  }, { passive: true });
  window.addEventListener("resize", updateCurrent);
  window.addEventListener("hashchange", () => {
    resumeTracking();
    selected = location.hash.slice(1);
    updateCurrent();
  });
  updateCurrent();
}

function initMagneticButtons() {
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  if (window.matchMedia("(hover: none)").matches) return; // skip on touch devices

  const buttons = document.querySelectorAll(".magnetic");
  const strength = 0.35; // how strongly the button follows the cursor (0-1)
  const maxPull = 10; // max px the button can shift

  buttons.forEach((btn) => {
    btn.addEventListener("mousemove", (e) => {
      const rect = btn.getBoundingClientRect();
      const x = e.clientX - (rect.left + rect.width / 2);
      const y = e.clientY - (rect.top + rect.height / 2);

      const pullX = Math.max(-maxPull, Math.min(maxPull, x * strength));
      const pullY = Math.max(-maxPull, Math.min(maxPull, y * strength));

      btn.style.transform = `translate(${pullX}px, ${pullY - 1}px)`;
    });

    btn.addEventListener("mouseleave", () => {
      btn.style.transform = "translate(0, 0)";
    });
  });
}

function initStickyBar() {
  const bar = document.querySelector(".sticky-bar");
  const pageHeader = document.querySelector(".intro");
  if (!bar || !pageHeader) return;

  const toggle = document.createElement("button");
  toggle.type = "button";
  toggle.className = "sticky-toggle";
  toggle.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 15 6-6 6 6"/></svg>';
  const inner = bar.querySelector(".sticky-bar-inner");
  inner.append(toggle);
  let collapsed = false;
  let pastHeader = false;
  let debounceTimer;

  function updateBar() {
    bar.inert = !pastHeader;
    bar.classList.toggle("is-visible", pastHeader && !collapsed);
    bar.classList.toggle("is-collapsed", pastHeader && collapsed);
    for (const item of inner.children) {
      if (item !== toggle) item.inert = collapsed;
    }
    toggle.title = collapsed ? "Show sticky header" : "Hide sticky header";
    toggle.setAttribute("aria-label", toggle.title);
    toggle.setAttribute("aria-expanded", String(!collapsed));
  }
  toggle.addEventListener("click", () => {
    collapsed = !collapsed;
    updateBar();
  });
  updateBar();

  const visibilityObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const shouldShow = !entry.isIntersecting;
        // Debounce: ignore very transient changes (e.g. from browser zoom reflows)
        clearTimeout(debounceTimer);
        if (shouldShow === pastHeader) return;
        debounceTimer = setTimeout(() => {
          pastHeader = shouldShow;
          updateBar();
        }, 60);
      });
    },
    { threshold: 0, rootMargin: "-1px 0px 0px 0px" }
  );
  visibilityObserver.observe(pageHeader);
}

function initCopyEmail() {
  const emailLink = document.querySelector('.email a');
  if (!emailLink) return;

  const copyIcon = `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>`;
  const checkIcon = `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6 9 17l-5-5"/></svg>`;

  const mailtoHref = emailLink.getAttribute("href") || "";
  const email = mailtoHref.replace(/^mailto:/i, "").split("?")[0].trim();
  if (!email) return;

  const btn = document.createElement("button");
  btn.className = "copy-email-btn";
  btn.type = "button";
  btn.setAttribute("aria-label", `Copy email address (${email})`);
  btn.setAttribute("title", `Copy ${email}`);
  btn.innerHTML = copyIcon;

  emailLink.after(btn);

  const note = document.querySelector(".copy-note");
  let timer;
  btn.addEventListener("click", async () => {
    clearTimeout(timer);
    let copied = false;
    try {
      await navigator.clipboard.writeText(email);
      copied = true;
    } catch {
      const range = document.createRange();
      range.selectNodeContents(emailLink);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
    }
    btn.innerHTML = copied ? checkIcon : copyIcon;
    btn.classList.toggle("is-copied", copied);
    note.textContent = copied ? "Email copied" : "Email selected. Copy it manually.";
    note.classList.toggle("success", copied);
    timer = setTimeout(() => {
      btn.innerHTML = copyIcon;
      btn.classList.remove("is-copied");
      note.textContent = "";
      note.classList.remove("success");
    }, copied ? 1900 : 4000);
  });
}

function initContactCard() {
  const card = document.getElementById("contact-card");
  if (!card?.showModal) return;
  const flip = card.querySelector(".card-flip");
  const motion = matchMedia("(prefers-reduced-motion:no-preference)");
  let turning;
  function showSide(profile) {
    card.classList.toggle("show-profile", profile);
    flip.querySelector("span").textContent = profile ? "Contact details" : "Developer profile";
    card.scrollTop = 0;
  }
  flip.onclick = () => {
    if (turning) return;
    const profile = !card.classList.contains("show-profile");
    if (!motion.matches) return showSide(profile);
    const edge = angle => ({ transform:"perspective(1400px) rotateY(" + angle + "deg) scale(.97)" });
    const direction = profile ? 90 : -90;
    turning = card.animate([{transform:"none"}, edge(direction)], {duration:165, easing:"ease-in", fill:"forwards"});
    turning.onfinish = () => {
      turning.cancel();
      showSide(profile);
      turning = card.animate([edge(-direction), {transform:"none"}], {duration:205, easing:"ease-out"});
      turning.onfinish = () => { turning = null; };
    };
  };
  card.addEventListener("close", () => {
    turning?.cancel();
    turning = null;
    showSide(false);
  });
  document.getElementById("open-contact").addEventListener("click", event => {
    if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
    event.preventDefault();
    card.showModal();
    card.scrollTop = 0;
  });
  card.querySelector(".card-close").onclick = () => card.close();
  card.addEventListener("click", event => {
    if (event.target === card) card.close();
  });
}

function initResume() {
  const dialog = document.querySelector("#resume-view");
  if (!dialog?.showModal) return;
  const page = dialog.querySelector("img");
  const status = dialog.querySelector("[role=status]");
  page.onload = () => {
    status.hidden = true;
    page.hidden = false;
  };
  page.onerror = () => {
    status.textContent = "Preview unavailable. Open or download the PDF above.";
    page.removeAttribute("src");
  };
  document.querySelectorAll("[data-resume]").forEach(link => {
    link.addEventListener("click", event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      dialog.showModal();
      dialog.querySelector(".resume-paper").scrollTop = 0;
      if (!page.hasAttribute("src")) {
        status.textContent = "Loading resume…";
        page.src = page.dataset.src;
      }
    });
  });
  dialog.querySelector("button").onclick = () => dialog.close();
  dialog.addEventListener("click", event => {
    if (event.target === dialog) dialog.close();
  });
}

function initMediaStates() {
  for (const image of document.querySelectorAll(".cover img,.hobby-media img,.project-modal-img-wrap img")) {
    const frame = image.parentElement;
    const update = () => {
      frame.classList.toggle("media-pending", !image.complete);
      frame.classList.toggle("media-missing", image.complete && !image.naturalWidth);
    };
    image.addEventListener("load", update);
    image.addEventListener("error", update);
    update();
  }
}

function initProjectCarousel() {
  const track = document.getElementById("project-carousel-track");
  const dotsContainer = document.getElementById("project-carousel-dots");
  if (!track || !dotsContainer) return;

  const cards = Array.from(track.querySelectorAll(".project-card"));
  const dots = Array.from(dotsContainer.querySelectorAll(".carousel-dot"));
  const prevBtn = document.querySelector(".carousel-arrow-prev");
  const nextBtn = document.querySelector(".carousel-arrow-next");
  if (!cards.length) return;

  let activeIndex = 0;
  let isProgrammaticScroll = false;
  let programmaticScrollTimeout;

  function setActive(index) {
    activeIndex = index;
    cards.forEach((card, i) => {
      card.classList.toggle("is-centered", i === index);
    });
    dots.forEach((dot, i) => {
      dot.classList.toggle("is-active", i === index);
      dot.setAttribute("aria-selected", i === index ? "true" : "false");
    });
    if (prevBtn) prevBtn.disabled = index === 0;
    if (nextBtn) nextBtn.disabled = index === cards.length - 1;
  }

  function scrollToCard(index) {
    const clamped = Math.max(0, Math.min(index, cards.length - 1));
    isProgrammaticScroll = true;
    clearTimeout(programmaticScrollTimeout);

    track.scrollTo({
      left: getCardTargetScrollLeft(clamped),
      behavior: "instant",
    });
    setActive(clamped);

    programmaticScrollTimeout = setTimeout(() => {
      isProgrammaticScroll = false;
    }, 0);
  }

  track._scrollToCard = scrollToCard;

  function getCardTargetScrollLeft(index) {
    if (index === 0) return 0;
    const maxScrollLeft = Math.max(0, track.scrollWidth - track.clientWidth);
    if (index === cards.length - 1) return maxScrollLeft;

    const card = cards[index];
    const cardRect = card.getBoundingClientRect();
    const trackRect = track.getBoundingClientRect();
    const cardLeftInContent = cardRect.left - trackRect.left + track.scrollLeft;
    return Math.max(0, Math.min(maxScrollLeft, cardLeftInContent + cardRect.width / 2 - track.clientWidth / 2));
  }

  function detectActiveCard() {
    const currentScroll = track.scrollLeft;
    const maxScrollLeft = Math.max(0, track.scrollWidth - track.clientWidth);

    // Treat edge proximity as authoritative so decorative edge spacing
    // can't leave the carousel one click short of a true first/last state.
    if (currentScroll <= 15) {
      if (activeIndex !== 0) setActive(0);
      return;
    }
    if (currentScroll >= maxScrollLeft - 15) {
      if (activeIndex !== cards.length - 1) setActive(cards.length - 1);
      return;
    }

    let closestIndex = 0;
    let closestDistance = Infinity;

    cards.forEach((_, i) => {
      const target = getCardTargetScrollLeft(i);
      const distance = Math.abs(target - currentScroll);
      if (distance < closestDistance) {
        closestDistance = distance;
        closestIndex = i;
      }
    });

    if (closestIndex !== activeIndex) {
      setActive(closestIndex);
    }
  }

  // Real-time swipe/scroll tracking: automatically focuses active card on swipe
  let scrollRafId = null;
  track.addEventListener(
    "scroll",
    () => {
      if (isProgrammaticScroll) return;
      if (scrollRafId) cancelAnimationFrame(scrollRafId);
      scrollRafId = requestAnimationFrame(() => {
        detectActiveCard();
        scrollRafId = null;
      });
    },
    { passive: true }
  );

  if ("onscrollend" in window) {
    track.addEventListener(
      "scrollend",
      () => {
        if (!isProgrammaticScroll) {
          detectActiveCard();
        }
      },
      { passive: true }
    );
  }

  dots.forEach((dot, i) => {
    dot.addEventListener("click", () => scrollToCard(i));
  });

  if (prevBtn) prevBtn.addEventListener("click", () => scrollToCard(activeIndex - 1));
  if (nextBtn) nextBtn.addEventListener("click", () => scrollToCard(activeIndex + 1));

  // Only fires while the carousel is actually on screen, so arrow keys
  // don't silently move an off-screen carousel while reading elsewhere.
  let isCarouselInView = false;
  const carouselVisibilityObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        isCarouselInView = entry.isIntersecting;
      });
    },
    { threshold: 0.2 }
  );
  carouselVisibilityObserver.observe(track);

  // Global by default (no click/tab needed first), but scoped so it never
  // competes with anything else that already owns these keys:
  //  - Skipped entirely while the project modal is open — its own
  //    Left/Right/Escape handling takes over instead.
  //  - Skipped while typing in a form field (none on this page today,
  //    but keeps this safe if one's ever added).
  //  - Enter defers to native behavior when some other link or button
  //    (Download Resume, a GitHub link, the "Other Projects" toggle) is
  //    the one currently focused, so their own action fires, not ours.
  //  - Space only opens the card when the track itself is explicitly
  //    focused via Tab — left alone by default so it doesn't hijack the
  //    browser's normal Space-to-scroll-page behavior.
  document.addEventListener("keydown", (e) => {
    const key = e.key;
    if (key !== "ArrowLeft" && key !== "ArrowRight" && key !== "Enter" && key !== " ") return;
    if (document.body.classList.contains("modal-open")) return;

    const active = document.activeElement;
    if (active.tagName === "INPUT" || active.tagName === "TEXTAREA" || active.isContentEditable) return;
    if (!isCarouselInView) return;

    const isCardButtonFocused = track.contains(active) && active !== track;
    const isTrackFocused = active === track;
    const isDefaultFocus = active === document.body || active === document.documentElement;
    const isForeignFocus = !isCardButtonFocused && !isTrackFocused && !isDefaultFocus;

    if (key === "ArrowLeft") {
      e.preventDefault();
      scrollToCard(activeIndex - 1);
    } else if (key === "ArrowRight") {
      e.preventDefault();
      scrollToCard(activeIndex + 1);
    } else if (key === "Enter") {
      if (isCardButtonFocused || isForeignFocus) return;
      e.preventDefault();
      cards[activeIndex].click();
    } else if (key === " ") {
      if (!isTrackFocused) return;
      e.preventDefault();
      cards[activeIndex].click();
    }
  });

  let isPointerDown = false;
  let startX = 0;
  let scrollLeftStart = 0;
  let hasDragged = false;

  track.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    isPointerDown = true;
    hasDragged = false;
    startX = e.clientX;
    scrollLeftStart = track.scrollLeft;
  });

  window.addEventListener("pointermove", (e) => {
    if (!isPointerDown) return;
    const dx = e.clientX - startX;
    if (Math.abs(dx) > 6) {
      if (!hasDragged) {
        hasDragged = true;
        track.style.scrollBehavior = "auto";
        track.style.scrollSnapType = "none";
      }
      track.scrollLeft = scrollLeftStart - dx;
    }
  });

  const stopPointerDrag = () => {
    if (!isPointerDown) return;
    isPointerDown = false;
    if (hasDragged) {
      track.style.scrollBehavior = "auto";
      track.style.scrollSnapType = "x mandatory";
      detectActiveCard();
      setTimeout(() => {
        hasDragged = false;
      }, 50);
    }
  };

  window.addEventListener("pointerup", stopPointerDrag);
  window.addEventListener("pointercancel", stopPointerDrag);

  cards.forEach((card) => {
    card.addEventListener(
      "click",
      (e) => {
        if (hasDragged) {
          e.preventDefault();
          e.stopImmediatePropagation();
        }
      },
      true
    );
  });

  setActive(0);
}

// Move the reading surface only, keeping tabs and modal controls stationary.
function mobilePanelSwipe(container, panels, select, contentSelector) {
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let drag, settling, suppressClick = false;
  function start(event) {
    cancel();
    suppressClick = false;
    if (!event.isPrimary || event.button !== 0 ||
        event.target.closest("button,a,.is-overlay-open,.project-modal-header,.project-modal-footer")) return;
    const index = panels.findIndex(panel => panel.classList.contains("is-active"));
    if (index < 0) return;
    const surface = contentSelector ? panels[index].querySelector(contentSelector) : panels[index];
    drag = { id:event.pointerId, index, surface, x:event.clientX, y:event.clientY,
      time:event.timeStamp, distance:0, offset:0 };
  }
  function move(event) {
    if (!drag || event.pointerId !== drag.id) return;
    const dx = event.clientX - drag.x;
    const dy = event.clientY - drag.y;
    if (!suppressClick) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) < 10) return;
      if (Math.abs(dx) < Math.abs(dy) * 1.35) return cancel();
      suppressClick = true;
      settling?.cancel();
      if (event.buttons) container.setPointerCapture(event.pointerId);
    }
    drag.distance = dx;
    const edge = dx > 0 ? drag.index === 0 : drag.index === panels.length - 1;
    const limit = edge ? 12 : 52;
    drag.offset = limit * Math.tanh(dx / 150);
    if (!reduced.matches) drag.surface.style.translate = drag.offset + "px 0";
  }
  function finish(event) {
    if (!drag || (event && event.pointerId !== drag.id)) return;
    const { index, surface, distance, offset, time } = drag;
    drag = null;
    if (!suppressClick) return;
    surface.style.removeProperty("translate");
    const next = index + (distance < 0 ? 1 : -1);
    const threshold = Math.min(76, container.clientWidth * .18);
    const commit = event && panels[next] && panels[index].classList.contains("is-active") &&
      (Math.abs(distance) >= threshold || (Math.abs(distance) >= 34 && event.timeStamp - time < 220));
    if (commit) select(next);
    if (reduced.matches || !mobileLayout.matches) return;
    const incoming = commit ? panels[next] : panels[index];
    const body = contentSelector ? incoming.querySelector(contentSelector) : incoming;
    settling = body.animate([
      { translate:(commit ? -Math.sign(distance) * 32 : offset) + "px 0", opacity:commit ? .72 : 1 },
      { translate:"0 0", opacity:1 }
    ], { duration:commit ? 270 : 190, easing:"cubic-bezier(.2,.78,.25,1)" });
  }
  function cancel() { finish(null); }
  function blockClick(event) {
    if (!suppressClick || !event.detail) return;
    suppressClick = false;
    event.preventDefault();
    event.stopPropagation();
  }
  function preventDrag(event) { if (drag) event.preventDefault(); }
  function bind() {
    cancel();
    settling?.cancel();
    const method = mobileLayout.matches ? "addEventListener" : "removeEventListener";
    for (const [type, listener] of Object.entries({
      pointerdown:start, pointermove:move, pointercancel:cancel, pointerup:finish,
      dragstart:preventDrag, click:blockClick
    })) container[method](type, listener, true);
    window[method]("blur", cancel);
  }
  mobileLayout.addEventListener("change", bind);
  bind();
}

function initProjectModal() {
  const overlay = document.getElementById("project-modal-overlay");
  const cards = Array.from(document.querySelectorAll(".project-card"));
  if (!overlay || !cards.length) return;

  const panels = Array.from(overlay.querySelectorAll(".project-modal-panel"));
  const closeBtn = overlay.querySelector(".project-modal-close");
  const prevBtn = overlay.querySelector(".project-modal-prev");
  const nextBtn = overlay.querySelector(".project-modal-next");
  const panelsContainer = overlay.querySelector(".project-modal-panels");
  const dots = Array.from(overlay.querySelectorAll(".project-modal-dots .carousel-dot"));
  if (!panels.length) return;

  let activePanel = 0;
  let lastFocusedCard = null;

  function showPanel(index, options = {}) {
    const clamped = Math.max(0, Math.min(index, panels.length - 1));
    const changed = clamped !== activePanel;
    const isForward = clamped > activePanel;
    activePanel = clamped;
    overlay.setAttribute("aria-labelledby", "project-name-" + activePanel);

    panels.forEach((panel, i) => {
      const isActive = i === activePanel;
      panel.classList.toggle("is-active", isActive);

      // Animate only the content area, not the whole panel — the header
      // is a position: sticky element with a gradient background, and
      // animating its parent's opacity while it flips from display:none
      // to flex causes a one-frame paint glitch in some browsers (the
      // gradient briefly renders unblended). Keeping the header outside
      // the animated element means it always paints instantly and
      // correctly, and only the body content below it slides in.
      const content = panel.querySelector(".project-modal-content");
      if (content) {
        content.classList.remove("is-entering", "is-entering-reverse");
        if (isActive && changed && !options.skipAnimation) {
          content.classList.add(isForward ? "is-entering" : "is-entering-reverse");
        }
      }
    });
    dots.forEach((dot, i) => {
      dot.classList.toggle("is-active", i === activePanel);
      dot.setAttribute("aria-selected", i === activePanel ? "true" : "false");
    });
    if (prevBtn) prevBtn.disabled = activePanel === 0;
    if (nextBtn) nextBtn.disabled = activePanel === panels.length - 1;
    overlay.querySelectorAll(".modal-footer-prev").forEach((btn) => {
      btn.disabled = activePanel === 0;
    });
    overlay.querySelectorAll(".modal-footer-next").forEach((btn) => {
      btn.disabled = activePanel === panels.length - 1;
    });
    const activeBody = panels[activePanel]?.querySelector(".project-modal-content");
    if (activeBody) activeBody.scrollTop = 0;
    if (panelsContainer) panelsContainer.scrollTop = 0;
    if (changed && overlay.classList.contains("is-open") &&
        (document.activeElement.closest(".project-modal-panel") || document.activeElement === document.body)) {
      activeBody?.focus({ preventScroll: true });
    }
  }

  function openModal(index) {
    // Skip the slide animation on first open — the dialog itself already
    // pops/scales in, and stacking a panel-slide on top of that reads as
    // busy rather than polished.
    showPanel(index, { skipAnimation: true });
    overlay.classList.add("is-open");
    document.body.classList.add("modal-open");
    document.documentElement.classList.add("modal-open");
    if (closeBtn) closeBtn.focus();
  }

  function closeModal() {
    overlay.classList.remove("is-open");
    document.body.classList.remove("modal-open");
    document.documentElement.classList.remove("modal-open");
    const track = document.getElementById("project-carousel-track");
    if (track && typeof track._scrollToCard === "function") {
      track._scrollToCard(activePanel);
    }
    const currentCard = cards[activePanel] || lastFocusedCard;
    if (currentCard) currentCard.focus({ preventScroll: true });
  }

  cards.forEach((card, index) => {
    card.addEventListener("click", (e) => {
      const projectIndex = Number(card.dataset.projectIndex ?? index);
      const isMoreBtn = Boolean(e.target.closest(".project-card-more, .project-card-less"));
      const isFocused = card.classList.contains("is-centered");

      if (isMoreBtn || isFocused) {
        lastFocusedCard = card;
        openModal(projectIndex);
      } else {
        e.preventDefault();
        const track = document.getElementById("project-carousel-track");
        if (track && typeof track._scrollToCard === "function") {
          track._scrollToCard(projectIndex);
        }
      }
    });
  });

  if (closeBtn) closeBtn.addEventListener("click", closeModal);
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) closeModal();
  });
  document.addEventListener("keydown", (e) => {
    if (!overlay.classList.contains("is-open")) return;
    if (e.key === "Escape") closeModal();
    if (e.key === "ArrowLeft") showPanel(activePanel - 1);
    if (e.key === "ArrowRight") showPanel(activePanel + 1);
    if (e.key === "Tab") {
      const focusable = Array.from(
        overlay.querySelectorAll('button, a[href], [tabindex]:not([tabindex="-1"])')
      ).filter((el) => el.offsetParent !== null);
      if (!focusable.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    }
  });

  if (prevBtn) prevBtn.addEventListener("click", () => showPanel(activePanel - 1));
  if (nextBtn) nextBtn.addEventListener("click", () => showPanel(activePanel + 1));

  overlay.querySelectorAll(".modal-footer-prev").forEach((btn) => {
    btn.addEventListener("click", () => showPanel(activePanel - 1));
  });
  overlay.querySelectorAll(".modal-footer-next").forEach((btn) => {
    btn.addEventListener("click", () => showPanel(activePanel + 1));
  });

  dots.forEach((dot, i) => {
    dot.addEventListener("click", () => showPanel(i));
  });

  if (panelsContainer) {
    mobilePanelSwipe(panelsContainer, panels, i => showPanel(i, { skipAnimation:true }), ".project-modal-content");
    let touchStartX = 0;
    let touchStartY = 0;

    panelsContainer.addEventListener(
      "touchstart",
      (e) => {
        touchStartX = e.touches[0].clientX;
        touchStartY = e.touches[0].clientY;
      },
      { passive: true }
    );

    panelsContainer.addEventListener(
      "touchend",
      (e) => {
        if (mobileLayout.matches) return;
        const dx = e.changedTouches[0].clientX - touchStartX;
        const dy = e.changedTouches[0].clientY - touchStartY;
        if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy)) {
          showPanel(activePanel + (dx < 0 ? 1 : -1));
        }
      },
      { passive: true }
    );
  }
}

function initHobbyTabs() {
  const wrapper = document.querySelector(".hobby-card-wrapper");
  const tabs = Array.from(document.querySelectorAll(".hobby-tab-btn"));
  const panels = Array.from(document.querySelectorAll(".hobby-tabpanel"));
  if (!tabs.length || !panels.length) return;

  function closeDescription(panel) {
    panel.classList.remove("is-overlay-open");
    wrapper.classList.remove("has-overlay-open");
    panel.querySelector(".hobby-overlay-panel").setAttribute("aria-hidden", "true");
    panel.querySelector(".hobby-read-more-btn").setAttribute("aria-expanded", "false");
    panel.querySelector(".hobby-body").inert = false;
  }

  function checkReadMoreOverflow() {
    panels.forEach((panel) => {
      if (mobileLayout.matches && !panel.classList.contains("is-active")) return;
      const summary = panel.querySelector(".hobby-summary");
      const btn = panel.querySelector(".hobby-read-more-btn");
      if (!summary || !btn) return;
      const isOverflowing = summary.scrollHeight > summary.clientHeight + 2;
      btn.classList.toggle("is-visible", isOverflowing);
    });
  }

  function switchTab(index) {
    panels.filter(panel => panel.classList.contains("is-overlay-open")).forEach(closeDescription);
    tabs.forEach((tab, i) => {
      const isActive = i === index;
      tab.tabIndex = isActive ? 0 : -1;
      tab.classList.toggle("is-active", isActive);
      tab.setAttribute("aria-selected", isActive ? "true" : "false");
    });
    panels.forEach((panel, i) => {
      panel.classList.toggle("is-active", i === index);
    });
    checkReadMoreOverflow();
  }

  panels.forEach((panel) => {
    const btn = panel.querySelector(".hobby-read-more-btn");
    const overlay = panel.querySelector(".hobby-overlay-panel");
    const closeBtn = panel.querySelector(".hobby-overlay-close-btn");

    if (btn && overlay) {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        btn.setAttribute("aria-expanded", "true");
        panel.querySelector(".hobby-body").inert = true;
        panel.classList.add("is-overlay-open");
        overlay.querySelector(".hobby-overlay-frame").scrollTop = 0;
        if (wrapper) wrapper.classList.add("has-overlay-open");
        overlay.setAttribute("aria-hidden", "false");
        if (closeBtn) closeBtn.focus({ preventScroll:mobileLayout.matches });
      });
    }

    if (closeBtn && overlay) {
      closeBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        closeDescription(panel);
        if (btn) btn.focus();
      });
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    const panel = wrapper.querySelector(".is-overlay-open");
    if (!panel) return;
    e.stopImmediatePropagation();
    closeDescription(panel);
    panel.querySelector(".hobby-read-more-btn").focus();
  });

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => switchTab(index));
    tab.addEventListener("keydown", (e) => {
      if (e.key === "ArrowRight") {
        e.preventDefault();
        const nextIndex = (index + 1) % tabs.length;
        tabs[nextIndex].focus();
        switchTab(nextIndex);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        const prevIndex = (index - 1 + tabs.length) % tabs.length;
        tabs[prevIndex].focus();
        switchTab(prevIndex);
      }
    });
  });

  switchTab(0);
  mobilePanelSwipe(wrapper.querySelector(".hobby-panels-container"), panels, switchTab);
  new ResizeObserver(checkReadMoreOverflow).observe(wrapper);
  document.fonts.ready.then(checkReadMoreOverflow);
}

function initOtherProjectsModal() {
  const triggerBtn = document.getElementById("open-other-projects-btn");
  const overlay = document.getElementById("other-projects-modal-overlay");
  if (!triggerBtn || !overlay) return;

  const closeBtn = document.getElementById("close-other-projects-btn");
  const modalBody = document.getElementById("other-projects-modal-body");

  let lastActiveElement = null;

  function openModal() {
    lastActiveElement = document.activeElement;
    overlay.classList.add("is-open");
    document.body.classList.add("modal-open");
    document.documentElement.classList.add("modal-open");

    if (modalBody) {
      modalBody.scrollTop = 0;
    }

    if (closeBtn) closeBtn.focus();
  }

  function closeModal() {
    if (!overlay.classList.contains("is-open")) return;
    overlay.classList.remove("is-open");
    document.body.classList.remove("modal-open");
    document.documentElement.classList.remove("modal-open");

    if (lastActiveElement && typeof lastActiveElement.focus === "function") {
      lastActiveElement.focus();
    }
  }

  triggerBtn.addEventListener("click", (e) => {
    e.preventDefault();
    openModal();
  });

  if (closeBtn) {
    closeBtn.addEventListener("click", closeModal);
  }

  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) {
      closeModal();
    }
  });

  overlay.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeModal();
    if (e.key !== "Tab") return;
    const lastLink = overlay.querySelector(".other-projects-github-profile-btn");
    if (e.shiftKey && document.activeElement === closeBtn) {
      e.preventDefault();
      lastLink.focus();
    } else if (!e.shiftKey && document.activeElement === lastLink) {
      e.preventDefault();
      closeBtn.focus();
    }
  });
}

function initMobileSidebarDrawer() {
  const sidebar = document.getElementById("page-sidebar");
  const overlay = document.getElementById("sidebar-drawer-overlay");
  const openFab = document.getElementById("open-sidebar-fab");
  const openBanner = document.getElementById("open-sidebar-banner-btn");
  const closeBtn = document.getElementById("sidebar-drawer-close");
  const pageHeader = document.querySelector(".intro");

  if (!sidebar || !overlay) return;

  // Reveal floating trigger pill only when the page header has scrolled out of view
  if (openFab && pageHeader) {
    const fabObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const isHeaderOutOfView = !entry.isIntersecting;
          openFab.classList.toggle("is-visible", isHeaderOutOfView);
        });
      },
      { threshold: 0, rootMargin: "-15px 0px 0px 0px" }
    );
    fabObserver.observe(pageHeader);
  }

  let lastActiveElement = null;

  function openDrawer() {
    lastActiveElement = document.activeElement;
    sidebar.classList.add("is-drawer-open");
    overlay.classList.add("is-visible");
    overlay.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    document.documentElement.classList.add("modal-open");

    if (closeBtn) closeBtn.focus();

  }

  function closeDrawer() {
    if (!sidebar.classList.contains("is-drawer-open")) return;
    sidebar.classList.remove("is-drawer-open");
    overlay.classList.remove("is-visible");
    overlay.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    document.documentElement.classList.remove("modal-open");

    if (lastActiveElement && typeof lastActiveElement.focus === "function") {
      lastActiveElement.focus();
    }
  }

  if (openFab) {
    openFab.addEventListener("click", (e) => {
      e.preventDefault();
      openDrawer();
    });
  }

  if (openBanner) {
    openBanner.addEventListener("click", (e) => {
      e.preventDefault();
      openDrawer();
    });
  }

  if (closeBtn) {
    closeBtn.addEventListener("click", (e) => {
      e.preventDefault();
      closeDrawer();
    });
  }

  overlay.addEventListener("click", () => {
    closeDrawer();
  });

  let touchStartX = 0;
  let touchStartY = 0;

  sidebar.addEventListener(
    "touchstart",
    (e) => {
      if (!sidebar.classList.contains("is-drawer-open") || !e.touches[0]) return;
      touchStartX = e.touches[0].clientX;
      touchStartY = e.touches[0].clientY;
    },
    { passive: true }
  );

  sidebar.addEventListener(
    "touchend",
    (e) => {
      if (!sidebar.classList.contains("is-drawer-open") || !e.changedTouches[0]) return;
      const dx = e.changedTouches[0].clientX - touchStartX;
      const dy = e.changedTouches[0].clientY - touchStartY;
      // If swiped right by more than 50px with predominantly horizontal motion
      if (dx > 50 && Math.abs(dx) > Math.abs(dy)) {
        closeDrawer();
      }
    },
    { passive: true }
  );

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && sidebar.classList.contains("is-drawer-open")) {
      closeDrawer();
    }
  });

  const desktopQuery = window.matchMedia("(min-width: 48rem)");
  if (desktopQuery.addEventListener) {
    desktopQuery.addEventListener("change", (e) => {
      if (e.matches) {
        closeDrawer();
      }
    });
  }
}

function initAvatarModal() {
  const overlay = document.getElementById("avatar-modal-overlay");
  const avatarWrap = document.querySelector(".portrait");

  const closeBtn = document.getElementById("avatar-modal-close-btn");
  const card = document.getElementById("avatar-modal-card");
  if (!overlay) return;

  function openAvatarModal() {
    overlay.classList.add("is-open");
    document.body.classList.add("modal-open");
    document.documentElement.classList.add("modal-open");
    if (closeBtn) closeBtn.focus();
  }

  function closeAvatarModal() {
    overlay.classList.remove("is-open");
    document.body.classList.remove("modal-open");
    document.documentElement.classList.remove("modal-open");
    if (avatarWrap) avatarWrap.focus();
  }

  const trigger = avatarWrap;
  if (trigger) {
    trigger.addEventListener("click", (e) => {
      e.stopPropagation();
      openAvatarModal();
    });
  }

  if (closeBtn) closeBtn.addEventListener("click", closeAvatarModal);

  // Clicking anywhere outside the card closes the modal with smooth transition
  overlay.addEventListener("click", (e) => {
    if (!card || !card.contains(e.target)) {
      closeAvatarModal();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && overlay.classList.contains("is-open")) {
      closeAvatarModal();
    }
  });
}
