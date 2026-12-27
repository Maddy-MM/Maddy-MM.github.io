document.addEventListener("DOMContentLoaded", () => {
  initStickyBar();
  initIntroMotion();
  document.querySelectorAll(".intro, .page-footer").forEach(initPointerGlow);

  initScrollReveal();

  initLightbox();
  initBackToTop();
  initCopyEmail();
  initSkillBars();
  initHobbyTabs();
  initProjectCarousel();
  initProjectModal();
  initOtherProjectsModal();
  initMobileSidebarDrawer();
  initAvatarModal();
  initSmoothNav();
});

function initIntroMotion() {
  const intro = document.querySelector(".intro");
  if (!intro) return;
  const portrait = intro.querySelector(".portrait");
  if (portrait) {
    const tiltMotion = matchMedia("(prefers-reduced-motion: no-preference)");
    const clearTilt = () => portrait.classList.remove("is-tilting");

    function tilt(event) {
      if (!tiltMotion.matches) return;
      const rect = portrait.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width - 0.5;
      const y = (event.clientY - rect.top) / rect.height - 0.5;
      if (Math.abs(x) > 0.5 || Math.abs(y) > 0.5) return clearTilt();
      portrait.style.setProperty("--tilt-x", -y * 18 + "deg");
      portrait.style.setProperty("--tilt-y", x * 18 + "deg");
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

function initLightbox() {
  const overlay = document.createElement("div");
  overlay.className = "lightbox-overlay";
  overlay.innerHTML = `
    <button class="lightbox-close" aria-label="Close image">&times;</button>
    <img src="" alt="" />
  `;
  document.body.appendChild(overlay);

  const overlayImg = overlay.querySelector("img");
  const closeBtn = overlay.querySelector(".lightbox-close");

  let returnFocus;
  function openLightbox(src, alt) {
    returnFocus = document.activeElement;
    overlayImg.src = src;
    overlayImg.alt = alt;
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-label", alt || "Image preview");
    overlay.classList.add("is-open");
    document.body.classList.add("modal-open");
    document.documentElement.classList.add("modal-open");
    document.body.style.overflow = "hidden";
    closeBtn.focus();
  }

  function closeLightbox() {
    overlay.classList.remove("is-open");
    if (!document.querySelector(".project-modal-overlay.is-open")) {
      document.body.classList.remove("modal-open");
      document.documentElement.classList.remove("modal-open");
    }
    returnFocus?.focus({ preventScroll: true });
    document.body.style.overflow = "";
    setTimeout(() => {
      if (!overlay.classList.contains("is-open")) {
        overlayImg.src = "";
      }
    }, 300);
  }

  document.querySelectorAll(".main-gallery img, .side-gallery img, .hobby-media img").forEach((img) => {
    img.addEventListener("click", () => openLightbox(img.src, img.alt));
  });

  document.querySelectorAll(".browser-chrome-expand").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      const figure = btn.closest("figure");
      const img = figure ? figure.querySelector("img") : null;
      if (img) openLightbox(img.src, img.alt);
    });
  });

  closeBtn.addEventListener("click", closeLightbox);
  overlay.addEventListener("click", (e) => {
    if (e.target === overlay) closeLightbox();
  });
  document.addEventListener("keydown", (e) => {
    if (!overlay.classList.contains("is-open")) return;
    e.stopImmediatePropagation();
    if (e.key === "Tab") e.preventDefault();
    if (e.key === "Escape") closeLightbox();
  });
}

