/*
  Shared browser behaviour for the complete portfolio website.
  Every self-invoking function is isolated so that a feature safely exits on pages
  where its required HTML does not exist. This one file manages theme persistence,
  responsive navigation, current-page highlighting, dialogs, form feedback, and
  optional page-transition animation.
*/
// ===========================================================
// MN. Portfolio — shared behaviour across pages
// ===========================================================

// ---- Theme toggle (persisted) --------------------------------------------
// Restores the saved colour theme and lets the visitor switch between light and dark modes.
(function themeToggle() {
  // The root <html> element owns the data-theme attribute used by the CSS variables.
  const root = document.documentElement;
  // localStorage keeps the selected theme after a refresh or a later visit.
  const saved = localStorage.getItem("mn-theme");
  if (saved) root.setAttribute("data-theme", saved);

  const btn = document.querySelector(".theme");
  // Stop on pages without a theme button, preventing null-reference errors.
  if (!btn) return;
  btn.addEventListener("click", () => {
    // The default palette is dark; setting data-theme to light activates the light CSS variables.
    // No attribute represents the default dark theme; "light" explicitly enables the light palette.
    const next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
    if (next === "dark") root.removeAttribute("data-theme");
    else root.setAttribute("data-theme", next);
    localStorage.setItem("mn-theme", next);
  });
})();

// ---- Mobile nav toggle -----------------------------------------------------
(function mobileMenu() {
  // This behaviour is only visible on small screens, where CSS turns the navigation into a menu.
  const header = document.querySelector("header");
  const btn = document.querySelector(".menu");
  // Both elements are needed because the listener updates the header and the button state.
  if (!header || !btn) return;
  btn.addEventListener("click", () => {
    const open = header.classList.toggle("nav-open");
    // aria-expanded announces whether the mobile navigation is open to assistive technology.
    btn.setAttribute("aria-expanded", String(open));
  });
  header.querySelectorAll("nav a").forEach((a) =>
    a.addEventListener("click", () => {
      header.classList.remove("nav-open");
      btn.setAttribute("aria-expanded", "false");
    })
  );
})();

// ---- Highlight current page in nav -----------------------------------------
(function currentNav() {
  // Compare the filename in the address bar with each navigation link.
  const path = location.pathname.split("/").pop() || "index.html";
  // Extract the final filename from the URL; use index.html when the URL has no filename.
  document.querySelectorAll("header nav a").forEach((a) => {
    if (a.getAttribute("href") === path) a.classList.add("current");
  });
})();

// ---- Work page: filters + case study dialog --------------------------------
(function workPage() {
  // Filter buttons show only cards whose data-kind matches the selected category.
  const filterButtons = document.querySelectorAll(".filters button");
  const cards = document.querySelectorAll(".cards.projects .card");
  // These collections are empty on other pages, which makes the shared script safe to load everywhere.

  filterButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      filterButtons.forEach((b) => b.classList.remove("selected"));
      btn.classList.add("selected");
      const kind = btn.dataset.filter;
      // The data-filter attribute defines the category selected by this specific button.
      cards.forEach((card) => {
        const match = kind === "all" || card.dataset.kind === kind;
        // Clearing inline display restores CSS layout; "none" hides non-matching cards.
        card.style.display = match ? "" : "none";
      });
    });
  });

  const dialog = document.querySelector("main > dialog");
  // The dialog exists only on the Home and Work pages, so other pages exit this function here.
  if (!dialog) return;
  const content = dialog.querySelector(".dialog-content");
  const closeBtn = dialog.querySelector(".close");
  // content receives project HTML; closeBtn provides the explicit close action.

  // Each key matches a button's data-project value and supplies the dialog content.
  const projects = {
    study: {
      title: "Facebook UI Redesign",
      body: "A dark-mode redesign concept for the Facebook web profile: a cleaner sidebar hierarchy, tighter content grouping, and a feed that keeps the focus on the person, not the chrome around it.",
      img: "assets/full screen.png",
    },
    grade: {
      title: "Student Grade Management",
      body: "An interactive dashboard built with vanilla JavaScript and the DOM: enter subject scores, and the app calculates GPA, classifies performance, and renders the result instantly without a page reload.",
      img: "assets/Picture1.png",
    },
    daily: {
      title: "Temperature Converter",
      body: "A small but complete DOM exercise — two linked forms convert Fahrenheit to Celsius and back, with input validation and live output using plain JavaScript functions.",
      img: "assets/temp.png",
    },
  };

  document.querySelectorAll(".open[data-project]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const p = projects[btn.dataset.project];
      // Match a button's data-project identifier to an entry in the project data object.
      if (!p) return;
      // Populate the shared dialog immediately before opening it for the selected project.
      content.innerHTML = `
        <h2>${p.title}</h2>
        <img src="${p.img}" alt="${p.title} preview" />
        <p>${p.body}</p>
      `;
      dialog.showModal();
      // Native showModal() opens the dialog and makes background content inactive.
    });
  });
  closeBtn?.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (e) => {
    // A backdrop click targets dialog itself, while clicks inside target its child elements.
    if (e.target === dialog) dialog.close();
  });
})();

