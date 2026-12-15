/* Zalizman.se — Lightbox Zoom & Gallery Category Filter */
(function () {
  "use strict";

  /* 1. Gallery Category Filter (pics.html) */
  const filterButtons = Array.from(document.querySelectorAll("[data-filter]"));
  const galleryItems = Array.from(document.querySelectorAll("[data-category]"));

  function applyFilter(category) {
    filterButtons.forEach((btn) => {
      const isActive = btn.getAttribute("data-filter") === category;
      btn.classList.toggle("active", isActive);
      btn.setAttribute("aria-pressed", String(isActive));
    });

    galleryItems.forEach((item) => {
      const itemCat = item.getAttribute("data-category");
      const visible = category === "all" || itemCat === category;
      item.classList.toggle("is-hidden", !visible);
    });
  }

  if (filterButtons.length && galleryItems.length) {
    filterButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        applyFilter(btn.getAttribute("data-filter") || "all");
      });
    });
  }

  /* 2. Clickable Lightbox Zoom across all pages */
  const triggers = Array.from(document.querySelectorAll("[data-lightbox]"));
  if (!triggers.length) return;

  const lightbox = document.createElement("div");
  lightbox.className = "lightbox";
  lightbox.setAttribute("role", "dialog");
  lightbox.setAttribute("aria-modal", "true");
  lightbox.setAttribute("aria-label", "Image preview");
  lightbox.innerHTML = `
    <div class="lightbox-dialog">
      <div class="lightbox-stage">
        <img src="" alt="">
      </div>
      <div class="lightbox-bar">
        <div class="lightbox-caption"></div>
        <div class="lightbox-controls">
          <span class="lightbox-counter"></span>
          <button type="button" class="lightbox-btn" data-lb-prev aria-label="Previous image">Prev</button>
          <button type="button" class="lightbox-btn" data-lb-next aria-label="Next image">Next</button>
          <button type="button" class="lightbox-btn" data-lb-close aria-label="Close preview">Close</button>
        </div>
      </div>
    </div>
  `;
  document.body.appendChild(lightbox);

  const stage = lightbox.querySelector(".lightbox-stage");
  const lbImg = lightbox.querySelector(".lightbox-stage img");
  const lbCaption = lightbox.querySelector(".lightbox-caption");
  const lbCounter = lightbox.querySelector(".lightbox-counter");
  const prevBtn = lightbox.querySelector("[data-lb-prev]");
  const nextBtn = lightbox.querySelector("[data-lb-next]");
  const closeBtn = lightbox.querySelector("[data-lb-close]");

  let activeList = [];
  let currentIndex = 0;

  function getVisibleTriggers() {
    return triggers.filter((el) => {
      const fig = el.closest("figure");
      return !fig || !fig.classList.contains("is-hidden");
    });
  }

  function renderLightbox() {
    const el = activeList[currentIndex];
    if (!el) return;

    const img = el.tagName === "IMG" ? el : el.querySelector("img");
    const src = el.getAttribute("data-lightbox-src") || (img ? img.getAttribute("src") : "");
    const alt = img ? img.getAttribute("alt") || "" : "";
    const caption = el.getAttribute("data-caption") || alt;
    const isParchment = el.classList.contains("thumb-parchment");

    lbImg.src = src;
    lbImg.alt = alt;
    lbCaption.textContent = caption;
    stage.classList.toggle("is-parchment", isParchment);

    const multiple = activeList.length > 1;
    lbCounter.textContent = multiple ? `${currentIndex + 1} / ${activeList.length}` : "";
    prevBtn.hidden = !multiple;
    nextBtn.hidden = !multiple;
  }

  function openLightbox(triggerEl) {
    activeList = getVisibleTriggers();
    currentIndex = Math.max(0, activeList.indexOf(triggerEl));
    renderLightbox();
    lightbox.classList.add("is-open");
    document.body.style.overflow = "hidden";
    closeBtn.focus();
  }

  function closeLightbox() {
    lightbox.classList.remove("is-open");
    document.body.style.overflow = "";
  }

  function step(delta) {
    if (activeList.length < 2) return;
    currentIndex = (currentIndex + delta + activeList.length) % activeList.length;
    renderLightbox();
  }

  triggers.forEach((el) => {
    el.setAttribute("tabindex", "0");
    el.setAttribute("role", "button");
    el.addEventListener("click", () => openLightbox(el));
    el.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openLightbox(el);
      }
    });
  });

  prevBtn.addEventListener("click", () => step(-1));
  nextBtn.addEventListener("click", () => step(1));
  closeBtn.addEventListener("click", closeLightbox);

  lightbox.addEventListener("click", (e) => {
    if (e.target === lightbox) closeLightbox();
  });

  document.addEventListener("keydown", (e) => {
    if (!lightbox.classList.contains("is-open")) return;
    if (e.key === "Escape") closeLightbox();
    if (e.key === "ArrowLeft") step(-1);
    if (e.key === "ArrowRight") step(1);
  });
})();
