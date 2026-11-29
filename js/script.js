/* =====================================================================
   Portfolio – script.js

   PART A – load data/portfolio.json and build the page from it
     JSON → fetch() → check response.ok → response.json() → render
   PART B – interactive features (at least 4 are required)
     1. Dark / light theme toggle (remembered with localStorage)
     2. Mobile menu
     3. Active navigation while scrolling
     4. Back to top (floating button + footer link)
   ===================================================================== */

"use strict";

const DATA_URL = "data/portfolio.json"; // relative path: works on GitHub Pages


/* ============ HELPERS ============ */

/** createEl("p", "work-desc", "Hello") → <p class="work-desc">Hello</p>
 *  textContent (not innerHTML) shows JSON text as plain text. */
function createEl(tag, className, text) {
  const element = document.createElement(tag);
  if (className) {
    element.className = className;
  }
  if (text !== undefined) {
    element.textContent = text;
  }
  return element;
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Links to other websites open in a new tab, safely. */
function makeExternal(link, url) {
  if (/^https?:\/\//.test(url)) {
    link.target = "_blank";
    link.rel = "noopener noreferrer";
  }
}

/** Put an image in a photo box. If it fails, show the labelled box instead. */
function fillPhoto(box, src, alt) {
  box.textContent = "";
  if (!src) {
    box.classList.add("is-missing");
    return;
  }
  const img = document.createElement("img");
  img.src = src;
  img.alt = alt || "";
  img.addEventListener("error", function () {
    img.remove();
    box.classList.add("is-missing");
  });
  box.appendChild(img);
}

// Japanese numerals for the skill tags (PARAM / 壱, 弐, 参 ...)
const JP_NUMBERS = ["壱", "弐", "参", "肆", "伍", "陸", "漆", "捌", "玖", "拾"];


/* =====================================================================
   PART A – RENDERING
   ===================================================================== */

function renderPersonalInfo(info) {
  // Every element with data-field="x" gets personalInfo.x
  // (the nickname appears in the header, hero and footer)
  document.querySelectorAll("[data-field]").forEach(function (element) {
    const value = info[element.dataset.field];
    element.textContent = value === undefined ? "" : value;
  });

  document.title = info.nickname + " — Portfolio";

  // Photos: data-image="portrait" gets personalInfo.images.portrait, etc.
  const images = info.images || {};
  document.querySelectorAll("[data-image]").forEach(function (box) {
    const image = images[box.dataset.image] || {};
    fillPhoto(box, image.src, image.alt);
  });

  // Call-to-action button
  const cta = info.cta || { text: "view my work", link: "#work" };
  document.getElementById("hero-cta-text").textContent = cta.text;
  document.getElementById("hero-cta").href = cta.link;

  // Circular badge text: "STUDENT · DEVELOPER · DREAMER ·"
  const words = info.badgeWords || [];
  document.getElementById("badge-text").textContent = words.join(" · ") + " ·";

  renderGoals(info.goals || []);
  renderInterests(info.interests || []);
}

function renderGoals(goals) {
  const list = document.getElementById("goals-list");
  list.textContent = "";

  goals.forEach(function (goal) {
    const item = createEl("li", goal.done ? "goal is-done" : "goal");
    const mark = createEl("span", "goal-mark", goal.done ? "✕" : "○");
    mark.setAttribute("aria-hidden", "true");
    item.appendChild(mark);
    item.appendChild(createEl("span", "", goal.text));
    if (goal.done) {
      item.appendChild(createEl("span", "sr-only", " (done)"));
    }
    list.appendChild(item);
  });
}

function renderInterests(interests) {
  const list = document.getElementById("interests-list");
  list.textContent = "";

  interests.forEach(function (interest) {
    list.appendChild(createEl("li", "chip", "✦ " + interest));
  });
}

function renderSkills(note, categories) {
  document.getElementById("skills-note").textContent = note || "";

  const grid = document.getElementById("skills-list");
  grid.textContent = "";

  // One column per category...
  categories.forEach(function (category, index) {
    const group = createEl("article", "skill-group");
    const jp = JP_NUMBERS[index] || String(index + 1);
    group.appendChild(createEl("p", "skill-tag", "PARAM / " + jp));
    group.appendChild(createEl("h3", "skill-cat", category.category));

    // ...one row per skill
    category.items.forEach(function (skill) {
      const level = Math.min(100, Math.max(0, Number(skill.level) || 0));

      const row = createEl("div", "skill");
      const top = createEl("div", "skill-top");
      top.appendChild(createEl("span", "skill-name", skill.name));

      const number = createEl("span", "skill-level", String(level));
      number.appendChild(createEl("small", "", "%"));
      top.appendChild(number);
      row.appendChild(top);

      // 10 segments; one lights up per 10%
      const meter = createEl("div", "meter");
      meter.setAttribute("aria-hidden", "true"); // the % text already says it
      const litCount = Math.round(level / 10);
      for (let i = 0; i < 10; i = i + 1) {
        const seg = createEl("span", i < litCount ? "seg on" : "seg");
        meter.appendChild(seg);
      }
      row.appendChild(meter);

      group.appendChild(row);
    });

    grid.appendChild(group);
  });
}

function renderProjects(projects) {
  const grid = document.getElementById("projects-list");
  grid.textContent = "";

  // One <article> per project. CSS places them in the collage pattern.
  projects.forEach(function (project, index) {
    const card = createEl("article", "work-card");

    const photo = createEl("div", "photo work-img");
    photo.dataset.placeholder = "project " + (index + 1);
    fillPhoto(photo, project.image, project.imageAlt);
    card.appendChild(photo);

    card.appendChild(createEl("h3", "work-name", project.title));
    card.appendChild(createEl("p", "work-desc", project.description));
    card.appendChild(createEl("p", "work-tech", (project.technologies || []).join(" / ")));

    const link = createEl("a", "work-link", "VIEW PROJECT →");
    link.href = project.link;
    link.setAttribute("aria-label", "View project: " + project.title);
    makeExternal(link, project.link);
    card.appendChild(link);

    grid.appendChild(card);
  });
}

function renderEducation(records) {
  const list = document.getElementById("education-list");
  list.textContent = "";

  records.forEach(function (record) {
    // "Present" as the end year marks the current school (solid red year)
    const isCurrent = String(record.endYear).toLowerCase() === "present";
    const card = createEl("article", isCurrent ? "record is-current" : "record");

    const year = createEl("p", "record-year", String(record.startYear));
    year.setAttribute("aria-hidden", "true"); // the full years are in the meta line
    card.appendChild(year);

    const body = createEl("div", "record-body");
    const meta = createEl("p", "record-meta", record.startYear + " — " + record.endYear);
    if (isCurrent) {
      meta.appendChild(createEl("span", "now-tag", "現在 · NOW"));
    }
    body.appendChild(meta);
    body.appendChild(createEl("h3", "record-school", record.institution));
    body.appendChild(createEl("p", "record-program", record.program));
    body.appendChild(createEl("p", "record-desc", record.description));
    card.appendChild(body);

    list.appendChild(card);
  });
}

function renderContact(contact, socialLinks) {
  document.getElementById("contact-message").textContent = contact.message || "";
  document.getElementById("contact-email").textContent = contact.email;
  document.getElementById("email-link").href = "mailto:" + contact.email;
  document.getElementById("mail-cta").href = "mailto:" + contact.email;

  // Social rows go after the email row. Remove old ones first.
  const list = document.getElementById("contact-list");
  list.querySelectorAll(".social-item").forEach(function (old) {
    old.remove();
  });

  socialLinks.forEach(function (social) {
    const item = createEl("li", "social-item");
    const link = createEl("a", "contact-row");
    link.href = social.url;
    makeExternal(link, social.url);
    link.appendChild(createEl("span", "row-label", social.label.toUpperCase()));
    link.appendChild(createEl("span", "", social.handle || "visit"));
    const arrow = createEl("span", "", " ↗");
    arrow.setAttribute("aria-hidden", "true");
    link.appendChild(arrow);
    item.appendChild(link);
    list.appendChild(item);
  });
}

function renderPortfolio(data) {
  renderPersonalInfo(data.personalInfo);
  renderSkills(data.skillsNote, data.skills || []);
  renderProjects(data.projects || []);
  renderEducation(data.education || []);
  renderContact(data.contact || {}, data.socialLinks || []);
  document.getElementById("year").textContent = new Date().getFullYear();
}


/* ============ LOADING AND ERROR STATES ============ */

function showLoaded() {
  document.getElementById("status").hidden = true;
  document.body.classList.remove("is-loading");
}

function showError() {
  const status = document.getElementById("status");
  status.textContent = "Sorry, the portfolio could not be loaded. Please refresh the page. " +
    "(If you opened index.html straight from your computer, use a local server such as VS Code Live Server.)";
  status.classList.add("is-error");
  status.setAttribute("role", "alert");
  document.body.classList.remove("is-loading");
  document.body.classList.add("is-error");
}

async function loadPortfolio() {
  try {
    const response = await fetch(DATA_URL);          // 1. ask for the file
    if (!response.ok) {                              // 2. stop if it failed (e.g. 404)
      throw new Error("HTTP " + response.status);
    }
    const data = await response.json();              // 3. JSON text → object
    renderPortfolio(data);                           // 4. build the page
    showLoaded();
    setupAfterLoad();
  } catch (error) {
    console.error("Portfolio failed to load:", error);
    showError();
  }
}


/* =====================================================================
   PART B – FEATURES
   ===================================================================== */

/* ---------- 1. Theme toggle ---------- */

const THEME_KEY = "portfolio-theme";

function applyTheme(theme) {
  const button = document.getElementById("theme-toggle");
  if (theme === "light") {
    document.documentElement.dataset.theme = "light";
    button.setAttribute("aria-label", "Switch to dark mode");
  } else {
    delete document.documentElement.dataset.theme;
    button.setAttribute("aria-label", "Switch to light mode");
  }
}

function setupThemeToggle() {
  let saved = null;
  try {
    saved = localStorage.getItem(THEME_KEY);
  } catch (error) {
    // storage blocked (e.g. private mode): just use dark
  }
  applyTheme(saved === "light" ? "light" : "dark");

  document.getElementById("theme-toggle").addEventListener("click", function () {
    const next = document.documentElement.dataset.theme === "light" ? "dark" : "light";
    applyTheme(next);
    try {
      localStorage.setItem(THEME_KEY, next);
    } catch (error) {
      // not saved, still switched
    }
  });
}

/* ---------- 2. Mobile menu ---------- */

function setupMobileMenu() {
  const button = document.getElementById("menu-btn");
  const nav = document.getElementById("site-nav");

  function setOpen(open) {
    nav.classList.toggle("is-open", open);
    button.setAttribute("aria-expanded", String(open));
    button.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }

  button.addEventListener("click", function () {
    setOpen(button.getAttribute("aria-expanded") !== "true");
  });

  // Close after choosing a section, or with the Escape key
  nav.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", function () {
      setOpen(false);
    });
  });
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && nav.classList.contains("is-open")) {
      setOpen(false);
      button.focus();
    }
  });
}

