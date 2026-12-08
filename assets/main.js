/* ==========================================================================
   Your Name - portfolio behaviour
   CSI205TC Networking and Distributed Computing, Question 2
   Vanilla JavaScript only. No dependencies and no network requests.
   ========================================================================== */

(function () {
  "use strict";

  var root = document.documentElement;
  var THEME_KEY = "portfolio-theme";

  // The "js" class lets CSS hide the mobile menu only when JavaScript is ready.
  root.classList.add("js");

  /* ------------------------------------------------------------------------
     Theme: restore the saved preference, otherwise follow the OS setting.
     ---------------------------------------------------------------------- */
  function readSavedTheme() {
    try {
      var saved = window.localStorage.getItem(THEME_KEY);
      return saved === "light" || saved === "dark" ? saved : null;
    } catch (error) {
      return null;
    }
  }

  function saveTheme(theme) {
    try {
      window.localStorage.setItem(THEME_KEY, theme);
    } catch (error) {
      // Private browsing or a blocked storage area: the theme still works for
      // this page view, it simply will not be remembered.
    }
  }

  function systemTheme() {
    if (window.matchMedia && window.matchMedia("(prefers-color-scheme: light)").matches) {
      return "light";
    }
    return "dark";
  }

  function applyTheme(theme, remember) {
    var useLight = theme === "light";

    root.setAttribute("data-theme", useLight ? "light" : "dark");

    var themeToggle = document.getElementById("theme-toggle");
    if (themeToggle) {
      themeToggle.setAttribute("aria-pressed", useLight ? "true" : "false");
      themeToggle.setAttribute("title", useLight ? "Switch to dark theme" : "Switch to light theme");
    }

    var themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute("content", useLight ? "#f4f8fb" : "#07111f");
    }

    if (remember) {
      saveTheme(useLight ? "light" : "dark");
    }
  }

  var savedTheme = readSavedTheme();
  applyTheme(savedTheme || systemTheme(), false);

  /* ------------------------------------------------------------------------
     Mobile navigation
     ---------------------------------------------------------------------- */
  function initNavigation() {
    var header = document.querySelector(".site-header");
    var navToggle = document.querySelector(".nav-toggle");
    var nav = document.getElementById("primary-nav");

    if (!header || !navToggle || !nav) {
      return;
    }

    var navLinks = nav.querySelectorAll("a");
    var mobileQuery = window.matchMedia("(max-width: 880px)");

    function setNavOpen(open, returnFocus) {
      nav.classList.toggle("is-open", open);
      navToggle.setAttribute("aria-expanded", open ? "true" : "false");
      navToggle.setAttribute("aria-label", open ? "Close navigation menu" : "Open navigation menu");

      if (!open && returnFocus) {
        navToggle.focus();
      }
    }

    navToggle.addEventListener("click", function () {
      var isOpen = navToggle.getAttribute("aria-expanded") === "true";
      setNavOpen(!isOpen, false);
    });

    navLinks.forEach(function (link) {
      link.addEventListener("click", function () {
        setNavOpen(false, false);
      });
    });

    document.addEventListener("click", function (event) {
      if (!nav.classList.contains("is-open")) {
        return;
      }
      if (event.target instanceof Element && !event.target.closest(".site-header")) {
        setNavOpen(false, false);
      }
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape" && nav.classList.contains("is-open")) {
        setNavOpen(false, true);
      }
    });

    function handleViewportChange() {
      if (!mobileQuery.matches) {
        setNavOpen(false, false);
      }
    }

    if (typeof mobileQuery.addEventListener === "function") {
      mobileQuery.addEventListener("change", handleViewportChange);
    } else if (typeof mobileQuery.addListener === "function") {
      mobileQuery.addListener(handleViewportChange);
    }

    // Keep the mobile menu open state out of the way when the page is printed.
    window.addEventListener("beforeprint", function () {
      setNavOpen(false, false);
    });
  }

  /* ------------------------------------------------------------------------
     Header shadow after a small amount of scrolling
     ---------------------------------------------------------------------- */
  function initHeaderState() {
    var header = document.querySelector(".site-header");
    if (!header) {
      return;
    }

    var pending = false;

    function updateHeader() {
      header.classList.toggle("is-scrolled", window.scrollY > 12);
      pending = false;
    }

    updateHeader();
    window.addEventListener(
      "scroll",
      function () {
        if (!pending) {
          pending = true;
          window.requestAnimationFrame(updateHeader);
        }
      },
      { passive: true }
    );
  }

  /* ------------------------------------------------------------------------
     Reveal sections on first scroll into view
     ---------------------------------------------------------------------- */
  function initReveal() {
    var items = Array.prototype.slice.call(document.querySelectorAll(".reveal"));
    if (!items.length) {
      return;
    }

    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (!("IntersectionObserver" in window) || reduceMotion) {
      items.forEach(function (item) {
        item.classList.add("is-visible");
      });
      return;
    }

    items.forEach(function (item, index) {
      item.style.setProperty("--reveal-delay", (index % 5) * 55 + "ms");
    });

    root.classList.add("reveal-ready");

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: "0px 0px -7% 0px"
      }
    );

    items.forEach(function (item) {
      observer.observe(item);
    });

    // If the visitor switches on reduced motion later, do not leave content
    // hidden behind a disabled animation.
    var motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    function showAllForReducedMotion() {
      if (motionQuery.matches) {
        items.forEach(function (item) {
          item.classList.add("is-visible");
        });
      }
    }

    if (typeof motionQuery.addEventListener === "function") {
      motionQuery.addEventListener("change", showAllForReducedMotion);
    }
  }

  /* ------------------------------------------------------------------------
     Theme button, storage sync, and OS preference changes
     ---------------------------------------------------------------------- */
  function initThemeControls() {
    var themeToggle = document.getElementById("theme-toggle");
    if (!themeToggle) {
      return;
    }

    themeToggle.addEventListener("click", function () {
      var nextTheme = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      applyTheme(nextTheme, true);
    });

    window.addEventListener("storage", function (event) {
      if (event.key === THEME_KEY && (event.newValue === "light" || event.newValue === "dark")) {
        applyTheme(event.newValue, false);
      }
    });

    if (window.matchMedia) {
      var lightQuery = window.matchMedia("(prefers-color-scheme: light)");
      var followSystem = function () {
        // A saved choice always wins. Without one, follow the current OS theme.
        if (!readSavedTheme()) {
          applyTheme(systemTheme(), false);
        }
      };

      if (typeof lightQuery.addEventListener === "function") {
        lightQuery.addEventListener("change", followSystem);
      } else if (typeof lightQuery.addListener === "function") {
        lightQuery.addListener(followSystem);
      }
    }
  }

  /* ------------------------------------------------------------------------
     Copy the probe command. Clipboard API first, hidden textarea fallback.
     ---------------------------------------------------------------------- */
  function legacyCopy(text) {
    var textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "");
    textarea.setAttribute("aria-hidden", "true");
    textarea.style.position = "fixed";
    textarea.style.top = "-9999px";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();

    var copied = false;
    try {
      copied = document.execCommand("copy");
    } catch (error) {
      copied = false;
    }

    document.body.removeChild(textarea);
    return copied;
  }

  function initCopyButtons() {
    var copyButtons = document.querySelectorAll("[data-copy-target]");

    copyButtons.forEach(function (button) {
      var originalLabel = button.textContent;
      var resetTimer = null;

      button.addEventListener("click", function () {
        var targetId = button.getAttribute("data-copy-target");
        var target = targetId ? document.getElementById(targetId) : null;
        var status = button.closest(".code-block")
          ? button.closest(".code-block").querySelector(".copy-status")
          : null;

        if (!target) {
          return;
        }

        var text = (target.innerText || target.textContent || "").trim();

        function onSuccess() {
          button.textContent = "Copied";
          if (status) {
            status.textContent = "Command copied. Paste it into PowerShell.";
          }
          window.clearTimeout(resetTimer);
          resetTimer = window.setTimeout(function () {
            button.textContent = originalLabel;
          }, 1800);
        }

        function onFailure() {
          var fallbackWorked = legacyCopy(text);
          if (fallbackWorked) {
            onSuccess();
            return;
          }
          button.textContent = "Copy failed";
          if (status) {
            status.textContent = "Select the command, then press Ctrl+C.";
          }
          window.clearTimeout(resetTimer);
          resetTimer = window.setTimeout(function () {
            button.textContent = originalLabel;
          }, 2400);
        }

        if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
          navigator.clipboard.writeText(text).then(onSuccess).catch(onFailure);
        } else {
          onFailure();
        }
      });
    });
  }

  /* ------------------------------------------------------------------------
     Footer year
     ---------------------------------------------------------------------- */
  function initYear() {
    var year = document.getElementById("year");
    if (year) {
      year.textContent = String(new Date().getFullYear());
    }
  }

  function init() {
    initThemeControls();
    initNavigation();
    initHeaderState();
    initReveal();
    initCopyButtons();
    initYear();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
