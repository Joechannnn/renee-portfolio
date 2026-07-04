(function () {
  "use strict";

  var docEl = document.documentElement;
  docEl.classList.add("js");

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- page transition (enter) ---------- */
  var overlay = document.querySelector(".transition-overlay");
  if (overlay && !reduceMotion && sessionStorage.getItem("transition") === "1") {
    overlay.classList.add("is-entering");
    overlay.addEventListener("animationend", function () {
      overlay.classList.remove("is-entering");
    });
  }
  sessionStorage.removeItem("transition");

  /* ---------- page transition (leave) ---------- */
  document.addEventListener("click", function (e) {
    if (reduceMotion || !overlay) return;
    var a = e.target.closest("a");
    if (!a) return;
    var href = a.getAttribute("href");
    if (!href || href.charAt(0) === "#" || a.target === "_blank") return;
    if (/^(mailto:|tel:|https?:\/\/)/.test(href)) return;
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;

    e.preventDefault();
    sessionStorage.setItem("transition", "1");
    overlay.classList.add("is-leaving");
    setTimeout(function () { window.location.href = href; }, 430);
  });

  /* ---------- scroll reveal ---------- */
  var revealEls = document.querySelectorAll(".rv");
  if ("IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- count-up stats ---------- */
  function countUp(el) {
    var target = parseFloat(el.getAttribute("data-count"));
    var prefix = el.getAttribute("data-prefix") || "";
    var suffix = el.getAttribute("data-suffix") || "";
    var dur = 1400;
    var start = null;

    function fmt(n) {
      return n.toLocaleString("en-US", { maximumFractionDigits: 0 });
    }

    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = prefix + fmt(target * eased) + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  var counters = document.querySelectorAll("[data-count]");
  if (counters.length) {
    if ("IntersectionObserver" in window && !reduceMotion) {
      var cio = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            countUp(entry.target);
            cio.unobserve(entry.target);
          }
        });
      }, { threshold: 0.4 });
      counters.forEach(function (el) { cio.observe(el); });
    } else {
      counters.forEach(function (el) {
        var prefix = el.getAttribute("data-prefix") || "";
        var suffix = el.getAttribute("data-suffix") || "";
        var target = parseFloat(el.getAttribute("data-count"));
        el.textContent = prefix + target.toLocaleString("en-US") + suffix;
      });
    }
  }

  /* ---------- marquee: duplicate content for seamless loop ---------- */
  var marquee = document.querySelector(".marquee");
  if (marquee && !reduceMotion) {
    marquee.innerHTML += marquee.innerHTML;
  }

  /* ---------- footer year ---------- */
  var yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = new Date().getFullYear();
})();