/* ---------- 3. Active navigation ---------- */

function setupActiveNav() {
  const links = document.querySelectorAll(".nav-link");
  const sections = document.querySelectorAll("main section[id]");

  function setActive(id) {
    links.forEach(function (link) {
      const match = link.getAttribute("href") === "#" + id;
      link.classList.toggle("is-active", match);
      if (match) {
        link.setAttribute("aria-current", "true");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  }

  if (!("IntersectionObserver" in window)) {
    return;
  }

  // A section is "current" when it crosses a thin band 40% down the screen
  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        setActive(entry.target.id);
      }
    });
  }, { rootMargin: "-40% 0px -55% 0px" });

  sections.forEach(function (section) {
    observer.observe(section);
  });
}

/* ---------- 4. Back to top ---------- */

function setupBackToTop() {
  const button = document.getElementById("to-top");

  function goToTop(event) {
    event.preventDefault();
    window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" });
    document.querySelector(".brand").focus({ preventScroll: true });
  }

  button.addEventListener("click", goToTop);
  document.getElementById("back-to-top-link").addEventListener("click", goToTop);

  // Show the floating button only when Home and the footer are off screen
  const home = document.getElementById("home");
  const footer = document.querySelector(".site-footer");
  if (!("IntersectionObserver" in window)) {
    button.classList.add("is-visible");
    return;
  }

  let homeVisible = true;
  let footerVisible = false;
  const observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.target === home) {
        homeVisible = entry.isIntersecting;
      } else {
        footerVisible = entry.isIntersecting;
      }
    });
    button.classList.toggle("is-visible", !homeVisible && !footerVisible);
  });
  observer.observe(home);
  observer.observe(footer);
}

/** Features that need the rendered content */
/* ---------- Keep the big hero name on one line ----------
   Starts from the CSS size, then shrinks the font until the name
   fits its column. Runs again when the window is resized. */
function fitHeroName() {
  const name = document.getElementById("hero-name");
  if (!name) return;
  name.style.fontSize = "";                       // back to the CSS size
  let size = parseFloat(getComputedStyle(name).fontSize);
  while (name.scrollWidth > name.clientWidth && size > 40) {
    size -= 4;
    name.style.fontSize = size + "px";
  }
}

function setupAfterLoad() {
  fitHeroName();
  window.addEventListener("resize", fitHeroName);
  if (document.fonts) document.fonts.ready.then(fitHeroName);
  setupActiveNav();
}


/* ============ START ============ */

// The script uses "defer", so the HTML is ready. These work even if loading fails.
setupThemeToggle();
setupMobileMenu();
setupBackToTop();

loadPortfolio();