function initBackToTop() {
  const btn = document.createElement("button");
  btn.className = "back-to-top";
  btn.setAttribute("aria-label", "Back to top");
  btn.innerHTML = "&uarr;";
  document.body.appendChild(btn);

  let ticking = false;
  window.addEventListener(
    "scroll",
    () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          if (window.scrollY > 500) {
            btn.classList.add("is-visible");
          } else {
            btn.classList.remove("is-visible");
          }
          ticking = false;
        });
        ticking = true;
      }
    },
    { passive: true }
  );

  btn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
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

  let debounceTimer = null;
  let lastVisible = false;

  const visibilityObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        const shouldShow = !entry.isIntersecting;
        if (shouldShow === lastVisible) return;

        // Debounce: ignore very transient changes (e.g. from browser zoom reflows)
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(() => {
          lastVisible = shouldShow;
          bar.classList.toggle("is-visible", shouldShow);
        }, 60);
      });
    },
    { threshold: 0, rootMargin: "-1px 0px 0px 0px" }
  );
  visibilityObserver.observe(pageHeader);
}

function initSmoothNav() {
  const projectLinks = document.querySelectorAll('a[href="#projects"]');
  projectLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
      e.preventDefault();
      const target = document.getElementById("projects");
      if (target) {
        target.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
        try {
          history.pushState(null, "", "#projects");
        } catch (_) {
          location.hash = "#projects";
        }
      }
    });
  });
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

  btn.addEventListener("click", async (e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(email);
      btn.innerHTML = checkIcon;
      btn.classList.add("is-copied");
      setTimeout(() => {
        btn.innerHTML = copyIcon;
        btn.classList.remove("is-copied");
      }, 1500);
    } catch (err) {
      console.error("Copy failed:", err);
    }
  });

  const phoneLink = document.querySelector('.phone-tag a[href^="tel:"]');
  if (phoneLink) {
    const phone = phoneLink.querySelector("span") ? phoneLink.querySelector("span").textContent.trim() : "";
    if (phone) {
      const phoneBtn = document.createElement("button");
      phoneBtn.className = "copy-phone-btn";
      phoneBtn.type = "button";
      phoneBtn.setAttribute("aria-label", `Copy phone number (${phone})`);
      phoneBtn.setAttribute("title", `Copy ${phone}`);
      phoneBtn.innerHTML = copyIcon;
      phoneLink.appendChild(phoneBtn);

      phoneBtn.addEventListener("click", async (e) => {
        e.preventDefault();
        e.stopPropagation();
        try {
          await navigator.clipboard.writeText(phone);
          phoneBtn.innerHTML = checkIcon;
          phoneBtn.classList.add("is-copied");
          setTimeout(() => {
            phoneBtn.innerHTML = copyIcon;
            phoneBtn.classList.remove("is-copied");
          }, 1500);
        } catch (err) {
          console.error("Copy failed:", err);
        }
      });
    }
  }
}

function initSkillBars() {
  const bars = document.querySelectorAll(".skill-bar-fill");
  if (!bars.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const bar = entry.target;
          bar.classList.add("is-filled");
          observer.unobserve(bar);
        }
      });
    },
    { threshold: 0.3 }
  );

  bars.forEach((bar) => observer.observe(bar));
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
      behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
    setActive(clamped);

    // Ignore scroll-driven detection until the smooth scroll has had
    // time to settle, so it can't second-guess the explicit target.
    programmaticScrollTimeout = setTimeout(() => {
      isProgrammaticScroll = false;
    }, 500);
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
      track.style.scrollBehavior = "smooth";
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
        if (closeBtn) closeBtn.focus();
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

function initScrollReveal() {
  const sections = document.querySelectorAll("main > section:not(.work-section, #projects)");

  sections.forEach((section) => {
    section.classList.add("reveal-section");

    const items = section.querySelectorAll(
      ".timeline-entry"
    );
    items.forEach((item, index) => {
      item.classList.add("reveal-child");
      item.style.setProperty("--reveal-index", index);
    });
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.05, rootMargin: "0px 0px -10px 0px" }
  );

  document
    .querySelectorAll(".reveal-section, .reveal-child")
    .forEach((el) => observer.observe(el));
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

    if (typeof initSkillBars === "function") {
      initSkillBars();
    }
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
