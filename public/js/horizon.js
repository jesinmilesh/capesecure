/**
 * Cape Secure Solutions — The Digital Horizon of Kanyakumari
 * Cinematic Scroll Storytelling, Signature Animations & Motion Controls
 * Zero dependencies required; uses GPU transforms, IntersectionObserver & Web APIs.
 * Respects prefers-reduced-motion and user Ocean Motion toggle.
 */

(function () {
  "use strict";

  var prefersReducedMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var STORAGE_MOTION_KEY = "kk_ocean_motion_paused";
  var STORAGE_INTRO_KEY = "kk_intro_seen_session";

  function isMotionPaused() {
    return (
      prefersReducedMotion ||
      document.documentElement.classList.contains("motion-paused")
    );
  }

  /* ------------------------------------------------------------------------
     1. OPTIONAL 1.8s CINEMATIC SUNRISE INTRO -> LOGO LIQUID WASH VIDEO
        (Full 8s uncropped playback, skippable, once per session)
     ------------------------------------------------------------------------ */
  function initIntro() {
    var intro = document.getElementById("kkIntro");
    var wash = document.getElementById("kkLogoWash");
    var washVideo = document.getElementById("kkLogoWashVideo");
    if (!intro && !wash) return;

    var seen = false;
    try {
      seen = sessionStorage.getItem(STORAGE_INTRO_KEY) === "1";
    } catch (e) {}

    if (prefersReducedMotion || seen) {
      if (intro) intro.remove();
      if (wash) wash.remove();
      return;
    }

    var finished = false;
    var introTimer = null;
    var safetyTimer = null;

    var markSeen = function () {
      try {
        sessionStorage.setItem(STORAGE_INTRO_KEY, "1");
      } catch (e) {}
    };

    var finishAll = function () {
      if (finished) return;
      finished = true;
      if (introTimer) clearTimeout(introTimer);
      if (safetyTimer) clearTimeout(safetyTimer);
      markSeen();
      if (intro) intro.classList.add("kk-intro-hide");
      if (wash) {
        wash.classList.remove("kk-wash-active");
        wash.classList.add("kk-wash-hide");
      }
      if (washVideo) {
        try { washVideo.pause(); } catch (e) {}
      }
      document.removeEventListener("keydown", onKey);
      setTimeout(function () {
        if (intro && intro.parentNode) intro.parentNode.removeChild(intro);
        if (wash && wash.parentNode) wash.parentNode.removeChild(wash);
      }, 650);
    };

    var startLogoWash = function () {
      if (finished) return;
      if (!wash || !washVideo) {
        finishAll();
        return;
      }
      wash.classList.add("kk-wash-active");
      if (intro) {
        intro.classList.add("kk-intro-hide");
        setTimeout(function () {
          if (intro && intro.parentNode) intro.parentNode.removeChild(intro);
        }, 500);
      }

      washVideo.muted = true;
      washVideo.playsInline = true;
      washVideo.currentTime = 0;
      washVideo.addEventListener("ended", finishAll, { once: true });
      washVideo.addEventListener("error", finishAll, { once: true });

      // Wait for full video to finish; only start safety timer once playback starts
      safetyTimer = setTimeout(finishAll, 20000);
      washVideo.addEventListener("playing", function () {
        if (safetyTimer) clearTimeout(safetyTimer);
        var fullMs = (isFinite(washVideo.duration) && washVideo.duration > 0
          ? Math.ceil(washVideo.duration * 1000)
          : 8000) + 1500;
        safetyTimer = setTimeout(finishAll, fullMs);
      }, { once: true });

      var playPromise = washVideo.play();
      if (playPromise && typeof playPromise.catch === "function") {
        playPromise.catch(finishAll);
      }
    };

    var onKey = function (e) {
      if (e.key === "Escape") finishAll();
    };
    document.addEventListener("keydown", onKey);

    var skipBtns = document.querySelectorAll(".kk-intro-skip");
    skipBtns.forEach(function (btn) {
      btn.addEventListener("click", finishAll);
    });

    if (intro) {
      introTimer = setTimeout(startLogoWash, 1800);
    } else {
      startLogoWash();
    }
  }

  /* ------------------------------------------------------------------------
     2. OCEAN MOTION TOGGLE (Pause / Resume ambient motion)
     ------------------------------------------------------------------------ */
  function initMotionToggle() {
    var saved = false;
    try {
      saved = localStorage.getItem(STORAGE_MOTION_KEY) === "1";
    } catch (e) {}

    if (saved) {
      document.documentElement.classList.add("motion-paused");
    }

    var btn = document.getElementById("motionToggleBtn");
    if (!btn) {
      btn = document.createElement("button");
      btn.type = "button";
      btn.id = "motionToggleBtn";
      btn.className = "motion-toggle-btn";
      btn.setAttribute("aria-label", "Toggle ocean ambient animations");
      btn.innerHTML =
        '<span class="motion-toggle-dot" aria-hidden="true"></span>' +
        '<span class="motion-toggle-label">Motion On</span>';
      document.body.appendChild(btn);
    }

    var label = btn.querySelector(".motion-toggle-label");
    var syncUI = function () {
      var paused = document.documentElement.classList.contains("motion-paused");
      btn.setAttribute("aria-pressed", paused ? "true" : "false");
      if (label) label.textContent = paused ? "Motion Off" : "Motion On";
    };
    syncUI();

    btn.addEventListener("click", function () {
      var paused = document.documentElement.classList.toggle("motion-paused");
      try {
        localStorage.setItem(STORAGE_MOTION_KEY, paused ? "1" : "0");
      } catch (e) {}
      syncUI();
      window.dispatchEvent(
        new CustomEvent("kk:motion-change", { detail: { paused: paused } })
      );
    });
  }

  /* ------------------------------------------------------------------------
     3. OCEAN SCROLL PROGRESS BAR & LIGHTHOUSE BACK-TO-TOP
     ------------------------------------------------------------------------ */
  function initScrollChrome() {
    var bar = document.querySelector(".horizon-progress-bar");
    if (!bar) {
      var wrap = document.createElement("div");
      wrap.className = "horizon-progress";
      wrap.setAttribute("aria-hidden", "true");
      bar = document.createElement("div");
      bar.className = "horizon-progress-bar";
      wrap.appendChild(bar);
      document.body.appendChild(wrap);
    }

    var topBtn = document.getElementById("lighthouseTopBtn");
    if (!topBtn) {
      topBtn = document.createElement("button");
      topBtn.type = "button";
      topBtn.id = "lighthouseTopBtn";
      topBtn.className = "lighthouse-top-btn";
      topBtn.setAttribute("aria-label", "Back to top");
      topBtn.innerHTML =
        '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
        '<path d="M12 19V5"></path><polyline points="5 12 12 5 19 12"></polyline></svg>';
      document.body.appendChild(topBtn);
    }

    topBtn.addEventListener("click", function () {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    });

    var tints = [
      "rgba(255, 183, 3, 0.08)",  // Sunrise
      "rgba(0, 212, 216, 0.08)",  // Turquoise ocean
      "rgba(0, 119, 182, 0.09)",  // Coastal morning
      "rgba(0, 245, 255, 0.06)",  // Digital lighthouse
      "rgba(255, 107, 53, 0.09)", // Golden sunset
      "rgba(188, 212, 230, 0.06)" // Moonlit night
    ];

    var ticking = false;
    var update = function () {
      var scrollTop = window.scrollY || window.pageYOffset || 0;
      var docHeight =
        Math.max(
          document.documentElement.scrollHeight - window.innerHeight,
          1
        );
      var pct = Math.min(100, Math.max(0, (scrollTop / docHeight) * 100));
      bar.style.width = pct.toFixed(1) + "%";

      if (scrollTop > 420) {
        topBtn.classList.add("visible");
      } else {
        topBtn.classList.remove("visible");
      }

      var idx = Math.min(tints.length - 1, Math.floor((pct / 100) * tints.length));
      document.documentElement.style.setProperty("--horizon-tint", tints[idx]);
      ticking = false;
    };

    window.addEventListener(
      "scroll",
      function () {
        if (!ticking) {
          window.requestAnimationFrame(update);
          ticking = true;
        }
      },
      { passive: true }
    );
    update();
  }

  /* ------------------------------------------------------------------------
     4. IN-VIEW TRIGGERS (Three Seas, India Map, Glass Bridge)
     ------------------------------------------------------------------------ */
  function initSignatureReveals() {
    var targets = document.querySelectorAll(
      ".three-seas-stage, .kk-india-map-wrap, .glass-bridge-rail"
    );
    if (!targets.length) return;

    if (prefersReducedMotion || !("IntersectionObserver" in window)) {
      targets.forEach(function (el) {
        el.classList.add("in-view");
      });
      return;
    }

    var obs = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.22 }
    );

    targets.forEach(function (el) {
      obs.observe(el);
    });
  }

  /* ------------------------------------------------------------------------
     5. COASTAL NAVIGATION BOAT JOURNEY (#process)
     ------------------------------------------------------------------------ */
  function initCoastalBoat() {
    var section = document.getElementById("process");
    if (!section) return;
    var progressPath = section.querySelector(".coastal-route-progress");
    var boat = section.querySelector(".coastal-boat");
    var cards = section.querySelectorAll(".workflow-card");
    if (!progressPath || !boat) return;

    var length = 0;
    try {
      length = progressPath.getTotalLength();
      progressPath.style.strokeDasharray = length;
      progressPath.style.strokeDashoffset = length;
    } catch (e) {
      return;
    }

    var updateBoat = function () {
      var rect = section.getBoundingClientRect();
      var vh = window.innerHeight || 800;
      var raw = (vh * 0.78 - rect.top) / (rect.height + vh * 0.35);
      var p = Math.max(0.04, Math.min(1, raw));

      progressPath.style.strokeDashoffset = String(length * (1 - p));
      try {
        var pt = progressPath.getPointAtLength(length * p);
        boat.setAttribute(
          "transform",
          "translate(" + pt.x.toFixed(1) + "," + (pt.y - 10).toFixed(1) + ")"
        );
      } catch (e) {}

      var activeIdx = Math.min(cards.length - 1, Math.floor(p * cards.length));
      cards.forEach(function (c, i) {
        if (i <= activeIdx && p > 0.08) {
          c.classList.add("route-active");
        } else {
          c.classList.remove("route-active");
        }
      });
    };

    window.addEventListener("scroll", updateBoat, { passive: true });
    window.addEventListener("resize", updateBoat, { passive: true });
    updateBoat();
  }

  /* ------------------------------------------------------------------------
     6. LIGHTHOUSE BEAM ILLUMINATING SECURITY ITEMS
     ------------------------------------------------------------------------ */
  function initLighthouseScan() {
    var items = document.querySelectorAll("#security .security-item");
    if (!items.length || prefersReducedMotion) return;

    var idx = 0;
    setInterval(function () {
      if (isMotionPaused() || document.hidden) return;
      items.forEach(function (el) {
        el.classList.remove("beam-lit");
      });
      items[idx].classList.add("beam-lit");
      idx = (idx + 1) % items.length;
    }, 1650);
  }

  /* ------------------------------------------------------------------------
     7. SUBTLE HERO PARALLAX ON DESKTOP
     ------------------------------------------------------------------------ */
  function initHeroParallax() {
    var hero = document.getElementById("hero");
    var img = hero ? hero.querySelector(".hero-scene-image") : null;
    if (!hero || !img || prefersReducedMotion) return;

    var move = function (e) {
      if (isMotionPaused() || window.innerWidth < 900) return;
      var nx = (e.clientX / window.innerWidth - 0.5) * -14;
      var ny = (e.clientY / window.innerHeight - 0.5) * -8;
      img.style.transform =
        "scale(1.03) translate(" + nx.toFixed(1) + "px, " + ny.toFixed(1) + "px)";
    };

    hero.addEventListener("mousemove", move, { passive: true });
    hero.addEventListener("mouseleave", function () {
      img.style.transform = "scale(1.01)";
    });
  }

  /* ------------------------------------------------------------------------
     8. TAB VISIBILITY SAFEGUARD
     ------------------------------------------------------------------------ */
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      document.documentElement.classList.add("tab-hidden");
    } else {
      document.documentElement.classList.remove("tab-hidden");
    }
  });

  document.addEventListener("DOMContentLoaded", function () {
    initIntro();
    initMotionToggle();
    initScrollChrome();
    initSignatureReveals();
    initCoastalBoat();
    initLighthouseScan();
    initHeroParallax();
  });
})();
