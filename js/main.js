(function () {
  var root = document.documentElement;
  var themeButton = document.querySelector("[data-theme-toggle]");
  var menuButton = document.querySelector("[data-menu-toggle]");
  var nav = document.querySelector("[data-nav]");
  var filters = document.querySelectorAll("[data-filter]");
  var cards = document.querySelectorAll("[data-tags]");
  var empty = document.querySelector("[data-empty]");

  function applyTheme(theme) {
    if (theme === "night") {
      root.setAttribute("data-theme", "night");
    } else {
      root.removeAttribute("data-theme");
    }
    if (themeButton) {
      var night = theme === "night";
      themeButton.setAttribute("aria-pressed", night ? "true" : "false");
      themeButton.setAttribute("aria-label", night ? "Switch to light theme" : "Switch to dark theme");
    }
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", theme === "night" ? "#12110f" : "#f3eee4");
  }

  var stored = null;
  try {
    stored = localStorage.getItem("theme");
  } catch (error) {
    stored = null;
  }
  if (stored === "night" || stored === "light") {
    applyTheme(stored);
  }

  if (themeButton) {
    themeButton.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "night" ? "light" : "night";
      applyTheme(next);
      try {
        localStorage.setItem("theme", next);
      } catch (error) {
        /* Preference stays for this visit only. */
      }
    });
  }

  function setMenu(open) {
    if (!menuButton || !nav) return;
    menuButton.setAttribute("aria-expanded", open ? "true" : "false");
    nav.classList.toggle("is-open", open);
  }

  if (menuButton && nav) {
    menuButton.addEventListener("click", function () {
      setMenu(menuButton.getAttribute("aria-expanded") !== "true");
    });
    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () {
        setMenu(false);
        var id = (link.getAttribute("href") || "").replace("#", "");
        if (sectionIds.indexOf(id) !== -1) {
          pinnedSection = id;
          setActiveSection(id);
          window.clearTimeout(pinTimer);
          pinTimer = window.setTimeout(function () {
            pinnedSection = "";
            updateActiveSection();
          }, 1400);
        }
      });
    });
  }

  function applyFilter(key) {
    var visible = 0;
    cards.forEach(function (card) {
      var tags = (card.getAttribute("data-tags") || "").split(/\s+/);
      var show = key === "all" || tags.indexOf(key) !== -1;
      card.classList.toggle("is-hidden", !show);
      if (show) visible += 1;
    });
    if (empty) empty.hidden = visible !== 0;
  }

  filters.forEach(function (button) {
    button.addEventListener("click", function () {
      filters.forEach(function (item) {
        item.setAttribute("aria-pressed", item === button ? "true" : "false");
      });
      applyFilter(button.getAttribute("data-filter"));
    });
  });

  var sectionIds = ["about", "work", "ai", "experience", "skills", "education", "contact"];
  var navLinks = nav ? nav.querySelectorAll('a[href^="#"]') : [];
  var pinnedSection = "";
  var pinTimer = 0;

  function setActiveSection(id) {
    navLinks.forEach(function (link) {
      var on = link.getAttribute("href") === "#" + id;
      link.classList.toggle("is-active", on);
      if (on) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
  }

  function updateActiveSection() {
    var header = document.querySelector(".site-header");
    var headerHeight = header ? header.offsetHeight : 76;
    if (pinnedSection) {
      var pinned = document.getElementById(pinnedSection);
      if (pinned) {
        var rect = pinned.getBoundingClientRect();
        if (rect.bottom > headerHeight && rect.top < window.innerHeight) {
          setActiveSection(pinnedSection);
          return;
        }
      }
      pinnedSection = "";
    }
    var offset = headerHeight + 28;
    var current = "";
    sectionIds.forEach(function (id) {
      var section = document.getElementById(id);
      if (section && section.getBoundingClientRect().top - offset <= 0) current = id;
    });
    var contact = document.getElementById("contact");
    var maxScroll = document.documentElement.scrollHeight - window.innerHeight;
    if (window.scrollY >= maxScroll - 8 && contact && contact.getBoundingClientRect().top < window.innerHeight * 0.7) {
      current = "contact";
    }
    setActiveSection(current);
  }

  window.addEventListener("scroll", updateActiveSection, { passive: true });
  window.addEventListener("scrollend", function () {
    pinnedSection = "";
    updateActiveSection();
  });
  window.addEventListener("hashchange", updateActiveSection);
  window.addEventListener("resize", updateActiveSection);
  updateActiveSection();
})();