// ---- Journey page: certificate dialog --------------------------------------
(function certDialog() {
  // Certificate image and title are taken from data attributes on the clicked button.
  const dialog = document.getElementById("cert-dialog");
  if (!dialog) return;
  const img = document.getElementById("cert-image");
  const title = document.getElementById("cert-title");
  const closeBtn = document.getElementById("close-cert-btn");
  // These elements form one reusable certificate-preview modal.

  document.querySelectorAll(".open-cert-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      img.src = btn.dataset.img;
      // The clicked button supplies the image path and the preview title through data attributes.
      title.textContent = btn.dataset.title || "Certificate Preview";
      dialog.showModal();
    });
  });
  closeBtn?.addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", (e) => {
    if (e.target === dialog) dialog.close();
  });
})();

// ---- Contact form: lightweight client-side feedback -------------------------
(function contactForm() {
  // Prevent normal submission because this portfolio displays client-side feedback only.
  const form = document.querySelector("main form");
  if (!form) return;
  const status = form.querySelector(".status");
  // The aria-live status element reports validation and success feedback without changing page.
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!form.checkValidity()) {
      // Built-in HTML constraints such as required and type=email decide validity.
      status.textContent = "Please fill in every field before sending.";
      return;
    }
    status.textContent = "Thanks — your message has been noted. I'll reply soon.";
    // The debug listener below records the submitted values, then resets the form.
  });
})();

// Keep console debugging scoped to the contact page so other pages never fail.
(function contactDebugConsole() {
// This second listener prints valid contact-form data to the browser console for development.
const form = document.getElementById("contact-form");
if (!form) return;
const status = form.querySelector(".status");
const nameInput = form.querySelector("#name");
const emailInput = form.querySelector("#email");
const messageInput = form.querySelector("#message");
// Cache the fields once so their values can be logged after a valid submission.

form.addEventListener("submit", (e) => {
  e.preventDefault();

  if (!form.checkValidity()) {
    status.textContent = "Please fill in every field before sending.";
    form.reportValidity();
    // Display the browser's built-in validation message next to the invalid field.
    return;
  }

  console.log("=== Contact Form Submitted ===");
  // console.table makes the submitted values easier to inspect while testing.
  console.table({
    name: nameInput.value,
    email: emailInput.value,
    message: messageInput.value,
    timestamp: new Date().toISOString()
  });

  status.textContent = "Thanks — your message has been noted. I'll reply soon.";
  form.reset();
  // Clear the test form after logging because this demo does not send data to a server.
});
})();

// ---- Smooth page transitions --------------------------------------------------
(function pageTransitions() {
  // Respect the visitor's reduced-motion preference by disabling this optional animation.
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  document.body.classList.add("page-ready");
  // This class enables the CSS entry animation after the script has loaded.
  document.querySelectorAll('a[href$=".html"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      const destination = new URL(link.href, window.location.href);
      // Resolve the link into a full URL before comparing it with the current page.
      if (event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || destination.href === window.location.href) return;
      // Delay navigation briefly so the leaving animation is visible.
      event.preventDefault();
      document.body.classList.add("page-leaving");
      // Trigger the CSS exit animation, then navigate after its 360 ms duration.
      window.setTimeout(() => { window.location.href = destination.href; }, 360);
    });
  });
})();
