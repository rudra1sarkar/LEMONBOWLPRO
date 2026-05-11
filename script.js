const navToggle = document.querySelector(".nav-toggle");
const siteNav = document.querySelector(".site-nav");

if (navToggle && siteNav) {
  navToggle.addEventListener("click", () => {
    const isOpen = siteNav.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });

  siteNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      siteNav.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
    });
  });
}

const pageId = document.body.dataset.page;
document.querySelectorAll("[data-nav]").forEach((link) => {
  if (link.dataset.nav === pageId) {
    link.classList.add("is-active");
  }
});

document.querySelectorAll("[data-year]").forEach((node) => {
  node.textContent = String(new Date().getFullYear());
});

const revealItems = document.querySelectorAll("[data-reveal]");
const counters = document.querySelectorAll("[data-counter]");

const animateCounter = (node) => {
  if (node.dataset.done === "true") {
    return;
  }

  const target = Number(node.dataset.counter);
  const suffix = node.dataset.suffix || "";
  const duration = 1400;
  const start = performance.now();

  const tick = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    const value = Math.round(target * eased);
    node.textContent = `${value.toLocaleString()}${suffix}`;

    if (progress < 1) {
      requestAnimationFrame(tick);
    } else {
      node.dataset.done = "true";
    }
  };

  requestAnimationFrame(tick);
};

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }

        entry.target.classList.add("is-visible");

        if (entry.target.matches("[data-counter]")) {
          animateCounter(entry.target);
        }

        revealObserver.unobserve(entry.target);
      });
    },
    {
      threshold: 0.18,
      rootMargin: "0px 0px -40px 0px"
    }
  );

  revealItems.forEach((item) => revealObserver.observe(item));
  counters.forEach((counter) => revealObserver.observe(counter));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
  counters.forEach((counter) => animateCounter(counter));
}

document.querySelectorAll("[data-filter-root]").forEach((root) => {
  const buttons = root.querySelectorAll("[data-filter]");
  const cards = root.querySelectorAll("[data-category]");

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      const filter = button.dataset.filter;

      buttons.forEach((item) => item.classList.remove("is-active"));
      button.classList.add("is-active");

      cards.forEach((card) => {
        const category = card.dataset.category;
        const visible = filter === "all" || category === filter;
        card.classList.toggle("is-hidden", !visible);
      });
    });
  });
});

const lightboxItems = document.querySelectorAll("[data-lightbox]");

if (lightboxItems.length > 0) {
  const lightbox = document.createElement("div");
  lightbox.className = "lightbox";
  lightbox.innerHTML = `
    <div class="lightbox-panel" role="dialog" aria-modal="true" aria-label="Expanded gallery image">
      <button class="lightbox-close" type="button" aria-label="Close image">&times;</button>
      <img class="lightbox-image" alt="">
      <div class="lightbox-caption"></div>
    </div>
  `;

  document.body.append(lightbox);

  const image = lightbox.querySelector(".lightbox-image");
  const caption = lightbox.querySelector(".lightbox-caption");
  const close = lightbox.querySelector(".lightbox-close");

  const closeLightbox = () => {
    lightbox.classList.remove("is-open");
    document.body.style.overflow = "";
  };

  lightboxItems.forEach((item) => {
    item.addEventListener("click", () => {
      image.src = item.dataset.image || "";
      image.alt = item.dataset.title || "Gallery image";
      caption.textContent = item.dataset.title || "";
      lightbox.classList.add("is-open");
      document.body.style.overflow = "hidden";
    });
  });

  close.addEventListener("click", closeLightbox);
  lightbox.addEventListener("click", (event) => {
    if (event.target === lightbox) {
      closeLightbox();
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && lightbox.classList.contains("is-open")) {
      closeLightbox();
    }
  });
}

const bookingForm = document.querySelector("[data-booking-form]");

if (bookingForm) {
  const dateField = bookingForm.querySelector("[data-min-date]");
  const statusNode = bookingForm.querySelector(".form-status");

  if (dateField) {
    dateField.min = new Date().toISOString().split("T")[0];
  }

  bookingForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const formData = new FormData(bookingForm);
    const lines = [
      "Hello The Lemon Bowl, I would like to book an event.",
      `Name: ${formData.get("name") || ""}`,
      `Phone: ${formData.get("phone") || ""}`,
      `Email: ${formData.get("email") || ""}`,
      `Event date: ${formData.get("date") || ""}`,
      `Event type: ${formData.get("eventType") || ""}`,
      `Guest count: ${formData.get("guests") || ""}`,
      `Service needed: ${formData.get("service") || ""}`,
      `Venue area: ${formData.get("venue") || ""}`,
      `Cuisine preferences: ${formData.get("cuisines") || ""}`,
      `Brief: ${formData.get("brief") || ""}`
    ].filter(Boolean);

    const url = `https://wa.me/919711971606?text=${encodeURIComponent(lines.join("\n"))}`;
    window.open(url, "_blank", "noopener");

    if (statusNode) {
      statusNode.textContent = "Your WhatsApp draft is ready in a new tab.";
    }
  });
}
