(() => {
  const motion = matchMedia("(prefers-reduced-motion: no-preference)");
  const stack = document.querySelector("#technologies");
  const list = stack.querySelector("ul");
  const duplicate = list.cloneNode(true);
  duplicate.setAttribute("aria-hidden", "true");
  let stackVisible = false;
  let stackFrame;
  let lastTime;
  let position = 0;
  let lastScroll = 0;
  let resumeAt = 0;

  function pauseStack() {
    resumeAt = performance.now() + 1800;
  }

  function advanceStack(time) {
    const elapsed = Math.min(time - lastTime, 64);
    lastTime = time;
    if (stack.scrollLeft !== lastScroll) {
      // Follow native scrolling, including momentum after a swipe.
      position = lastScroll = stack.scrollLeft;
      pauseStack();
    }
    if (time >= resumeAt && !stack.matches(":active, :focus-visible, :hover")) {
      const width = list.getBoundingClientRect().width;
      position = (position + (width * elapsed) / 65000) % width;
      stack.scrollLeft = position;
      lastScroll = stack.scrollLeft;
    }
    stackFrame = requestAnimationFrame(advanceStack);
  }

  function updateStack() {
    cancelAnimationFrame(stackFrame);
    if (!motion.matches) {
      duplicate.remove();
      return;
    }
    if (!duplicate.isConnected) stack.append(duplicate);
    if (stackVisible) {
      lastTime = performance.now();
      stackFrame = requestAnimationFrame(advanceStack);
    }
  }

  for (const event of ["pointerdown", "pointerup", "wheel", "keydown"]) {
    stack.addEventListener(event, pauseStack, { passive: true });
  }
  new IntersectionObserver(([entry]) => {
    stackVisible = entry.isIntersecting;
    updateStack();
  }).observe(stack);
  motion.addEventListener("change", updateStack);
})();
