const nav = document.querySelector(".nav");
const menuButton = document.querySelector(".menu-button");
const navLinks = document.querySelector(".nav-links");
const progress = document.querySelector(".scroll-progress");
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
const finePointer = matchMedia("(pointer: fine)").matches;

const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();

/* Nav state + scroll progress */
const onScroll = () => {
  nav.classList.toggle("scrolled", scrollY > 20);
  if (progress) {
    const max = document.documentElement.scrollHeight - innerHeight;
    progress.style.setProperty("--progress", max > 0 ? scrollY / max : 0);
  }
};
addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* Mobile menu */
menuButton.addEventListener("click", () => {
  const open = navLinks.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", open);
});
navLinks.addEventListener("click", () => {
  navLinks.classList.remove("open");
  menuButton.setAttribute("aria-expanded", "false");
});

/* Scroll reveal */
const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: .15, rootMargin: "0px 0px -40px 0px" });
document.querySelectorAll(".reveal").forEach((el) => revealObserver.observe(el));

/* Count-up numbers */
const countObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    const el = entry.target;
    const target = parseFloat(el.dataset.count);
    const suffix = el.dataset.suffix || "";
    const decimals = (el.dataset.count.split(".")[1] || "").length;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min((now - start) / 1600, 1);
      const eased = 1 - Math.pow(1 - t, 4);
      el.textContent = (target * eased).toFixed(decimals) + suffix;
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    countObserver.unobserve(el);
  });
}, { threshold: .6 });
if (!reduceMotion) document.querySelectorAll("[data-count]").forEach((el) => countObserver.observe(el));

if (finePointer && !reduceMotion) {
  /* Cursor glow (smoothed) */
  const glow = document.querySelector(".cursor-glow");
  let gx = innerWidth / 2, gy = innerHeight / 2, tx = gx, ty = gy;
  const loop = () => {
    gx += (tx - gx) * .12;
    gy += (ty - gy) * .12;
    if (glow) glow.style.transform = `translate(${gx}px, ${gy}px)`;
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);

  /* Hero showcase parallax */
  const slots = document.querySelectorAll(".show-slot[data-depth]");

  addEventListener("pointermove", (event) => {
    document.body.classList.add("has-pointer");
    tx = event.clientX;
    ty = event.clientY;
    const x = event.clientX / innerWidth - .5;
    const y = event.clientY / innerHeight - .5;
    slots.forEach((slot) => {
      const depth = parseFloat(slot.dataset.depth);
      slot.style.setProperty("--px", `${x * depth}px`);
      slot.style.setProperty("--py", `${y * depth}px`);
    });
  }, { passive: true });

  /* Spotlight borders */
  document.querySelectorAll(".spot").forEach((el) => {
    el.addEventListener("pointermove", (event) => {
      const rect = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${event.clientX - rect.left}px`);
      el.style.setProperty("--my", `${event.clientY - rect.top}px`);
    });
  });

  /* Magnetic buttons */
  document.querySelectorAll(".magnetic").forEach((btn) => {
    btn.addEventListener("pointermove", (event) => {
      const rect = btn.getBoundingClientRect();
      const x = event.clientX - rect.left - rect.width / 2;
      const y = event.clientY - rect.top - rect.height / 2;
      btn.style.transform = `translate(${x * .18}px, ${y * .3}px)`;
    });
    btn.addEventListener("pointerleave", () => { btn.style.transform = ""; });
  });
}

/* Contact form */
const contactForm = document.getElementById("contact-form");
const formStatus = document.getElementById("form-status");
if (contactForm) contactForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  const button = contactForm.querySelector("button");
  button.disabled = true;
  button.textContent = "Sending...";
  formStatus.className = "form-status";
  formStatus.textContent = "";
  try {
    const response = await fetch(contactForm.dataset.endpoint, {
      method: "POST",
      headers: { Accept: "application/json" },
      body: new FormData(contactForm)
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok || String(data.success) !== "true") throw new Error(data.message || "Request failed");
    contactForm.reset();
    formStatus.className = "form-status success";
    formStatus.textContent = "Message sent. We will be in touch.";
  } catch (error) {
    formStatus.className = "form-status error";
    formStatus.textContent = "Message could not be sent. Please try again.";
  } finally {
    button.disabled = false;
    button.textContent = "Send message";
  }
});
