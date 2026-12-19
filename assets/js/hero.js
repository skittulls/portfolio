(() => {
  const motion = matchMedia("(prefers-reduced-motion: no-preference)");
  // Closed contours sampled around a trefoil, projected at the display's native resolution.
  const canvas = document.querySelector("#about canvas");
  const context = canvas.getContext("2d");
  if (!context) return;
  const hero = document.querySelector("#about");
  let target = 0;
  let angle = 0;
  let visible = false;
  let frame;
  hero.addEventListener("pointermove", (event) => {
    target = (event.clientX / innerWidth - 0.5) * 0.75;
  });
  hero.addEventListener("pointerleave", () => {
    target = 0;
  });

  function draw(time) {
    const width = canvas.width;
    const height = canvas.height;
    const scale = Math.min(width / 8.7, height / 8.15);
    const t = motion.matches ? time * 0.00025 : 0;
    angle += ((motion.matches ? target : 0) - angle) * 0.045;
    context.clearRect(0, 0, width, height);
    context.lineWidth = Math.max(1, devicePixelRatio * 0.85);
    const count = canvas.clientWidth < 550 ? 23 : 37;
    const rotation = 0.56 + angle + 0.18 * Math.sin(t);
    const cosRotation = Math.cos(rotation);
    const sinRotation = Math.sin(rotation);
    for (let line = 0; line < count; line++) {
      context.beginPath();
      const offset = line / (count - 1) - 0.5;
      const radius = 2 + offset * 1.75;
      for (let step = 0; step <= 360; step++) {
        const u = (step * Math.PI) / 180;
        const x = Math.sin(u) + radius * Math.sin(2 * u);
        const y = Math.cos(u) - radius * Math.cos(2 * u);
        const z = Math.sin(3 * u + t) + offset;
        const projected = x * cosRotation + z * sinRotation;
        context.lineTo(
          width * 0.48 + scale * (projected - 0.32 * y),
          height * 0.52 + scale * (0.32 * projected + 0.86 * y),
        );
      }
      context.strokeStyle =
        "hsl(" + (252 - line * 0.43) + " 95% " + (81 - line * 0.37) + "% / .85)";
      context.stroke();
    }
    if (visible && motion.matches) frame = requestAnimationFrame(draw);
  }

  function refresh() {
    cancelAnimationFrame(frame);
    canvas.width = Math.round(canvas.clientWidth * devicePixelRatio);
    canvas.height = Math.round(canvas.clientHeight * devicePixelRatio);
    draw(performance.now());
  }
  new ResizeObserver(refresh).observe(canvas);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    refresh();
  }).observe(canvas);
  motion.addEventListener("change", refresh);
})();
