/* easy12138s — minimal interactions (no dependencies) */
(function () {
  var root = document.documentElement;
  root.classList.add("js");

  // Reveal on scroll
  var revealEls = document.querySelectorAll("[data-reveal]");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" }
    );
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  // Cursor spotlight (pointer devices only)
  var finePointer = window.matchMedia("(pointer: fine)").matches;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (finePointer && !reduceMotion) {
    var raf = null;
    window.addEventListener("pointermove", function (e) {
      if (raf) return;
      raf = requestAnimationFrame(function () {
        root.style.setProperty("--mx", e.clientX + "px");
        root.style.setProperty("--my", e.clientY + "px");
        raf = null;
      });
    }, { passive: true });
  }

  // Screenshot lightbox
  var triggers = Array.prototype.slice.call(document.querySelectorAll("[data-lightbox]"));
  if (triggers.length) {
    var overlay = null;
    var overlayImg = null;
    var overlayCap = null;
    var lastTrigger = null;

    function buildOverlay() {
      overlay = document.createElement("div");
      overlay.className = "lightbox";
      overlay.setAttribute("role", "dialog");
      overlay.setAttribute("aria-modal", "true");
      overlay.setAttribute("aria-label", "Screenshot preview");

      var closeBtn = document.createElement("button");
      closeBtn.className = "lightbox-close";
      closeBtn.type = "button";
      closeBtn.textContent = "CLOSE ×";
      closeBtn.setAttribute("aria-label", "关闭大图");

      var figure = document.createElement("figure");
      figure.className = "lightbox-figure";

      overlayImg = document.createElement("img");
      overlayImg.alt = "";
      overlayImg.decoding = "async";

      overlayCap = document.createElement("figcaption");
      overlayCap.className = "lightbox-cap";

      figure.appendChild(overlayImg);
      figure.appendChild(overlayCap);
      overlay.appendChild(closeBtn);
      overlay.appendChild(figure);
      document.body.appendChild(overlay);

      closeBtn.addEventListener("click", closeOverlay);
      overlay.addEventListener("click", function (e) {
        if (e.target === overlay) closeOverlay();
      });
    }

    function openOverlay(trigger) {
      if (!overlay) buildOverlay();
      lastTrigger = trigger;
      var img = trigger.querySelector("img");
      var full = trigger.getAttribute("data-full") || (img && img.currentSrc) || "";
      var caption = trigger.getAttribute("data-caption") || "";
      overlayImg.src = full;
      overlayImg.alt = (img && img.alt) || caption || "ReqRadar screenshot";
      overlayCap.innerHTML = "";
      var capMain = document.createElement("span");
      capMain.textContent = caption;
      var capHint = document.createElement("span");
      capHint.textContent = "ESC / 点击空白关闭";
      overlayCap.appendChild(capMain);
      overlayCap.appendChild(capHint);
      overlay.classList.add("open");
      document.body.classList.add("no-scroll");
      document.documentElement.classList.add("no-scroll");
      var closeBtn = overlay.querySelector(".lightbox-close");
      if (closeBtn) closeBtn.focus();
    }

    function closeOverlay() {
      if (!overlay) return;
      overlay.classList.remove("open");
      document.body.classList.remove("no-scroll");
      document.documentElement.classList.remove("no-scroll");
      overlayImg.removeAttribute("src");
      if (lastTrigger) lastTrigger.focus();
    }

    triggers.forEach(function (trigger) {
      trigger.addEventListener("click", function () { openOverlay(trigger); });
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && overlay && overlay.classList.contains("open")) {
        closeOverlay();
      }
    });
  }
})();
