const header = document.querySelector(".site-header");
const menuButton = document.querySelector(".menu-button");
const nav = document.querySelector(".nav-links");
const currentPage = document.body.dataset.page;

document.querySelectorAll("[data-nav]").forEach((link) => {
  if (link.dataset.nav === currentPage) {
    link.classList.add("active");
    link.setAttribute("aria-current", "page");
  }
});

const updateHeader = () => header?.classList.toggle("scrolled", window.scrollY > 18);
updateHeader();
window.addEventListener("scroll", updateHeader, { passive: true });

menuButton?.addEventListener("click", () => {
  const open = menuButton.classList.toggle("open");
  nav?.classList.toggle("open", open);
  menuButton.setAttribute("aria-expanded", String(open));
});

nav?.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    menuButton?.classList.remove("open");
    nav.classList.remove("open");
    menuButton?.setAttribute("aria-expanded", "false");
  });
});

const revealObserver = new IntersectionObserver(
  (entries) => entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("visible");
      if (entry.target.matches(".chart-row")) animateChartValue(entry.target);
      revealObserver.unobserve(entry.target);
    }
  }),
  { threshold: 0.12, rootMargin: "0px 0px -40px" }
);

const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

function animateChartValue(row) {
  const valueElement = row.querySelector(".chart-value");
  const target = Number(row.dataset.value);
  if (!valueElement || !Number.isFinite(target)) return;

  if (reduceMotion) {
    valueElement.textContent = `${target}%`;
    return;
  }

  const duration = 1200;
  const start = performance.now();
  const update = (time) => {
    const progress = Math.min((time - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    valueElement.textContent = `${Math.round(target * eased)}%`;
    if (progress < 1) requestAnimationFrame(update);
  };
  requestAnimationFrame(update);
}

document.querySelectorAll(".reveal, .chart-row").forEach((element) => revealObserver.observe(element));

const orb = document.querySelector(".glow-orb");
if (orb && matchMedia("(pointer: fine)").matches) {
  window.addEventListener("pointermove", (event) => {
    orb.style.setProperty("--x", `${event.clientX}px`);
    orb.style.setProperty("--y", `${event.clientY}px`);
  }, { passive: true });
}

document.querySelectorAll("a[href$='.html']").forEach((link) => {
  link.addEventListener("click", (event) => {
    if (
      event.defaultPrevented ||
      event.metaKey ||
      event.ctrlKey ||
      link.target === "_blank" ||
      link.href === location.href
    ) return;

    event.preventDefault();
    document.querySelector(".page")?.animate(
      [{ opacity: 1, transform: "translateY(0)" }, { opacity: 0, transform: "translateY(-8px)" }],
      { duration: 180, easing: "ease", fill: "forwards" }
    );
    setTimeout(() => { location.href = link.href; }, 150);
  });
});
