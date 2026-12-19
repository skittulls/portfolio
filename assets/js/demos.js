(() => {
  // Small browser examples with local state. The project backends are not required.
  const demoDialog = document.querySelector("dialog");
  const demoBody = demoDialog.querySelector(".demo-body");

  function action(label, run) {
    const button = document.createElement("button");
    button.textContent = label;
    button.onclick = run;
    demoBody.append(button);
  }

  function field(label, initial) {
    const input = document.createElement("input");
    input.setAttribute("aria-label", label);
    input.value = initial;
    demoBody.append(input);
    return input;
  }

  const examples = {
    aerokv: {
      title: "Try key-value commands",
      intro:
        "Run SET, GET or DEL in a browser simulation. The keys last until you close this example.",
      start(output) {
        const values = new Map();
        const input = field("Database command", "SET city Jodhpur");
        function run() {
          const [verb, key, ...rest] = input.value.trim().split(/\s+/);
          const command = verb.toUpperCase();
          let result = "Use SET key value, GET key or DEL key.";
          if (key && command === "SET" && rest.length) {
            values.set(key, rest.join(" "));
            result = "OK";
            input.value = "GET " + key;
          } else if (key && !rest.length && command === "GET") {
            result = values.get(key) ?? "(nil)";
          } else if (key && !rest.length && command === "DEL") {
            result = Number(values.delete(key));
          }
          output.textContent = "> " + [verb, key, ...rest].join(" ") + "\n" + result;
        }
        input.onkeydown = (event) => {
          if (event.key === "Enter") run();
        };
        action("Run command", run);
        output.textContent = "Run SET, then read the value with GET.";
      },
    },
    nexus: {
      title: "Route an inference job",
      intro:
        "Simulate a broker outage and compare how a new request reaches the model. No model runs here.",
      start(output) {
        let online = true;
        let jobs = 0;
        function submit() {
          jobs++;
          output.textContent =
            "Job " +
            jobs +
            (online
              ? " · Asynchronous\nAPI → Redis → Celery worker\nThe client receives a job ID and can fetch the result later."
              : " · Synchronous\nAPI → Model\nThe request stays open until inference finishes.");
        }
        action("Submit job", submit);
        action("Disconnect Redis", (event) => {
          online = !online;
          event.target.textContent = online ? "Disconnect Redis" : "Reconnect Redis";
          output.textContent =
            (online ? "Redis connected." : "Redis unavailable.") + " Submit a new job.";
        });
        submit();
      },
    },
    imprint: {
      title: "Compare style vectors",
      intro:
        "Move a sample between two reference styles. This illustration uses two dimensions in place of the model’s 128 learned features.",
      start(output) {
        const input = field("Sample position from 0 to 100", "35");
        input.type = "range";
        input.oninput = () => {
          const x = Number(input.value) / 100;
          const a = Math.hypot(x, 0.25);
          const b = Math.hypot(1 - x, 0.25);
          output.textContent =
            "Distance to A: " +
            a.toFixed(3) +
            "\nDistance to B: " +
            b.toFixed(3) +
            "\n" +
            (a === b ? "Equal distance" : "Closest style: " + (a < b ? "A" : "B"));
        };
        input.oninput();
      },
    },
    toydb: {
      title: "Test the page cache",
      intro:
        "Request pages A–D in a three-slot cache. When full, the cache evicts the least recently used page.",
      start(output) {
        const pages = [];
        output.textContent = "Cache empty. Try A, B, C, A, D.";
        for (const page of "ABCD") {
          action(page, () => {
            const position = pages.indexOf(page);
            if (position >= 0) pages.splice(position, 1);
            const evicted = pages.length === 3 ? pages.pop() : null;
            pages.unshift(page);
            output.textContent =
              (position >= 0 ? "Hit" : "Miss") +
              (evicted ? " · Evicted " + evicted : "") +
              "\nNewest → oldest: " +
              pages.join("  ");
          });
        }
      },
    },
    alignment: {
      title: "Compare memory costs",
      intro:
        "Adjust the size of a square table. Compare its storage with a two-row calculation, assuming four bytes per cell and excluding other allocations.",
      start(output) {
        const input = field("Table width in cells", "1000");
        input.type = "range";
        input.max = 10000;
        input.min = 100;
        input.step = 100;
        input.value = 1000;
        input.oninput = () => {
          const n = Number(input.value);
          output.textContent =
            n +
            " × " +
            n +
            " cells\nFull table: " +
            ((4 * n * n) / 1e6).toFixed(2) +
            " MB\nTwo rows: " +
            ((8 * n) / 1000).toFixed(1) +
            " kB";
        };
        input.oninput();
      },
    },
    chess: {
      title: "Step through pruning",
      intro:
        "You maximize the score. Your opponent minimizes it. Compare move A with replies [5, 8] and move B with replies [3, 9].",
      start(output) {
        const steps = [
          "A → 5 or 8. The opponent chooses 5. You can guarantee at least 5.",
          "B → 3 or ?. The opponent can already limit you to 3 or less.",
          "Skip the second reply to B. Choose A. Only 3 of 4 leaves needed evaluation.",
        ];
        let index = 0;
        output.textContent = "Start with move A.";
        action("Next step", (event) => {
          if (index === steps.length) index = 0;
          output.textContent = steps[index++];
          event.target.textContent = index === steps.length ? "Replay" : "Next step";
        });
      },
    },
  };

  for (const article of document.querySelectorAll(".records article")) {
    const example = examples[article.id];
    if (!example) continue;
    const button = document.createElement("button");
    button.className = "demo-open";
    button.textContent = example.title + " →";
    button.setAttribute("aria-haspopup", "dialog");
    button.onclick = () => {
      document.querySelector("#demo-title").textContent = example.title;
      const intro = document.createElement("p");
      intro.textContent = example.intro;
      demoBody.replaceChildren(intro);
      const output = document.createElement("output");
      example.start(output);
      demoBody.append(output);
      demoDialog.showModal();
      demoBody.querySelector("input, button")?.focus();
    };
    article.append(button);
  }
})();
