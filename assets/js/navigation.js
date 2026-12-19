(() => {
  const header = document.querySelector("header");
  const links = [...header.querySelectorAll("nav a")];
  const sections = links.map((link) => document.querySelector(link.hash));
  const motion = matchMedia("(prefers-reduced-motion: no-preference)");

  const progress = document.querySelector(".progress");
  function updateNav() {
    const current = sections.findLastIndex(
      (section) => section.getBoundingClientRect().top <= innerHeight * 0.32,
    );
    const distance = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    progress.style.transform = `scaleX(${Math.min(1, Math.max(0, scrollY / distance))})`;
    links.forEach((link, index) => {
      if (index === current) link.setAttribute("aria-current", "location");
      else link.removeAttribute("aria-current");
    });
  }

  window.addEventListener("scroll", updateNav, { passive: true });
  new ResizeObserver(updateNav).observe(document.body);
  window.addEventListener("resize", updateNav);

  const entrances = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      if (motion.matches) {
        entry.target.animate(
          [
            { opacity: 0.25, transform: "translateY(14px)" },
            { opacity: 1, transform: "translateY(0)" },
          ],
          { duration: 550, easing: "ease-out" },
        );
      }
      entrances.unobserve(entry.target);
    }
  });
  document.querySelectorAll("section > .wrap, .rail").forEach((item) => entrances.observe(item));
  updateNav();

  const copy = document.querySelector(".copy");
  const address = document.querySelector(".address");
  let resetCopy;
  copy.hidden = false;
  copy.addEventListener("click", async () => {
    clearTimeout(resetCopy);
    const email = address.href.slice("mailto:".length);
    try {
      await navigator.clipboard.writeText(email);
      copy.textContent = "Copied ✓";
    } catch {
      const range = document.createRange();
      range.setStart(address.firstChild, 0);
      range.setEnd(address.firstChild, email.length);
      const selection = window.getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      copy.textContent = "Selected — copy manually";
    }
    resetCopy = setTimeout(() => {
      copy.textContent = "Copy email";
    }, 2500);
  });
})();
