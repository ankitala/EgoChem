(() => {
  "use strict";

  const byId = (id) => document.getElementById(id);
  const results = window.EgoResults;
  const plates = window.EgoAppendixPlates;
  const format = (score) => score.toFixed(2);

  function el(tag, className, text) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }
  function control(label, className, click) {
    const button = el("button", className, label);
    button.type = "button";
    button.addEventListener("click", click);
    return button;
  }
  function choose(container, value) {
    for (const button of container.querySelectorAll("button[data-value]")) {
      button.setAttribute(
        "aria-pressed",
        String(button.dataset.value === value),
      );
    }
  }
  function choice(container, value, label, className, click) {
    const button = control(label, className, () => click(value));
    button.dataset.value = value;
    button.setAttribute("aria-pressed", "false");
    container.append(button);
    return button;
  }
  function option(label, value) {
    const item = el("option", null, label);
    item.value = value;
    return item;
  }
  const dialog = byId("image-dialog");
  const dialogImage = byId("dialog-image");
  const zoomButton = byId("zoom-dialog");
  const viewport = byId("dialog-viewport");
  function setImageZoom(actual) {
    dialog.classList.toggle("actual-size", actual);
    zoomButton.setAttribute("aria-pressed", String(actual));
    zoomButton.textContent = actual ? "Fit to window" : "Actual size";
    viewport.scrollTo(0, 0);
  }
  zoomButton.addEventListener("click", () =>
    setImageZoom(!dialog.classList.contains("actual-size")),
  );
  function openImage(src, alt, caption, reference) {
    const picture = byId("dialog-picture");
    picture.querySelector("svg")?.remove();
    picture.toggleAttribute("data-reference", Boolean(reference));
    if (reference) {
      picture.style.setProperty("--reference-width", reference.width + "px");
      picture.style.setProperty(
        "--reference-ratio",
        reference.width / reference.height,
      );
      picture.insertAdjacentHTML("beforeend", reference.overlay);
    }
    setImageZoom(false);
    dialogImage.src = src;
    dialogImage.alt = alt;
    byId("dialog-caption").textContent = caption || alt;
    dialog.showModal();
    document.body.classList.add("dialog-open");
    byId("close-dialog").focus({ preventScroll: true });
  }
  byId("close-dialog").addEventListener("click", () => dialog.close());
  dialog.addEventListener("close", () => {
    document.body.classList.remove("dialog-open");
    setImageZoom(false);
  });
  dialog.addEventListener("click", (event) => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (
      event.clientX < box.left ||
      event.clientX > box.right ||
      event.clientY < box.top ||
      event.clientY > box.bottom
    )
      dialog.close();
  });
  function keepChoiceInView(list) {
    if (list.scrollWidth <= list.clientWidth) return;
    const active = list.querySelector('[aria-pressed="true"]');
    const tab = active.getBoundingClientRect();
    const row = list.getBoundingClientRect();
    if (tab.left < row.left) list.scrollLeft += tab.left - row.left;
    else if (tab.right > row.right) list.scrollLeft += tab.right - row.right;
  }

  function addReferencePhoto(holder, ref, title) {
    const image = el("img");
    image.alt = ref.alt;
    image.src = ref.src;
    image.width = ref.width;
    image.height = ref.height;
    image.decoding = "async";
    image.draggable = false;
    const open = control("", "worked-ref-zoom", () =>
      openImage(ref.src, ref.alt, title + " · " + ref.alt, ref),
    );
    open.setAttribute("aria-label", "Enlarge " + ref.alt);
    holder.append(image, open);
    holder.insertAdjacentHTML("beforeend", ref.overlay);
  }

  let releaseTaskInput;
  function showWorkedExample(panel, plate) {
    if (panel.dataset.task === plate.id) return;
    releaseTaskInput?.();
    const input = el("div", "task-input");
    const example = window.EgoWorkedExamples[plate.id];
    const details = el("div", "worked-example");
    details.style.setProperty("--worked-accent", example.accent);
    details.style.setProperty("--worked-tint", example.tint);
    // The catalog contains locally authored markup transcribed from the paper.
    details.innerHTML = example.html;
    for (const holder of details.querySelectorAll(".worked-ref")) {
      addReferencePhoto(
        holder,
        window.EgoAnswerVisuals[plate.id][Number(holder.dataset.ref)],
        plate.title,
      );
    }
    const caption = el("figcaption", "plate-caption");
    caption.append(
      el("strong", null, "Figure " + plate.figure + ". "),
      document.createTextNode(plate.caption),
    );
    panel.dataset.figure = plate.figure;
    panel.dataset.task = plate.id;
    panel.setAttribute("aria-label", plate.title + " worked example");
    panel.replaceChildren(input, details, caption);
    releaseTaskInput = window.mountTaskInput(input, plate, openImage);
  }

  function installTasks() {
    const groups = byId("task-groups");
    const list = byId("task-list");
    const panel = byId("task-example");
    const tasks = results.metricDetails;
    const remembered = new Map();
    function showGroup(group) {
      choose(groups, group);
      list.replaceChildren();
      const entries = tasks.filter((task) => task.group === group);
      function showTask(id) {
        remembered.set(group, id);
        choose(list, id);
        keepChoiceInView(list);
        showWorkedExample(panel, plates.tasks[id]);
      }
      for (const task of entries) {
        const button = choice(
          list,
          task.id,
          task.id,
          "gallery-choice",
          showTask,
        );
        button.append(el("span", "task-choice-name", task.name));
        button.setAttribute("aria-label", task.id + " · " + task.name);
        button.title = task.name;
        button.setAttribute("aria-controls", "task-example");
      }
      showTask(remembered.get(group) || entries[0].id);
    }
    for (const group of new Set(tasks.map((t) => t.group))) {
      choice(groups, group, group, "gallery-tab", showGroup).setAttribute(
        "aria-controls",
        "task-list",
      );
    }
    showGroup("Semantic");
  }

  function installActions() {
    const options = byId("phase-choices");
    const list = byId("action-view");
    const shortNames = {
      "reaction-setup": "Reaction setup",
      filtration: "Filtration",
      tlc: "TLC analysis",
      "sample-preparation": "Sample preparation",
      "column-chromatography": "Column chromatography",
    };
    let clearPhase;
    function showPhase(id) {
      if (list.dataset.phase === id) return;
      clearPhase?.();
      choose(options, id);
      keepChoiceInView(options);
      list.dataset.phase = id;
      list.setAttribute("aria-label", plates.phaseNames[id] + " actions");
      const pending = new Map();
      const active = [];
      function mount(slot) {
        const action = pending.get(slot);
        if (!action) return;
        pending.delete(slot);
        observer.unobserve(slot);
        const title = action.id + " · " + action.name;
        active.push(
          window.mountFrameStrip(slot, action.frames, title, true, openImage),
        );
      }
      // Each row has its final dimensions before any of its photos are requested.
      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries)
            if (entry.isIntersecting) mount(entry.target);
        },
        { rootMargin: "200px 0px" },
      );
      const rows = document.createDocumentFragment();
      for (const action of window.EgoActionFrames[id]) {
        const row = el("li", "action-row");
        row.dataset.action = action.id;
        row.dataset.figure = action.figure;
        const label = el("div", "action-label");
        const heading = el("h3", "action-title");
        heading.id = "action-" + action.id;
        heading.append(
          el("span", "action-code", action.id),
          el("span", "action-name", action.name),
        );
        label.append(heading);
        if (action.note) label.append(el("p", "action-note", action.note));
        const slot = el("div", "action-film");
        pending.set(slot, action);
        row.append(label, slot);
        rows.append(row);
      }
      list.replaceChildren(rows);
      for (const slot of pending.keys()) observer.observe(slot);
      const preparePrint = () => {
        for (const slot of pending.keys()) mount(slot);
      };
      window.addEventListener("beforeprint", preparePrint);
      clearPhase = () => {
        observer.disconnect();
        pending.clear();
        for (const stop of active) stop();
        window.removeEventListener("beforeprint", preparePrint);
      };
    }
    for (const [id, name] of Object.entries(plates.phaseNames)) {
      const button = choice(
        options,
        id,
        shortNames[id] || name,
        "gallery-tab",
        showPhase,
      );
      button.setAttribute("aria-label", name);
      button.setAttribute("aria-controls", "action-view");
    }
    showPhase(Object.keys(plates.phaseNames)[0]);
  }

  function installCitation() {
    const button = byId("copy-citation");
    const code = byId("bibtex");
    let feedbackTimer;
    button.addEventListener("click", async () => {
      let copied = false;
      try {
        if (
          location.protocol !== "file:" &&
          navigator.clipboard &&
          window.isSecureContext
        ) {
          await navigator.clipboard.writeText(code.textContent);
          copied = true;
        }
      } catch {
        /* Some local previews restrict the asynchronous clipboard. */
      }
      if (!copied) {
        const buffer = el("textarea", "copy-buffer");
        buffer.value = code.textContent;
        document.body.append(buffer);
        buffer.select();
        try {
          copied = document.execCommand("copy");
        } catch {
          /* Offer manual selection below. */
        }
        buffer.remove();
        button.focus();
      }
      if (!copied) {
        const range = document.createRange();
        range.selectNodeContents(code);
        const selection = window.getSelection();
        selection.removeAllRanges();
        selection.addRange(range);
      }
      button.textContent = copied ? "Copied" : "Citation selected";
      byId("copy-status").textContent = copied
        ? "BibTeX copied to clipboard."
        : "Citation selected. Use your device’s copy command.";
      clearTimeout(feedbackTimer);
      feedbackTimer = setTimeout(() => {
        button.textContent = "Copy BibTeX";
      }, 2400);
    });
  }

  function installNavigation() {
    for (const menu of document.querySelectorAll(".site-header details")) {
      menu.querySelectorAll("a").forEach((link) =>
        link.addEventListener("click", () => {
          menu.open = false;
        }),
      );
      document.addEventListener("pointerdown", (event) => {
        if (menu.open && !menu.contains(event.target)) menu.open = false;
      });
      document.addEventListener("keydown", (event) => {
        if (menu.open && event.key === "Escape") {
          menu.open = false;
          menu.querySelector("summary").focus();
        }
      });
    }
    const sections = [...document.querySelectorAll("main section[data-nav]")];
    const links = [...document.querySelectorAll(".site-header nav a")];
    const resultsMenu = document.querySelector(".results-menu");
    let frame = 0;
    function update() {
      frame = 0;
      const bottom =
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 3;
      const limit = Math.min(window.innerHeight * 0.33, 225);
      const current = bottom
        ? sections.at(-1)
        : sections.filter((s) => s.getBoundingClientRect().top < limit).at(-1);
      resultsMenu.classList.toggle(
        "current",
        current?.dataset.nav === "results",
      );
      for (const link of links) {
        if (current && link.hash === "#" + current.id)
          link.setAttribute("aria-current", "location");
        else link.removeAttribute("aria-current");
      }
    }
    function schedule() {
      if (!frame) frame = requestAnimationFrame(update);
    }
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    update();
  }

  installTasks();
  const ui = { byId, el, control, choice, choose, option, format };
  window.installEgoLeaderboard(results, ui);
  window.mountAgentFigure(byId("agent-figure"));
  window.mountEvidenceFigure(byId("evidence-figure"));
  window.mountTrainingComparison(byId("training-results"), results.training);
  installActions();
  window.mountCostFigure(byId("cost-figure"));
  installCitation();
  installNavigation();
})();
