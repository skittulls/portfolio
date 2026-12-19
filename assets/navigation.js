const header = document.querySelector("header");
const links = [...header.querySelectorAll("nav a")];
const sections = links.map(link => document.querySelector(link.hash));
const motion = matchMedia("(prefers-reduced-motion: no-preference)");


const progress = document.querySelector(".progress");
function updateNav() {
  const current = sections.findLastIndex(section => section.getBoundingClientRect().top <= innerHeight * .32);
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

const entrances = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (!entry.isIntersecting) continue;
    if (motion.matches) {
      entry.target.animate([
        { opacity: .25, transform: "translateY(14px)" },
        { opacity: 1, transform: "translateY(0)" }
      ], { duration: 550, easing: "ease-out" });
    }
    entrances.unobserve(entry.target);
  }
});
document.querySelectorAll("section > .wrap, .rail").forEach(item => entrances.observe(item));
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
  resetCopy = setTimeout(() => { copy.textContent = "Copy email"; }, 2500);
});

const drawings = [
  '<g class="disks">' + [71,57,43,29].map(y =>
    '<ellipse cx="50" cy="'+ y +'" rx="34" ry="13" fill="var(--face)"/>'
  ).join("") + '</g>',
  '<g class="network">' + Array.from({length: 12}, (_, i) =>
    '<path d="M0 50 Q40 50 55 '+ (i * 8 + 6) +' T105 50"/>'
  ).join("") + '</g>',
  '<g class="prints">' + Array.from({ length: 12 }, (_, i) =>
    `<ellipse cx="50" cy="50" rx="40" ry="19" transform="rotate(${15 * i} 50 50)"/>`
  ).join("") + '</g>',
  '<g class="tree"><path d="M50 20V35H25V50M50 35H75V50M12 80V65H38V80M25 50V65M62 80V65H88V80M75 50V65"/>' +
    [[50,20],[25,50],[75,50],[12,80],[38,80],[62,80],[88,80]].map(([x,y]) =>
      `<rect x="${x-8}" y="${y-5}" width="16" height="10" fill="var(--face)"/>`
    ).join("") + '</g>',
  '<defs><pattern id="matrix" width="10" height="10" patternUnits="userSpaceOnUse"><rect x="3" y="3" width="4" height="4" stroke="none" fill="currentColor" opacity=".45"/></pattern></defs><rect width="100" height="100" stroke="none" fill="url(#matrix)"/><path class="trace" stroke-width="3" d="M5 5L25 25H35L55 45V65L75 85H85L95 95"/>',
  '<g class="board">' + Array.from({length: 64}, (_, i) =>
    '<rect x="'+ (i % 8 * 12.5) +'" y="'+ Math.floor(i / 8) * 12.5 +'" width="12.5" height="12.5" fill="currentColor" stroke="none" opacity="'+ ((i + Math.floor(i / 8)) % 2 ? .3 : .04) +'"/>'
  ).join("") + '</g><path class="trace" d="M6 94L19 69L44 56L56 31L81 19" stroke-width="3"/>'
];
const colors = ["#b6afff","#8ed6db","#e7acd0","#a7d5b2","#ef988a","#bac7ee"];
const rail = document.querySelector(".rail");
const records = [...document.querySelectorAll("article")];
const controls = document.querySelector(".controls");
const counter = document.createElement("span");
counter.className = "counter";
controls.prepend(counter);
const tiles = records.map((record, index) => {
  const button = document.createElement("button");
  const name = record.querySelector("h3").textContent;
  const kind = record.querySelector(".kind").textContent;
  button.className = "tile";
  button.style.setProperty("--tone", colors[index]);
  button.setAttribute("aria-controls", record.id);
  button.setAttribute("aria-label", name + ", " + kind);
  button.innerHTML = `
    <span class="cube" aria-hidden="true">
      <span class="lid"></span>
      <span class="face">
        <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="1.3">${drawings[index]}</svg>
      </span>
      <span class="side"></span>
    </span>
    <span class="project-name"></span>`;
  button.querySelector(".side").textContent = kind;
  button.querySelector(".project-name").textContent = name;
  button.addEventListener("click", () => selectProject(index));
  rail.append(button);
  return button;
});

let selected = 0;
function selectProject(index, center = true) {
  selected = (index + tiles.length) % tiles.length;
  counter.textContent = (selected + 1) + " / " + tiles.length;
  records.forEach((record, i) => {
    record.hidden = i !== selected;
    tiles[i].setAttribute("aria-pressed", String(i === selected));
  });
  if (center) {
    const tile = tiles[selected];
    rail.scrollTo({ left: tile.offsetLeft + (tile.offsetWidth - rail.clientWidth) / 2 });
  }
}
controls.hidden = false;
controls.querySelector("button").onclick = () => selectProject(selected - 1);
controls.lastElementChild.onclick = () => selectProject(selected + 1);
rail.addEventListener("keydown", event => {
  if (!["ArrowLeft","ArrowRight"].includes(event.key)) return;
  event.preventDefault();
  selectProject(tiles.indexOf(event.target) + (event.key === "ArrowLeft" ? -1 : 1));
  tiles[selected].focus({ preventScroll: true });
});
rail.addEventListener("scrollend", () => {
  if (!matchMedia("(max-width: 760px)").matches) return;
  const distance = tile => Math.abs(tile.getBoundingClientRect().left + tile.offsetWidth / 2 - rail.clientWidth / 2);
  const closest = tiles.reduce((a,b) => distance(a) < distance(b) ? a : b);
  selectProject(tiles.indexOf(closest), false);
});
selectProject(0, false);
document.querySelector(".records").setAttribute("aria-live","polite");

// Closed contours sampled around a trefoil, projected at the display's native resolution.
const canvas = document.querySelector("canvas");
const context = canvas.getContext("2d");
const hero = sections[0];
let target = 0;
let angle = 0;
let visible = false;
let frame;
hero.addEventListener("pointermove", event => {
  target = (event.clientX / innerWidth - .5) * .75;
});
hero.addEventListener("pointerleave", () => { target = 0; });

function draw(time) {
  const width = canvas.width;
  const height = canvas.height;
  const scale = Math.min(width / 8.7, height / 8.15);
  const t = motion.matches ? time * .00025 : 0;
  angle += ((motion.matches ? target : 0) - angle) * .045;
  context.clearRect(0, 0, width, height);
  context.lineWidth = Math.max(1, devicePixelRatio * .85);
  const count = canvas.clientWidth < 550 ? 23 : 37;
  for (let line = 0; line < count; line++) {
    context.beginPath();
    const offset = line / (count - 1) - .5;
    const radius = 2 + offset * 1.75;
    for (let step = 0; step <= 360; step++) {
      const u = step * Math.PI / 180;
      const x = Math.sin(u) + radius * Math.sin(2*u);
      const y = Math.cos(u) - radius * Math.cos(2*u);
      const z = Math.sin(3*u + t) + offset;
      const rotation = .56 + angle + .18 * Math.sin(t);
      const projected = x * Math.cos(rotation) + z * Math.sin(rotation);
      context.lineTo(width * .48 + scale * (projected - .32*y), height * .52 + scale * (.32*projected + .86*y));
    }
    context.strokeStyle = 'hsl(' + (252 - line * .43) + ' 95% ' + (81 - line * .37) + '% / .85)';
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
    position = (position + width * elapsed / 65000) % width;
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
