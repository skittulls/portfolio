(() => {
  const artwork = {
    aerokv: {
      tone: "#b6afff",
      drawing:
        '<g class="disks">' +
        [71, 57, 43, 29]
          .map((y) => '<ellipse cx="50" cy="' + y + '" rx="34" ry="13" fill="var(--face)"/>')
          .join("") +
        "</g>",
    },
    nexus: {
      tone: "#8ed6db",
      drawing:
        '<g class="network">' +
        Array.from(
          { length: 12 },
          (_, i) => '<path d="M0 50 Q40 50 55 ' + (i * 8 + 6) + ' T105 50"/>',
        ).join("") +
        "</g>",
    },
    imprint: {
      tone: "#e7acd0",
      drawing:
        '<g class="prints">' +
        Array.from(
          { length: 12 },
          (_, i) =>
            `<ellipse cx="50" cy="50" rx="40" ry="19" transform="rotate(${15 * i} 50 50)"/>`,
        ).join("") +
        "</g>",
    },
    toydb: {
      tone: "#a7d5b2",
      drawing:
        '<g class="tree"><path d="M50 20V35H25V50M50 35H75V50M12 80V65H38V80M25 50V65M62 80V65H88V80M75 50V65"/>' +
        [
          [50, 20],
          [25, 50],
          [75, 50],
          [12, 80],
          [38, 80],
          [62, 80],
          [88, 80],
        ]
          .map(
            ([x, y]) =>
              `<rect x="${x - 8}" y="${y - 5}" width="16" height="10" fill="var(--face)"/>`,
          )
          .join("") +
        "</g>",
    },
    alignment: {
      tone: "#ef988a",
      drawing:
        '<defs><pattern id="matrix" width="10" height="10" patternUnits="userSpaceOnUse"><rect x="3" y="3" width="4" height="4" stroke="none" fill="currentColor" opacity=".45"/></pattern></defs><rect width="100" height="100" stroke="none" fill="url(#matrix)"/><path class="trace" stroke-width="3" d="M5 5L25 25H35L55 45V65L75 85H85L95 95"/>',
    },
    chess: {
      tone: "#bac7ee",
      drawing:
        '<g class="board">' +
        Array.from(
          { length: 64 },
          (_, i) =>
            '<rect x="' +
            (i % 8) * 12.5 +
            '" y="' +
            Math.floor(i / 8) * 12.5 +
            '" width="12.5" height="12.5" fill="currentColor" stroke="none" opacity="' +
            ((i + Math.floor(i / 8)) % 2 ? 0.3 : 0.04) +
            '"/>',
        ).join("") +
        '</g><path class="trace" d="M6 94L19 69L44 56L56 31L81 19" stroke-width="3"/>',
    },
  };
  const rail = document.querySelector(".rail");
  const records = [...document.querySelectorAll(".records article")];
  const controls = document.querySelector(".controls");
  if (!records.length || records.some((record) => !artwork[record.id])) return;

  const counter = document.createElement("span");
  counter.className = "counter";
  controls.prepend(counter);
  const tiles = records.map((record, index) => {
    const button = document.createElement("button");
    const name = record.querySelector("h3").textContent;
    const kind = record.querySelector(".kind").textContent;
    button.className = "tile";
    const { tone, drawing } = artwork[record.id];
    button.style.setProperty("--tone", tone);
    button.setAttribute("aria-controls", record.id);
    button.setAttribute("aria-label", name + ", " + kind);
    button.innerHTML = `
    <span class="cube" aria-hidden="true">
      <span class="lid"></span>
      <span class="face">
        <svg viewBox="0 0 100 100" fill="none" stroke="currentColor" stroke-width="1.3">${drawing}</svg>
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
    counter.textContent = selected + 1 + " / " + tiles.length;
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
  controls.querySelector(".previous").onclick = () => selectProject(selected - 1);
  controls.querySelector(".next-project").onclick = () => selectProject(selected + 1);
  rail.addEventListener("keydown", (event) => {
    if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
    event.preventDefault();
    selectProject(tiles.indexOf(event.target) + (event.key === "ArrowLeft" ? -1 : 1));
    tiles[selected].focus({ preventScroll: true });
  });
  rail.addEventListener("scrollend", () => {
    if (!matchMedia("(max-width: 760px)").matches) return;
    const distance = (tile) =>
      Math.abs(tile.getBoundingClientRect().left + tile.offsetWidth / 2 - rail.clientWidth / 2);
    const closest = tiles.reduce((a, b) => (distance(a) < distance(b) ? a : b));
    selectProject(tiles.indexOf(closest), false);
  });
  selectProject(0, false);
  document.querySelector(".records").setAttribute("aria-live", "polite");
})();
