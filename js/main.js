"use strict";

(function () {
  var prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- mobile nav ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var links = document.querySelector(".nav-links");
  if (toggle && links) {
    toggle.addEventListener("click", function () {
      var open = links.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "Zamknij menu" : "Otwórz menu");
    });
    links.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        links.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Otwórz menu");
      });
    });
    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && links.classList.contains("is-open")) {
        links.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Otwórz menu");
        toggle.focus();
      }
    });
    document.addEventListener("click", function (event) {
      if (!links.classList.contains("is-open") || event.target.closest(".nav")) return;
      links.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.setAttribute("aria-label", "Otwórz menu");
    });
  }

  /* ---------- animated <details> open/close ---------- */
  document.querySelectorAll("details").forEach(function (details) {
    var summary = details.querySelector("summary");
    if (!summary) return;
    var content = details.querySelector(":scope > summary + *");
    var animation = null;
    var isClosing = false;
    var isExpanding = false;

    if (prefersReducedMotion || !content || typeof details.animate !== "function") return;

    summary.addEventListener("click", function (e) {
      e.preventDefault();
      details.style.overflow = "hidden";
      if (isClosing || !details.open) {
        openDetails();
      } else if (isExpanding || details.open) {
        shrink();
      }
    });

    function shrink() {
      isClosing = true;
      var startHeight = details.offsetHeight + "px";
      runAnimation(startHeight, summary.offsetHeight + "px", function () {
        details.open = false;
        isClosing = false;
        details.style.height = details.style.overflow = "";
      });
    }

    function openDetails() {
      details.style.height = details.offsetHeight + "px";
      details.open = true;
      isExpanding = true;
      requestAnimationFrame(function () {
        var endHeight = summary.offsetHeight + content.offsetHeight + "px";
        runAnimation(details.offsetHeight + "px", endHeight, function () {
          isExpanding = false;
          details.style.height = details.style.overflow = "";
        });
      });
    }

    function runAnimation(start, end, onFinish) {
      if (animation) animation.cancel();
      animation = details.animate(
        { height: [start, end] },
        { duration: 260, easing: "ease-out" }
      );
      animation.onfinish = onFinish;
      animation.oncancel = function () { isClosing = false; isExpanding = false; };
    }
  });

  /* ---------- back to top ---------- */
  var toTop = document.querySelector(".to-top");
  if (toTop) {
    var showAt = 480;
    window.addEventListener(
      "scroll",
      function () {
        toTop.classList.toggle("is-visible", window.scrollY > showAt);
      },
      { passive: true }
    );
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: prefersReducedMotion ? "auto" : "smooth" });
    });
  }

  /* ---------- gallery lightbox ---------- */
  var lightbox = document.getElementById("lightbox");
  if (lightbox) {
    var lightboxImg = lightbox.querySelector("img");
    var closeBtn = lightbox.querySelector(".lightbox-close");
    document.querySelectorAll(".photo-open").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var full = btn.getAttribute("data-full") || btn.querySelector("img").src;
        var alt = btn.getAttribute("data-alt") || btn.querySelector("img").alt;
        lightboxImg.src = full;
        lightboxImg.alt = alt;
        lightbox.showModal();
      });
    });
    if (closeBtn) closeBtn.addEventListener("click", function () { lightbox.close(); });
    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) lightbox.close();
    });
    lightbox.addEventListener("close", function () { lightboxImg.removeAttribute("src"); });
  }
})();
